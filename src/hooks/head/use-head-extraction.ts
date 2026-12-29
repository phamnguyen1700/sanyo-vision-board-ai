'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { headExtractionService } from '@/services/head-extraction.service'
import type { HeadGender, HeadJobStatus, HeadJobItemStatusResponse } from '@/types/head-extraction.types'

const POLL_INTERVAL_MS = 2500
const MAX_DOWNLOAD_ATTEMPTS = 3
const TERMINAL_ITEM_STATUSES = new Set(['completed', 'failed', 'expired'])

export function useHeadExtraction() {
  const [files, setFiles] = useState<File[]>([])
  const [jobId, setJobId] = useState('')
  const [status, setStatus] = useState<HeadJobStatus>('idle')
  const [items, setItems] = useState<HeadJobItemStatusResponse[]>([])
  const [resultUrls, setResultUrls] = useState<string[]>([])
  const [error, setError] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const resultUrlsRef = useRef<string[]>([])
  const requestId = useRef(0)
  const submittedGender = useRef<HeadGender | null>(null)

  const revokeResults = useCallback(() => {
    resultUrlsRef.current.forEach(url => {
      if (url.startsWith('blob:')) URL.revokeObjectURL(url)
    })
    resultUrlsRef.current = []
    setResultUrls([])
  }, [])

  const selectFiles = useCallback((nextFiles: File[]) => {
    requestId.current++
    submittedGender.current = null
    revokeResults()
    setFiles(nextFiles.slice(0, 3))
    setJobId('')
    setStatus('idle')
    setItems([])
    setError('')
    setIsSubmitting(false)
  }, [revokeResults])

  const reset = useCallback(() => selectFiles([]), [selectFiles])

  const submit = useCallback(async (gender: HeadGender, force = false) => {
    if (files.length !== 3) return
    if (!force && submittedGender.current === gender && (jobId || isSubmitting)) return
    const id = ++requestId.current
    submittedGender.current = gender
    revokeResults()
    setJobId('')
    setItems([])
    setIsSubmitting(true)
    setError('')
    setStatus('submitting')
    try {
      const response = await headExtractionService.submit(files, gender)
      if (id !== requestId.current) return
      setJobId(response.job_id)
      setStatus(response.status)
      setItems(response.items ?? [0, 1, 2].map(index => ({ index, status: response.status })))
    } catch (cause) {
      if (id !== requestId.current) return
      setStatus('failed')
      setError(cause instanceof Error ? cause.message : 'Không thể gửi ảnh lên máy chủ.')
    } finally {
      if (id === requestId.current) setIsSubmitting(false)
    }
  }, [files, jobId, isSubmitting, revokeResults])

  const retry = useCallback(() => {
    if (submittedGender.current && !isSubmitting) return submit(submittedGender.current, true)
  }, [submit, isSubmitting])

  useEffect(() => {
    if (!jobId) return
    const id = requestId.current
    let cancelled = false
    const downloadAttempts = [0, 0, 0]
    let timer: number | undefined
    const stale = () => cancelled || id !== requestId.current

    const poll = async () => {
      try {
        const response = await headExtractionService.getStatus(jobId)
        if (stale()) return
        const batch = response.items ?? []
        const terminal = TERMINAL_ITEM_STATUSES.has(response.status)
        const nextItems = await Promise.all([0, 1, 2].map(async (index): Promise<HeadJobItemStatusResponse> => {
          const item = batch.find(value => value.index === index)
          if (!item || (terminal && !TERMINAL_ITEM_STATUSES.has(item.status))) {
            return { index, status: terminal ? 'failed' : response.status }
          }
          if (item.status === 'completed' && !resultUrlsRef.current[index]) {
            try {
              const blob = await headExtractionService.getResult(jobId, index)
              if (!stale()) resultUrlsRef.current[index] = URL.createObjectURL(blob)
            } catch {
              downloadAttempts[index]++
              return { index, status: downloadAttempts[index] < MAX_DOWNLOAD_ATTEMPTS ? 'processing' : 'failed' }
            }
          }
          return item
        }))
        if (stale()) return
        setResultUrls([...resultUrlsRef.current])
        setItems(nextItems)
        const done = nextItems.every(item => TERMINAL_ITEM_STATUSES.has(item.status))
        const allFailed = done && !resultUrlsRef.current.some(Boolean)
        if (done) setStatus(allFailed ? 'failed' : 'completed')
        else setStatus(terminal ? 'processing' : response.status)
        if (response.error) setError(response.error)
        if (done) return
      } catch (cause) {
        if (!stale()) {
          setStatus('failed')
          setError(cause instanceof Error ? cause.message : 'Không thể kiểm tra trạng thái ảnh.')
        }
        return
      }
      if (!stale()) timer = window.setTimeout(() => void poll(), POLL_INTERVAL_MS)
    }

    timer = window.setTimeout(() => void poll(), POLL_INTERVAL_MS)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [jobId])

  useEffect(() => () => {
    requestId.current++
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
    isComplete: status === 'completed' && resultUrls.some(Boolean),
    selectFiles,
    reset,
    submit,
    retry,
  }
}
