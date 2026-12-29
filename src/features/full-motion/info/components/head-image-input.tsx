'use client'

import { ImageUpload } from '@/components/image-upload'

type Props = {
  value: File[]
  onChange: (files: File[]) => void
}

export function HeadImageInput({ value, onChange }: Props) {
  return (
    <div className="fm-head-image-input">
      <span className="fm-head-image-input__label">4. Gửi SANYO 3 tấm ảnh của bạn nha!</span>
      <ImageUpload
        value={value}
        onChange={onChange}
        compress
        maxWidth={2000}
        maxFiles={3}
      />
      <span className="fm-head-image-input__hint">Chọn đủ 3 ảnh để tiếp tục</span>
    </div>
  )
}
