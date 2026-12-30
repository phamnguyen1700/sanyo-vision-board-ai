import type { FaceCutoutMetrics, FaceCutoutMode, FaceCutoutResult } from '../types'

type WorkerRequest = {
  type: 'process'
  id: number
  buffer: ArrayBuffer
  mimeType: string
  mode: FaceCutoutMode
}

type WorkerResponse =
  | { type: 'result'; id: number; buffer: ArrayBuffer; metrics: FaceCutoutMetrics }
  | { type: 'error'; id: number; message: string }

type PendingRequest = {
  resolve: (result: FaceCutoutResult) => void
  reject: (error: Error) => void
}

let worker: Worker | undefined
let nextRequestId = 0
let workerGeneration = 0
const pending = new Map<number, PendingRequest>()

function failWorker(error: Error) {
  worker?.terminate()
  worker = undefined
  for (const request of pending.values()) request.reject(error)
  pending.clear()
}

function getWorker() {
  if (typeof Worker === 'undefined') throw new Error('Web Worker is not supported in this browser.')
  if (worker) return worker

  const nextWorker = new Worker('/face-cutout.worker.js?v=20261231-hybrid-face-hair-head-limit')
  nextWorker.onmessage = (event: MessageEvent<WorkerResponse>) => {
    const response = event.data
    const request = pending.get(response.id)
    if (!request) return
    pending.delete(response.id)
    if (response.type === 'error') {
      request.reject(new Error(response.message))
      return
    }
    request.resolve({
      blob: new Blob([response.buffer], { type: 'image/png' }),
      metrics: response.metrics,
    })
  }
  nextWorker.onerror = event => {
    const detail = event.message ? `: ${event.message}` : ''
    failWorker(new Error(`Face cutout worker failed${detail}`))
  }
  nextWorker.onmessageerror = () => {
    failWorker(new Error('Face cutout worker returned an unreadable response.'))
  }
  worker = nextWorker
  return nextWorker
}

export async function processCutoutInWorker(file: File, mode: FaceCutoutMode) {
  const generation = workerGeneration
  const buffer = await file.arrayBuffer()
  if (generation !== workerGeneration) throw new Error('Face cutout worker was cancelled.')
  const id = ++nextRequestId

  return new Promise<FaceCutoutResult>((resolve, reject) => {
    pending.set(id, { resolve, reject })
    try {
      const request: WorkerRequest = { type: 'process', id, buffer, mimeType: file.type || 'image/jpeg', mode }
      getWorker().postMessage(request, [buffer])
    } catch (error) {
      pending.delete(id)
      reject(error instanceof Error ? error : new Error('Unable to start face cutout worker.'))
    }
  })
}

export function terminateCutoutWorker() {
  workerGeneration += 1
  failWorker(new Error('Face cutout worker was cancelled.'))
}
