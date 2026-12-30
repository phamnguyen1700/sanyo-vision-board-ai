import { processCutoutInWorker } from './cutout-worker.client'
import type { FaceCutoutMode, FaceCutoutResult } from '../types'

export async function createFaceCutout(file: File, mode: FaceCutoutMode): Promise<FaceCutoutResult> {
  return processCutoutInWorker(file, mode)
}
