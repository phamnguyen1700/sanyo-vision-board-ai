'use client'

import { useEffect, useRef, useState } from 'react'
import { ImagePlus, LoaderCircle, X } from 'lucide-react'

import { Button } from '@/components/ui/button'

type Props = {
  value?: File[]
  onChange?: (files: File[]) => void
  compress?: boolean
  maxWidth?: number
  maxFiles?: number
  accept?: string
  maxSizeBytes?: number
  className?: string
}

export function ImageUpload({
  value = [],
  onChange,
  compress = false,
  maxWidth = 2000,
  maxFiles = 8,
  accept = 'image/jpeg,image/png,image/webp',
  maxSizeBytes = 10 * 1024 * 1024,
  className = '',
}: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [previews, setPreviews] = useState<string[]>([])
  const [loadedPreviews, setLoadedPreviews] = useState<boolean[]>([])
  const [error, setError] = useState('')

  useEffect(() => {
    const urls = value.map(file => URL.createObjectURL(file))
    setPreviews(urls)
    setLoadedPreviews(urls.map(() => false))
    return () => urls.forEach(url => URL.revokeObjectURL(url))
  }, [value])

  async function prepareFile(file: File) {
    if (!compress) return file

    const sourceUrl = URL.createObjectURL(file)
    try {
      const image = new Image()
      image.src = sourceUrl
      await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve()
        image.onerror = () => reject(new Error('Unable to read image.'))
      })

      const scale = Math.min(1, maxWidth / image.naturalWidth)
      const canvas = document.createElement('canvas')
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
      const context = canvas.getContext('2d')
      if (!context) return file
      context.drawImage(image, 0, 0, canvas.width, canvas.height)

      const blob = await new Promise<Blob | null>(resolve =>
        canvas.toBlob(resolve, file.type === 'image/png' ? 'image/png' : 'image/jpeg', 0.9),
      )
      return blob ? new File([blob], file.name, { type: blob.type, lastModified: file.lastModified }) : file
    } finally {
      URL.revokeObjectURL(sourceUrl)
    }
  }

  async function chooseFiles(event: React.ChangeEvent<HTMLInputElement>) {
    const selected = Array.from(event.target.files ?? [])
    event.target.value = ''
    if (!selected.length) return

    const acceptedTypes = accept.split(',').map(type => type.trim())
    if (selected.some(file => !acceptedTypes.includes(file.type))) {
      setError('Please choose a JPG, PNG, or WebP image.')
      return
    }
    if (!compress && selected.some(file => file.size > maxSizeBytes)) {
      setError('Each image must be smaller than 10 MB.')
      return
    }

    try {
      const prepared = await Promise.all(selected.map(prepareFile))
      if (prepared.some(file => file.size > maxSizeBytes)) {
        setError('The compressed image is still larger than 10 MB.')
        return
      }
      setError('')
      onChange?.([...value, ...prepared].slice(0, maxFiles))
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Unable to process image.')
    }
  }

  function remove(index: number) {
    onChange?.(value.filter((_, itemIndex) => itemIndex !== index))
  }

  return (
    <div className={`image-upload ${className}`}>
      <div className="image-upload__grid">
        {value.map((_, index) => (
          <div className="image-upload__card" key={index}>
            <button
              type="button"
              className="image-upload__preview"
              onClick={() => inputRef.current?.click()}
              aria-label={`Replace image ${index + 1}`}
            >
              {previews[index] && (
                <>
                  <img
                    src={previews[index]}
                    alt={`Image ${index + 1}`}
                    onLoad={() =>
                      setLoadedPreviews(current =>
                        current.map((loaded, itemIndex) => itemIndex === index ? true : loaded),
                      )
                    }
                  />
                  {!loadedPreviews[index] && (
                    <span className="image-upload__loading" aria-label="Loading">
                      <LoaderCircle aria-hidden="true" />
                    </span>
                  )}
                </>
              )}
            </button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="image-upload__remove"
              onClick={() => remove(index)}
              aria-label={`Remove image ${index + 1}`}
            >
              <X aria-hidden="true" />
            </Button>
            <div className="image-upload__status">
              {loadedPreviews[index] ? '✓ Uploaded' : 'Loading...'}
            </div>
          </div>
        ))}

        {value.length < maxFiles && (
          <button
            type="button"
            className={`image-upload__add ${value.length === 0 ? 'image-upload__add--empty' : ''}`}
            onClick={() => inputRef.current?.click()}
            aria-label="Add images"
          >
            <span className="image-upload__add-icon">
              <ImagePlus aria-hidden="true" />
            </span>
            <strong>Add images</strong>
            <span>PNG, JPG, WebP or AVIF</span>
          </button>
        )}
      </div>
      <input ref={inputRef} type="file" accept={accept} multiple onChange={chooseFiles} hidden />
      {error && <span className="image-upload__error" role="alert">{error}</span>}
    </div>
  )
}
