import { SearchableDataTable, type SearchableTableColumn } from '@/components/common/searchable-data-table'
import { useAdminAuthStore } from '@/stores/admin-auth.store'
import type { AdminPlayerRecord } from '@/types/admin-player.types'

import { PlayerFilter } from './player-filter'

interface PlayerTableProps {
  rows: AdminPlayerRecord[]
  search: string
  dataUsageConsent: boolean | null
  marketingConsent: boolean | null
  onSearchChange: (value: string) => void
  onClearFilters: () => void
  isLoading?: boolean
  hasMore?: boolean
  isLoadingMore?: boolean
  onLoadMore?: () => void
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
}

function consentLabel(value: boolean) {
  return value ? 'Đồng ý' : 'Không đồng ý'
}

export function PlayerTable({
  rows,
  search,
  dataUsageConsent,
  marketingConsent,
  onSearchChange,
  onClearFilters,
  isLoading = false,
  hasMore = false,
  isLoadingMore = false,
  onLoadMore,
}: PlayerTableProps) {
  const isAdmin = useAdminAuthStore(state => state.account?.role === 'admin')
  const columns: SearchableTableColumn<AdminPlayerRecord>[] = [
    { key: 'name', header: 'Tên', cell: (row) => <span className="cms-player-name" title={row.name}>{row.name}</span> },
    { key: 'phone', header: 'Số điện thoại', cell: (row) => row.phone ?? '—' },
    { key: 'gender', header: 'Giới tính', cell: (row) => row.gender === 'female' ? 'Nữ' : row.gender === 'other' ? 'Khác' : 'Nam' },
    { key: 'dataUsageConsent', header: 'Lưu trữ dữ liệu', cell: (row) => consentLabel(row.dataUsageConsent) },
    { key: 'marketingConsent', header: 'Nhận quảng cáo', cell: (row) => consentLabel(row.marketingConsent) },
    { key: 'createdAt', header: 'Ngày tạo', cell: (row) => formatDate(row.createdAt) },
  ]

  return (
    <SearchableDataTable
      rows={rows}
      columns={columns}
      getRowKey={(row) => row.id}
      getSearchText={(row) => row.name}
      title="Danh sách người chơi"
      searchMode="server"
      searchValue={search}
      onSearchChange={onSearchChange}
      searchPlaceholder={isAdmin ? 'Tìm theo tên hoặc SĐT đầy đủ' : 'Tìm theo tên người chơi'}
      emptyMessage="Không tìm thấy người chơi"
      isLoading={isLoading}
      infiniteScroll={onLoadMore ? { hasMore, isLoading: isLoadingMore, onLoadMore } : undefined}
      toolbarEnd={
        <PlayerFilter
          search={search}
          dataUsageConsent={dataUsageConsent}
          marketingConsent={marketingConsent}
          onClear={onClearFilters}
        />
      }
    />
  )
}
