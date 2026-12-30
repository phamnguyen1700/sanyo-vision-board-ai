import type { ImageSegmenterInstance, VisionModule } from '../types'

const VISION_BUNDLE_URL =
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35/vision_bundle.mjs'
const WASM_PATH =
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.35/wasm'
const SELFIE_MULTICLASS_MODEL_URL =
  'https://huggingface.co/litert-community/MediaPipe-ImageSegmenter-Selfie-Multiclass/resolve/main/selfie_multiclass_256x256.tflite'

let modulePromise: Promise<VisionModule> | undefined
let visionPromise: ReturnType<VisionModule['FilesetResolver']['forVisionTasks']> | undefined
let selfieMulticlassSegmenterPromise: Promise<ImageSegmenterInstance> | undefined

function loadVisionModule() {
  if (!modulePromise) {
    modulePromise = import(/* webpackIgnore: true */ VISION_BUNDLE_URL) as Promise<VisionModule>
  }

  return modulePromise
}

async function createVisionFileset() {
  if (!visionPromise) {
    visionPromise = loadVisionModule().then((module) =>
      module.FilesetResolver.forVisionTasks(WASM_PATH),
    )
  }

  return visionPromise
}

export async function getSelfieMulticlassSegmenter() {
  if (!selfieMulticlassSegmenterPromise) {
    selfieMulticlassSegmenterPromise = (async () => {
      const [module, vision] = await Promise.all([loadVisionModule(), createVisionFileset()])

      return module.ImageSegmenter.createFromOptions(vision, {
        // Keep the single-task demo deterministic across browsers. A GPU
        // creation failure followed by a CPU retry can corrupt the WASM graph.
        baseOptions: { modelAssetPath: SELFIE_MULTICLASS_MODEL_URL, delegate: 'CPU' },
        runningMode: 'IMAGE',
        outputCategoryMask: true,
        outputConfidenceMasks: false,
      })
    })()
  }

  return selfieMulticlassSegmenterPromise
}
