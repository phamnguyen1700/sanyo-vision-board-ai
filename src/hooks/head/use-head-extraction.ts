'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import { headExtractionService } from '@/services/head-extraction.service'
import type { HeadJobStatus, HeadJobItemStatusResponse } from '@/types/head-extraction.types'

const POLL_INTERVAL_MS = 2500
const EMPTY_STICKER_URL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII='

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
  const fetchedIndexesRef = useRef(new Set<number>())

  const revokeResults = useCallback(() => {
    resultUrlsRef.current.forEach(url => {
      if (url.startsWith('blob:')) URL.revokeObjectURL(url)
    })
    resultUrlsRef.current = []
    fetchedIndexesRef.current.clear()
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
        const nextUrls = resultUrlsRef.current.slice()
        const responseItems = response.items ?? []
        const itemByIndex = new Map(responseItems.map(item => [item.index, item]))
        const completedIndexes = responseItems
          .filter(item => item.status === 'completed' && !fetchedIndexesRef.current.has(item.index))
          .map(item => item.index)

        await Promise.all(completedIndexes.map(async index => {
          try {
            const blob = await headExtractionService.getResult(jobId, index)
            nextUrls[index] = URL.createObjectURL(blob)
          } catch {
            nextUrls[index] = EMPTY_STICKER_URL
          } finally {
            fetchedIndexesRef.current.add(index)
          }
        }))

        for (let index = 0; index < 3; index += 1) {
          const item = itemByIndex.get(index)
          if (item && (item.status === 'failed' || item.status === 'expired')) {
            nextUrls[index] = EMPTY_STICKER_URL
          }
          if (!item && (response.status === 'failed' || response.status === 'expired')) {
            nextUrls[index] = EMPTY_STICKER_URL
          }
        }

        if (cancelled) return
        resultUrlsRef.current = nextUrls
        setResultUrls(nextUrls)

        const allItemsTerminal = [0, 1, 2].every(index => {
          const item = itemByIndex.get(index)
          return item ? TERMINAL_ITEM_STATUSES.has(item.status) : response.status === 'failed' || response.status === 'expired'
        })
        if (allItemsTerminal && nextUrls.filter(Boolean).length === 3) return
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

  const completed =
    resultUrls.length === 3 &&
    resultUrls.every(Boolean) &&
    [0, 1, 2].every(index => {
      const item = items.find(value => value.index === index)
      return item ? TERMINAL_ITEM_STATUSES.has(item.status) : false
    })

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
