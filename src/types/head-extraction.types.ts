export type HeadGender = 'male' | 'female' | 'other'

export type HeadJobStatus =
  | 'idle'
  | 'submitting'
  | 'queued'
  | 'processing'
  | 'completed'
  | 'failed'
  | 'expired'

export type HeadJobResponse = {
  job_id: string
  status: Exclude<HeadJobStatus, 'idle' | 'submitting'>
  queue_position?: number | null
  items?: HeadJobItemStatusResponse[]
}

export type HeadJobStatusResponse = {
  gender?: HeadGender
  job_id: string
  status: Exclude<HeadJobStatus, 'idle' | 'submitting'>
  error?: string | null
  created_at?: string
  updated_at?: string
  items?: HeadJobItemStatusResponse[]
}

export type HeadJobItemStatusResponse = {
  index: number
  status: Exclude<HeadJobStatus, 'idle' | 'submitting'>
  error?: string | null
}
