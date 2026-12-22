import { StatCard } from '@/components/common/stat-card'
import type { AdminPlayerStatsResponse } from '@/types/admin-player.types'

interface PlayerStatsProps {
  stats?: AdminPlayerStatsResponse
  dataUsageConsent: boolean | null
  onSelectDataUsageConsent: () => void
  isLoading?: boolean
}

export function PlayerStats({
  stats,
  dataUsageConsent,
  onSelectDataUsageConsent,
  isLoading = false,
}: PlayerStatsProps) {
  return (
    <div className="cms-player-stats">
      <StatCard label="Tổng số người chơi" value={stats?.totalPlayers ?? 0} loading={isLoading} />
      <StatCard
        label="Đồng ý lưu trữ dữ liệu"
        value={stats?.dataUsageConsentCount ?? 0}
        active={dataUsageConsent === true}
        onClick={onSelectDataUsageConsent}
        loading={isLoading}
      />
    </div>
  )
}
