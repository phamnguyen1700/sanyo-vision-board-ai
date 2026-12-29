function trimTrailingSlash(value: string) {
  return value.replace(/\/+$/, '')
}

const rawApiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL
const rawHeadApiBaseUrl = process.env.NEXT_PUBLIC_HEAD_API_BASE_URL

export const env = {
  apiBaseUrl: trimTrailingSlash(rawApiBaseUrl || 'http://127.0.0.1:8000'),
  headApiBaseUrl: trimTrailingSlash(rawHeadApiBaseUrl || (process.env.NODE_ENV === 'development'
    ? 'http://127.0.0.1:8001'
    : rawApiBaseUrl || 'http://127.0.0.1:8001')),
  siteUrl: trimTrailingSlash(process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  shareBaseUrl: trimTrailingSlash(process.env.NEXT_PUBLIC_SHARE_BASE_URL || `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/share`),
  disableManifestApi: process.env.NEXT_PUBLIC_DISABLE_MANIFEST_API === 'true',
  manifestLoadingVideoUrl: process.env.NEXT_PUBLIC_MANIFEST_LOADING_VIDEO_URL || '',
  manifestLoadingMobileVideoUrl: process.env.NEXT_PUBLIC_MANIFEST_LOADING_VIDEO_MOBILE_URL || '',
  zaloOaUrl: process.env.NEXT_PUBLIC_ZALO_OA_URL || 'https://zalo.me/3279990221060310550',
} as const
