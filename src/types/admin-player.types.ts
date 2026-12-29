export interface AdminPlayerRecord {
  id: string
  name: string
  phone: string | null
  gender: string
  dataUsageConsent: boolean
  marketingConsent: boolean
  createdAt: string
}

export interface AdminPlayerStatsResponse {
  totalPlayers: number
  dataUsageConsentCount: number
  marketingConsentCount: number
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
  marketingConsent?: boolean
}
