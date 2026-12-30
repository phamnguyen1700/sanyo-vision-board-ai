// MediaPipe Tasks must run in a classic worker here. Its WASM loader uses
// importScripts and otherwise fails in a module worker with "ModuleFactory not set".
const VISION_VERSION = '0.10.36-rc.20260613'
const VISION_BUNDLE_URL = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VISION_VERSION}/vision_bundle.js`
const WASM_PATH = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${VISION_VERSION}/wasm`
const MULTICLASS_MODEL_URL = 'https://huggingface.co/litert-community/MediaPipe-ImageSegmenter-Selfie-Multiclass/resolve/main/selfie_multiclass_256x256.tflite'
const HAIR_MODEL_URL = 'https://storage.googleapis.com/mediapipe-models/image_segmenter/hair_segmenter/float32/latest/hair_segmenter.tflite'
const MAX_INPUT_SIZE = 1600

importScripts(VISION_BUNDLE_URL)

let segmentersPromise

async function getSegmenters() {
  if (!segmentersPromise) {
    segmentersPromise = (async () => {
      const vision = await self.Vision.FilesetResolver.forVisionTasks(WASM_PATH)
      const options = {
        baseOptions: { delegate: 'CPU' },
        runningMode: 'IMAGE',
        outputCategoryMask: true,
        outputConfidenceMasks: false,
      }
      const [multiclass, hair] = await Promise.all([
        self.Vision.ImageSegmenter.createFromOptions(vision, {
          ...options,
          baseOptions: { ...options.baseOptions, modelAssetPath: MULTICLASS_MODEL_URL },
        }),
        self.Vision.ImageSegmenter.createFromOptions(vision, {
          ...options,
          baseOptions: { ...options.baseOptions, modelAssetPath: HAIR_MODEL_URL },
        }),
      ])
      return { multiclass, hair }
    })()
  }
  return segmentersPromise
}

function createCanvas(width, height) {
  return new OffscreenCanvas(width, height)
}

function runSegmentation(segment, image) {
  return new Promise((resolve, reject) => {
    try {
      segment(image, result => {
        // MediaPipe only guarantees the category mask for the duration of
        // this callback. Copy it before the promise resumes on the next
        // microtask; otherwise the worker can receive an empty/invalid mask
        // and never produce a usable cutout.
        const categoryMask = result?.categoryMask
        resolve({
          categoryMask: categoryMask
            ? {
                width: categoryMask.width,
                height: categoryMask.height,
                values: new Uint8Array(categoryMask.getAsUint8Array()),
              }
            : undefined,
        })
        categoryMask?.close?.()
      })
    } catch (error) {
      reject(error)
    }
  })
}

function buildClassMask(categoryMask, classes) {
  const values = categoryMask.values
  const data = new Uint8Array(values.length)
  for (let index = 0; index < values.length; index += 1) data[index] = classes.has(values[index]) ? 1 : 0
  return { width: categoryMask.width, height: categoryMask.height, data }
}

function canvasToBinaryMask(canvas) {
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Unable to inspect the merged head mask.')
  const pixels = context.getImageData(0, 0, canvas.width, canvas.height).data
  const data = new Uint8Array(canvas.width * canvas.height)
  for (let index = 0; index < data.length; index += 1) {
    data[index] = pixels[index * 4 + 3] > 0 ? 1 : 0
  }
  return { width: canvas.width, height: canvas.height, data }
}

function unionMaskCanvases(first, second) {
  const canvas = createCanvas(first.width, first.height)
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Unable to merge the head masks.')
  context.drawImage(first, 0, 0)
  context.globalCompositeOperation = 'source-over'
  context.drawImage(second, 0, 0)
  return canvasToBinaryMask(canvas)
}

function fillMaskHoles(mask) {
  const { width, height, data } = mask
  const outside = new Uint8Array(data.length)
  const queue = []

  function enqueue(index) {
    if (data[index] || outside[index]) return
    outside[index] = 1
    queue.push(index)
  }

  for (let x = 0; x < width; x += 1) {
    enqueue(x)
    enqueue((height - 1) * width + x)
  }
  for (let y = 0; y < height; y += 1) {
    enqueue(y * width)
    enqueue(y * width + width - 1)
  }

  for (let cursor = 0; cursor < queue.length; cursor += 1) {
    const index = queue[cursor]
    const x = index % width
    const y = Math.floor(index / width)
    if (x > 0) enqueue(index - 1)
    if (x + 1 < width) enqueue(index + 1)
    if (y > 0) enqueue(index - width)
    if (y + 1 < height) enqueue(index + width)
  }

  const filled = new Uint8Array(data)
  for (let index = 0; index < filled.length; index += 1) {
    if (!filled[index] && !outside[index]) filled[index] = 1
  }
  return { width, height, data: filled }
}

function findComponents(mask) {
  const { width, height, data } = mask
  const labels = new Int32Array(data.length).fill(-1)
  const components = []
  const neighbors = [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]]

  for (let start = 0; start < data.length; start += 1) {
    if (!data[start] || labels[start] !== -1) continue
    const label = components.length
    const queue = [start]
    labels[start] = label
    let area = 0
    let minX = width
    let minY = height
    let maxX = 0
    let maxY = 0

    for (let cursor = 0; cursor < queue.length; cursor += 1) {
      const index = queue[cursor]
      const x = index % width
      const y = Math.floor(index / width)
      area += 1
      minX = Math.min(minX, x)
      minY = Math.min(minY, y)
      maxX = Math.max(maxX, x)
      maxY = Math.max(maxY, y)
      for (const [dx, dy] of neighbors) {
        const nextX = x + dx
        const nextY = y + dy
        if (nextX < 0 || nextY < 0 || nextX >= width || nextY >= height) continue
        const next = nextY * width + nextX
        if (data[next] && labels[next] === -1) {
          labels[next] = label
          queue.push(next)
        }
      }
    }
    components.push({ area, minX, minY, maxX, maxY, label })
  }
  return { labels, components }
}

function cleanMask(mask) {
  const { width, height, data } = mask
  const { labels, components } = findComponents(mask)
  const anchor = components.reduce((largest, component) => !largest || component.area > largest.area ? component : largest, undefined)
  if (!anchor) return mask

  const anchorWidth = Math.max(2, anchor.maxX - anchor.minX)
  const anchorHeight = Math.max(2, anchor.maxY - anchor.minY)
  const roi = {
    minX: Math.max(0, anchor.minX - anchorWidth * 0.18),
    maxX: Math.min(width - 1, anchor.maxX + anchorWidth * 0.18),
    minY: Math.max(0, anchor.minY - anchorHeight * 0.18),
    maxY: Math.min(height - 1, anchor.maxY + anchorHeight * 0.18),
  }
  const minimumArea = Math.max(8, Math.round(width * height * 0.00015))
  const keepLabels = new Set()
  for (const component of components) {
    const intersectsRoi = component.maxX >= roi.minX && component.minX <= roi.maxX &&
      component.maxY >= roi.minY && component.minY <= roi.maxY
    if (component.label === anchor.label || (component.area >= minimumArea && intersectsRoi)) keepLabels.add(component.label)
  }

  const cleaned = new Uint8Array(data.length)
  for (let index = 0; index < data.length; index += 1) cleaned[index] = keepLabels.has(labels[index]) ? 1 : 0
  return { ...mask, data: cleaned }
}

function getBinaryMaskBounds(mask) {
  let minX = mask.width
  let minY = mask.height
  let maxX = -1
  let maxY = -1
  for (let index = 0; index < mask.data.length; index += 1) {
    if (!mask.data[index]) continue
    const x = index % mask.width
    const y = Math.floor(index / mask.width)
    minX = Math.min(minX, x)
    minY = Math.min(minY, y)
    maxX = Math.max(maxX, x)
    maxY = Math.max(maxY, y)
  }
  return maxX >= 0 ? { minX, minY, maxX, maxY } : undefined
}

function limitToHeadEllipse(mask, faceMask) {
  const faceBounds = getBinaryMaskBounds(faceMask)
  if (!faceBounds) return mask
  const faceWidth = Math.max(2, faceBounds.maxX - faceBounds.minX + 1)
  const faceHeight = Math.max(2, faceBounds.maxY - faceBounds.minY + 1)
  const centerX = (faceBounds.minX + faceBounds.maxX) / 2
  // Face is the anchor; hair may expand around it, but cannot make the
  // output bounding box grow without limit.
  const centerY = faceBounds.minY + faceHeight * 0.35
  const radiusX = Math.max(faceWidth * 1.8, faceHeight * 1.45)
  const radiusY = Math.max(faceHeight * 1.65, faceWidth * 1.2)
  const limited = new Uint8Array(mask.data.length)
  for (let index = 0; index < mask.data.length; index += 1) {
    if (!mask.data[index]) continue
    const x = index % mask.width
    const y = Math.floor(index / mask.width)
    const normalizedX = (x - centerX) / radiusX
    const normalizedY = (y - centerY) / radiusY
    if (normalizedX * normalizedX + normalizedY * normalizedY <= 1) limited[index] = 1
  }
  return { ...mask, data: limited }
}

function maskToCanvas(mask, width, height) {
  const canvas = createCanvas(width, height)
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Unable to create the mask canvas.')
  const imageData = new ImageData(mask.width, mask.height)
  for (let index = 0; index < mask.data.length; index += 1) {
    const offset = index * 4
    imageData.data[offset] = 255
    imageData.data[offset + 1] = 255
    imageData.data[offset + 2] = 255
    imageData.data[offset + 3] = mask.data[index] ? 255 : 0
  }
  const source = createCanvas(mask.width, mask.height)
  source.getContext('2d')?.putImageData(imageData, 0, 0)
  context.drawImage(source, 0, 0, width, height)
  return canvas
}

function dilateMask(mask, radius) {
  const width = mask.width
  const height = mask.height
  const context = mask.getContext('2d')
  if (!context) throw new Error('Unable to inspect the mask.')
  const sourcePixels = context.getImageData(0, 0, width, height).data
  const source = new Uint8Array(width * height)
  for (let index = 0; index < source.length; index += 1) source[index] = sourcePixels[index * 4 + 3] ? 1 : 0

  const horizontal = new Uint8Array(source.length)
  for (let y = 0; y < height; y += 1) {
    let count = 0
    for (let x = 0; x < width; x += 1) {
      count += source[y * width + x]
      if (x > radius) count -= source[y * width + x - radius - 1]
      horizontal[y * width + x] = count > 0 ? 1 : 0
    }
  }

  const expanded = new Uint8Array(source.length)
  let minX = width
  let minY = height
  let maxX = -1
  let maxY = -1
  for (let x = 0; x < width; x += 1) {
    let count = 0
    for (let y = 0; y < height; y += 1) {
      count += horizontal[y * width + x]
      if (y > radius) count -= horizontal[(y - radius - 1) * width + x]
      if (!count) continue
      expanded[y * width + x] = 1
      minX = Math.min(minX, x)
      minY = Math.min(minY, y)
      maxX = Math.max(maxX, x)
      maxY = Math.max(maxY, y)
    }
  }

  const imageData = new ImageData(width, height)
  for (let index = 0; index < expanded.length; index += 1) {
    const offset = index * 4
    imageData.data[offset] = 255
    imageData.data[offset + 1] = 255
    imageData.data[offset + 2] = 255
    imageData.data[offset + 3] = expanded[index] ? 255 : 0
  }
  const canvas = createCanvas(width, height)
  canvas.getContext('2d')?.putImageData(imageData, 0, 0)
  return { canvas, minX, minY, maxX, maxY }
}

function getCanvasBounds(bounds, outputWidth, outputHeight) {
  if (bounds.maxX < bounds.minX || bounds.maxY < bounds.minY) return undefined
  const padding = Math.max(10, Math.round(Math.min(outputWidth, outputHeight) * 0.035))
  return {
    left: Math.max(0, bounds.minX - padding),
    top: Math.max(0, bounds.minY - padding),
    right: Math.min(outputWidth, bounds.maxX + 1 + padding),
    bottom: Math.min(outputHeight, bounds.maxY + 1 + padding),
  }
}

function renderCutout(source, selectedMask, crop, maskWidth, maskHeight) {
  const { width: outputWidth, height: outputHeight } = selectedMask
  const selectedImage = createCanvas(outputWidth, outputHeight)
  const selectedImageContext = selectedImage.getContext('2d')
  if (!selectedImageContext) throw new Error('Unable to create the selected image.')
  // Crop bounds are in mask pixels. drawImage samples the original bitmap.
  const sourceScaleX = source.width / maskWidth
  const sourceScaleY = source.height / maskHeight
  selectedImageContext.drawImage(
    source,
    crop.left * sourceScaleX,
    crop.top * sourceScaleY,
    (crop.right - crop.left) * sourceScaleX,
    (crop.bottom - crop.top) * sourceScaleY,
    0,
    0,
    outputWidth,
    outputHeight,
  )
  selectedImageContext.globalCompositeOperation = 'destination-in'
  selectedImageContext.drawImage(selectedMask, 0, 0)

  const outlineMask = createCanvas(outputWidth, outputHeight)
  const outlineContext = outlineMask.getContext('2d')
  if (!outlineContext) throw new Error('Unable to create the outline mask.')
  // The outline is calculated after cropping, so it has the same visual
  // ratio for small and large uploads. Keep a small clamp for tiny faces.
  const borderSize = Math.min(18, Math.max(4, Math.round(Math.min(outputWidth, outputHeight) * 0.025)))
  const offsets = [
    [-borderSize, -borderSize], [0, -borderSize], [borderSize, -borderSize],
    [-borderSize, 0], [borderSize, 0],
    [-borderSize, borderSize], [0, borderSize], [borderSize, borderSize],
  ]
  for (const [offsetX, offsetY] of offsets) outlineContext.drawImage(selectedMask, offsetX, offsetY)
  outlineContext.globalCompositeOperation = 'destination-out'
  outlineContext.drawImage(selectedMask, 0, 0)

  const fullCanvas = createCanvas(outputWidth, outputHeight)
  const fullContext = fullCanvas.getContext('2d')
  if (!fullContext) throw new Error('Unable to create the output canvas.')
  fullContext.fillStyle = '#fff'
  fullContext.fillRect(0, 0, outputWidth, outputHeight)
  fullContext.globalCompositeOperation = 'destination-in'
  fullContext.drawImage(outlineMask, 0, 0)
  fullContext.globalCompositeOperation = 'source-over'
  fullContext.drawImage(selectedImage, 0, 0)
  return fullCanvas
}

async function processImage(request) {
  const startedAt = performance.now()
  const image = await createImageBitmap(new Blob([request.buffer], { type: request.mimeType }))
  try {
    const { multiclass, hair } = await getSegmenters()
    const multiclassResult = await runSegmentation(
      (source, callback) => multiclass.segment(source, callback),
      image,
    )
    const hairResult = await runSegmentation(
      (source, callback) => hair.segment(source, callback),
      image,
    )
    const multiclassMask = multiclassResult.categoryMask
    const hairCategoryMask = hairResult.categoryMask
    if (!multiclassMask || !hairCategoryMask) {
      throw new Error('The face and hair segmenters did not return masks.')
    }

    // Multi-class is used only for the face anchor. Hair Segmenter has a
    // higher-resolution, hair-specific mask and produces cleaner outer edges.
    const faceMask = buildClassMask(multiclassMask, new Set([3]))
    const hairMask = buildClassMask(hairCategoryMask, new Set([1]))
    const faceBounds = getBinaryMaskBounds(faceMask)
    const hairBounds = getBinaryMaskBounds(hairMask)
    if (!faceBounds && !hairBounds) {
      throw new Error('The face and hair segmenters returned empty masks.')
    }
    const scale = Math.min(1, MAX_INPUT_SIZE / Math.max(image.width, image.height))
    const outputWidth = Math.max(1, Math.round(image.width * scale))
    const outputHeight = Math.max(1, Math.round(image.height * scale))
    const faceMaskCanvas = maskToCanvas(faceMask, outputWidth, outputHeight)
    const hairMaskCanvas = maskToCanvas(hairMask, outputWidth, outputHeight)
    const mergedMask = unionMaskCanvases(faceMaskCanvas, hairMaskCanvas)
    const faceMaskAtOutputSize = canvasToBinaryMask(faceMaskCanvas)
    const limitedMask = limitToHeadEllipse(mergedMask, faceMaskAtOutputSize)
    const cleanedMask = fillMaskHoles(cleanMask(limitedMask))
    const cleanedBounds = getBinaryMaskBounds(cleanedMask)
    if (!cleanedBounds) throw new Error('The merged head mask has no visible pixels.')
    const cleanedMaskCanvas = maskToCanvas(cleanedMask, outputWidth, outputHeight)
    const dilationRadius = Math.max(3, Math.round(Math.min(outputWidth, outputHeight) * 0.004))
    const expandedMask = dilateMask(cleanedMaskCanvas, dilationRadius)
    const crop = getCanvasBounds(expandedMask, outputWidth, outputHeight)
    if (!crop || crop.right <= crop.left || crop.bottom <= crop.top) {
      throw new Error('The detected head mask has no visible pixels.')
    }
    const croppedCanvas = createCanvas(crop.right - crop.left, crop.bottom - crop.top)
    const croppedContext = croppedCanvas.getContext('2d')
    if (!croppedContext) throw new Error('Unable to create the cropped output.')
    croppedContext.drawImage(
      expandedMask.canvas,
      crop.left,
      crop.top,
      crop.right - crop.left,
      crop.bottom - crop.top,
      0,
      0,
      croppedCanvas.width,
      croppedCanvas.height,
    )
    const cutoutCanvas = renderCutout(
      image,
      croppedCanvas,
      crop,
      outputWidth,
      outputHeight,
    )
    const blob = await cutoutCanvas.convertToBlob({ type: 'image/png' })
    return {
      buffer: await blob.arrayBuffer(),
      metrics: {
        durationMs: Math.round(performance.now() - startedAt),
        imageWidth: image.width,
        imageHeight: image.height,
        outputWidth: croppedCanvas.width,
        outputHeight: croppedCanvas.height,
        runtime: 'CPU',
      },
    }
  } finally {
    image.close()
  }
}

self.addEventListener('message', event => {
  const request = event.data
  if (request?.type !== 'process') return
  void processImage(request)
    .then(result => self.postMessage(
      { type: 'result', id: request.id, buffer: result.buffer, metrics: result.metrics },
      [result.buffer],
    ))
    .catch(error => {
      const message = error instanceof Error
        ? `${error.name}: ${error.message}`
        : String(error || 'Unable to process image.')
      console.error('[face-cutout.worker]', error)
      self.postMessage({ type: 'error', id: request.id, message })
    })
})
