'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { createFaceCutout } from '../services/cutout.service'
import { terminateCutoutWorker } from '../services/cutout-worker.client'
import type {
  FaceCutoutBatchItem,
  FaceCutoutBatchStatus,
  FaceCutoutMode,
} from '../types'

const MODE: FaceCutoutMode = 'selfie-multiclass'

export function useHeadCutoutBatch() {
  const [files, setFiles] = useState<File[]>([])
  const [jobId, setJobId] = useState('')
  const [status, setStatus] = useState<FaceCutoutBatchStatus>('idle')
  const [items, setItems] = useState<FaceCutoutBatchItem[]>([])
  const [resultUrls, setResultUrls] = useState<string[]>([])
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const resultUrlsRef = useRef<string[]>([])
  const requestId = useRef(0)

  const revokeResults = useCallback(() => {
    resultUrlsRef.current.forEach(url => {
      if (url.startsWith('blob:')) URL.revokeObjectURL(url)
    })
    resultUrlsRef.current = []
    setResultUrls([])
  }, [])

  const selectFiles = useCallback((nextFiles: File[]) => {
    requestId.current += 1
    terminateCutoutWorker()
    revokeResults()
    setFiles(nextFiles.slice(0, 3))
    setJobId('')
    setStatus('idle')
    setItems([])
    setError('')
    setIsSubmitting(false)
  }, [revokeResults])

  const reset = useCallback(() => selectFiles([]), [selectFiles])

  const submit = useCallback(async (force = false) => {
    if (files.length !== 3) return
    if (!force && (status === 'submitting' || status === 'processing')) return

    const id = ++requestId.current
    const localJobId = `local-${Date.now()}-${id}`
    setJobId(localJobId)
    setIsSubmitting(true)
    setStatus('submitting')
    setError('')
    revokeResults()

    const initialItems: FaceCutoutBatchItem[] = [0, 1, 2].map(index => ({
      index,
      status: 'queued',
    }))
    setItems(initialItems)

    let failed = false
    setStatus('processing')

    for (let index = 0; index < files.length; index += 1) {
      if (id !== requestId.current) return

      setItems(current => current.map(item =>
        item.index === index ? { ...item, status: 'processing' } : item,
      ))

      try {
        const result = await createFaceCutout(files[index], MODE)
        if (id !== requestId.current) return

        const url = URL.createObjectURL(result.blob)
        resultUrlsRef.current[index] = url
        setResultUrls([...resultUrlsRef.current])
        setItems(current => current.map(item =>
          item.index === index ? { ...item, status: 'completed' } : item,
        ))
      } catch (cause) {
        if (id !== requestId.current) return
        failed = true
        const message = cause instanceof Error ? cause.message : 'Khong the xu ly anh.'
        setItems(current => current.map(item =>
          item.index === index ? { ...item, status: 'failed', error: message } : item,
        ))
        setError(message)
      }
    }

    if (id !== requestId.current) return
    setStatus(failed ? 'failed' : 'completed')
    setIsSubmitting(false)
  }, [files, revokeResults, status])

  const retry = useCallback(() => {
    if (files.length === 3 && status === 'failed') void submit(true)
  }, [files.length, status, submit])

  useEffect(() => () => {
    requestId.current += 1
    terminateCutoutWorker()
    revokeResults()
  }, [revokeResults])

  return {
    files,
    jobId,
    status,
    items,
    resultUrls,
    error,
    isSubmitting,
    isPending: status === 'submitting' || status === 'queued' || status === 'processing',
    isComplete: status === 'completed' && resultUrls.length === 3,
    selectFiles,
    reset,
    submit,
    retry,
  }
}
