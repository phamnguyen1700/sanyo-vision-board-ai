'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { headExtractionService } from '@/services/head-extraction.service'
import type { HeadJobStatus, HeadJobItemStatusResponse } from '@/types/head-extraction.types'

const POLL_INTERVAL_MS = 2500

export function useHeadExtraction() {
  const [files, setFiles] = useState<File[]>([])
  const [jobId, setJobId] = useState('')
  const [status, setStatus] = useState<HeadJobStatus>('idle')
  const [items, setItems] = useState<HeadJobItemStatusResponse[]>([])
  const [resultUrls, setResultUrls] = useState<string[]>([])
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const resultUrlsRef = useRef<string[]>([])

  const revokeResults = useCallback(() => {
    resultUrlsRef.current.forEach(url => URL.revokeObjectURL(url))
    resultUrlsRef.current = []
    setResultUrls([])
  }, [])

  const selectFiles = useCallback((nextFiles: File[]) => {
    revokeResults()
    setFiles(nextFiles.slice(0, 3))
    setJobId('')
    setStatus('idle')
    setItems([])
    setError('')
  }, [revokeResults])

  const reset = useCallback(() => {
    revokeResults()
    setFiles([])
    setJobId('')
    setStatus('idle')
    setItems([])
    setError('')
    setIsSubmitting(false)
  }, [revokeResults])

  const submit = useCallback(async () => {
    if (files.length !== 3 || isSubmitting) return
    revokeResults()
    setIsSubmitting(true)
    setError('')
    setStatus('submitting')
    try {
      const response = await headExtractionService.submit(files)
      setJobId(response.job_id)
      setStatus(response.status)
      setItems(response.items ?? [0, 1, 2].map(index => ({ index, status: response.status })))
      return response.job_id
    } catch (cause) {
      setStatus('failed')
      setError(cause instanceof Error ? cause.message : 'Không thể gửi ảnh lên máy chủ.')
      throw cause
    } finally {
      setIsSubmitting(false)
    }
  }, [files, isSubmitting, revokeResults])

  useEffect(() => {
    if (!jobId) return
    let cancelled = false
    let timer: number | undefined

    const poll = async () => {
      try {
        const response = await headExtractionService.getStatus(jobId)
        if (cancelled) return
        setStatus(response.status)
        setItems(response.items ?? [])
        if (response.error) setError(response.error)
        if (response.status === 'completed') {
          const blobs = await Promise.all([0, 1, 2].map(index => headExtractionService.getResult(jobId, index)))
          if (cancelled) return
          const urls = blobs.map(blob => URL.createObjectURL(blob))
          resultUrlsRef.current = urls
          setResultUrls(urls)
          return
        }
        if (response.status === 'failed' || response.status === 'expired') return
      } catch (cause) {
        if (!cancelled) {
          setStatus('failed')
          setError(cause instanceof Error ? cause.message : 'Không thể kiểm tra trạng thái ảnh.')
        }
        return
      }
      if (!cancelled) timer = window.setTimeout(() => void poll(), POLL_INTERVAL_MS)
    }

    timer = window.setTimeout(() => void poll(), POLL_INTERVAL_MS)
    return () => {
      cancelled = true
      if (timer !== undefined) window.clearTimeout(timer)
    }
  }, [jobId])

  useEffect(() => () => revokeResults(), [revokeResults])

  const completed = resultUrls.length === 3 && items.length === 3 && items.every(item => item.status === 'completed')

  return {
    files,
    jobId,
    status,
    items,
    resultUrls,
    error,
    isSubmitting,
    isPending: status === 'submitting' || status === 'queued' || status === 'processing' || (status === 'completed' && !completed),
    isComplete: completed,
    selectFiles,
    reset,
    submit,
    retry: submit,
  }
}
