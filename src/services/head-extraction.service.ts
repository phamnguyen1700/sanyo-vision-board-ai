import axios from 'axios'
import { env } from '@/config/env.config'
import { endpoints } from '@/config/endpoints.config'
import type { HeadGender, HeadJobResponse, HeadJobStatusResponse } from '@/types/head-extraction.types'

const headClient = axios.create({
  baseURL: env.headApiBaseUrl,
  withCredentials: false,
})

export const headExtractionService = {
  async submit(files: File[], gender: HeadGender) {
    const form = new FormData()
    files.forEach(file => form.append('images', file))
    form.append('gender', gender)
    const response = await headClient.post<HeadJobResponse>(`${endpoints.head.jobs}/batch`, form)
    return response.data
  },

  async getStatus(jobId: string) {
    const response = await headClient.get<HeadJobStatusResponse>(endpoints.head.status(jobId))
    return response.data
  },

  async getResult(jobId: string, index: number) {
    const response = await headClient.get<Blob>(endpoints.head.itemResult(jobId, index), {
      responseType: 'blob',
    })
    return response.data
  },
}
