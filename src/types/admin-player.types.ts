export interface AdminPlayerRecord {
  id: string
  name: string
  gender: string
  dataUsageConsent: boolean
  createdAt: string
}

export interface AdminPlayerStatsResponse {
  totalPlayers: number
  dataUsageConsentCount: number
}

export interface AdminPlayerListResponse {
  items: AdminPlayerRecord[]
  nextCursor: string | null
  hasMore: boolean
  pageSize: number
}

export interface AdminPlayerListQuery {
  cursor?: string
  pageSize?: number
  search?: string
  dataUsageConsent?: boolean
}
