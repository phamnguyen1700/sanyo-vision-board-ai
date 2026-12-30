import { getSelfieMulticlassSegmenter } from './mediapipe-loader'
import type {
  FaceCutoutMode,
  FaceCutoutResult,
  FaceCutoutRuntime,
  ImageSegmenterResult,
  VisionImageSource,
} from '../types'

const MAX_INPUT_SIZE = 1600
const KEEP_CLASSES = new Set([1, 3, 5])

type BinaryMask = {
  width: number
  height: number
  data: Uint8Array
}

type MaskComponent = {
  area: number
  minX: number
  minY: number
  maxX: number
  maxY: number
  label: number
}

function loadImage(file: File) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image()
    const objectUrl = URL.createObjectURL(file)

    image.onload = () => {
      URL.revokeObjectURL(objectUrl)
      resolve(image)
    }
    image.onerror = () => {
      URL.revokeObjectURL(objectUrl)
      reject(new Error('Unable to read the selected image.'))
    }
    image.src = objectUrl
  })
}

function createCanvas(width: number, height: number) {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return canvas
}

function runSegmentation(
  segment: (image: VisionImageSource, callback: (result: ImageSegmenterResult) => void) => void,
  image: VisionImageSource,
) {
  return new Promise<ImageSegmenterResult>((resolve, reject) => {
    try {
      segment(image, resolve)
    } catch (error) {
      reject(error)
    }
  })
}

function buildClassMask(
  categoryMask: NonNullable<ImageSegmenterResult['categoryMask']>,
  classes: Set<number>,
): BinaryMask {
  const width = categoryMask.width
  const height = categoryMask.height
  const values = categoryMask.getAsUint8Array()
  const data = new Uint8Array(values.length)
  for (let index = 0; index < values.length; index += 1) {
    data[index] = classes.has(values[index]) ? 1 : 0
  }
  return { width, height, data }
}

function buildInitialMask(categoryMask: NonNullable<ImageSegmenterResult['categoryMask']>): BinaryMask {
  return buildClassMask(categoryMask, KEEP_CLASSES)
}

function findComponents(mask: BinaryMask) {
  const { width, height, data } = mask
  const labels = new Int32Array(data.length).fill(-1)
  const components: MaskComponent[] = []
  const neighbors = [
    [-1, -1], [0, -1], [1, -1],
    [-1, 0], [1, 0],
    [-1, 1], [0, 1], [1, 1],
  ]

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

function cleanMask(mask: BinaryMask) {
  const { width, height, data } = mask
  const { labels, components } = findComponents(mask)
  const anchor = components.reduce<MaskComponent | undefined>(
    (largest, component) => !largest || component.area > largest.area ? component : largest,
    undefined,
  )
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
  const keepLabels = new Set<number>()

  for (const component of components) {
    const intersectsRoi = component.maxX >= roi.minX && component.minX <= roi.maxX &&
      component.maxY >= roi.minY && component.minY <= roi.maxY
    if (component.label === anchor.label || (component.area >= minimumArea && intersectsRoi)) {
      keepLabels.add(component.label)
    }
  }

  const cleaned = new Uint8Array(data.length)
  for (let index = 0; index < data.length; index += 1) {
    cleaned[index] = keepLabels.has(labels[index]) ? 1 : 0
  }
  return { ...mask, data: cleaned }
}

type MaskBounds = {
  minX: number
  minY: number
  maxX: number
  maxY: number
}

function getBinaryMaskBounds(mask: BinaryMask): MaskBounds | undefined {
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

function limitToHeadEllipse(mask: BinaryMask, faceMask: BinaryMask) {
  const faceBounds = getBinaryMaskBounds(faceMask)
  if (!faceBounds) return mask

  const faceWidth = Math.max(2, faceBounds.maxX - faceBounds.minX + 1)
  const faceHeight = Math.max(2, faceBounds.maxY - faceBounds.minY + 1)
  const centerX = (faceBounds.minX + faceBounds.maxX) / 2
  const centerY = faceBounds.minY + faceHeight * 0.48
  const radiusX = Math.max(faceWidth * 1.35, faceHeight * 0.82)
  const radiusY = faceHeight * 0.95
  const limited = new Uint8Array(mask.data.length)

  for (let index = 0; index < mask.data.length; index += 1) {
    if (!mask.data[index]) continue
    const x = index % mask.width
    const y = Math.floor(index / mask.width)
    const normalizedX = (x - centerX) / radiusX
    const normalizedY = (y - centerY) / radiusY
    if (normalizedX * normalizedX + normalizedY * normalizedY <= 1) {
      limited[index] = 1
    }
  }

  return { ...mask, data: limited }
}

function maskToCanvas(mask: BinaryMask, width: number, height: number) {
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

function dilateMask(mask: HTMLCanvasElement, radius: number) {
  const width = mask.width
  const height = mask.height
  const context = mask.getContext('2d')
  if (!context) throw new Error('Unable to inspect the mask.')

  const sourcePixels = context.getImageData(0, 0, width, height).data
  const source = new Uint8Array(width * height)
  for (let index = 0; index < source.length; index += 1) {
    source[index] = sourcePixels[index * 4 + 3] ? 1 : 0
  }

  // Two 1D passes implement a square dilation in O(width * height), even for
  // large uploaded photos. The previous per-pixel neighbourhood loop could
  // freeze or crash the browser on a full-resolution segmentation mask.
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

function getCanvasBounds(
  bounds: { minX: number; minY: number; maxX: number; maxY: number },
  outputWidth: number,
  outputHeight: number,
) {
  const padding = Math.max(10, Math.round(Math.min(outputWidth, outputHeight) * 0.035))
  return {
    left: Math.max(0, bounds.minX - padding),
    top: Math.max(0, bounds.minY - padding),
    right: Math.min(outputWidth, bounds.maxX + 1 + padding),
    bottom: Math.min(outputHeight, bounds.maxY + 1 + padding),
  }
}

function renderCutout(
  source: VisionImageSource,
  selectedMask: HTMLCanvasElement,
  outputWidth: number,
  outputHeight: number,
) {
  const selectedImage = createCanvas(outputWidth, outputHeight)
  const selectedImageContext = selectedImage.getContext('2d')
  if (!selectedImageContext) throw new Error('Unable to create the selected image.')
  selectedImageContext.drawImage(source, 0, 0, outputWidth, outputHeight)
  selectedImageContext.globalCompositeOperation = 'destination-in'
  selectedImageContext.drawImage(selectedMask, 0, 0)

  const outlineMask = createCanvas(outputWidth, outputHeight)
  const outlineContext = outlineMask.getContext('2d')
  if (!outlineContext) throw new Error('Unable to create the outline mask.')
  const borderSize = Math.max(3, Math.round(Math.min(outputWidth, outputHeight) * 0.012))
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

export async function createFaceCutout(file: File, _mode: FaceCutoutMode): Promise<FaceCutoutResult> {
  const startedAt = performance.now()
  const image = await loadImage(file)
  const segmenter = await getSelfieMulticlassSegmenter()
  const segmentation = await runSegmentation(
    (source, callback) => segmenter.segment(source, callback),
    image,
  )
  const categoryMask = segmentation.categoryMask
  if (!categoryMask) throw new Error('Selfie Multi-class did not return a category mask.')

    const initial = buildInitialMask(categoryMask)
    const faceMask = buildClassMask(categoryMask, new Set([3]))
  categoryMask.close?.()
    const cleanedMask = limitToHeadEllipse(cleanMask(initial), faceMask)
  const scale = Math.min(1, MAX_INPUT_SIZE / Math.max(image.naturalWidth, image.naturalHeight))
  const outputWidth = Math.max(1, Math.round(image.naturalWidth * scale))
  const outputHeight = Math.max(1, Math.round(image.naturalHeight * scale))
    // Expand the final silhouette by five real output pixels. This is applied
    // after component cleanup so isolated fragments are not enlarged.
    const cleanedMaskCanvas = maskToCanvas(cleanedMask, outputWidth, outputHeight)
    const expandedMask = dilateMask(cleanedMaskCanvas, 5)
    const fullCanvas = renderCutout(image, expandedMask.canvas, outputWidth, outputHeight)
    const crop = getCanvasBounds(expandedMask, outputWidth, outputHeight)
  const croppedCanvas = createCanvas(crop.right - crop.left, crop.bottom - crop.top)
  const croppedContext = croppedCanvas.getContext('2d')
  if (!croppedContext) throw new Error('Unable to create the cropped output.')
  croppedContext.drawImage(
    fullCanvas,
    crop.left,
    crop.top,
    crop.right - crop.left,
    crop.bottom - crop.top,
    0,
    0,
    croppedCanvas.width,
    croppedCanvas.height,
  )

  return {
    dataUrl: croppedCanvas.toDataURL('image/png'),
    metrics: {
      durationMs: Math.round(performance.now() - startedAt),
      imageWidth: image.naturalWidth,
      imageHeight: image.naturalHeight,
      outputWidth: croppedCanvas.width,
      outputHeight: croppedCanvas.height,
      runtime: 'CPU' as FaceCutoutRuntime,
    },
  }
}
