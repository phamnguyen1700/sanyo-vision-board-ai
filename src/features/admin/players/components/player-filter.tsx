interface PlayerFilterProps {
  search: string
  dataUsageConsent: boolean | null
  onClear: () => void
}

export function PlayerFilter({ search, dataUsageConsent, onClear }: PlayerFilterProps) {
  if (!search && dataUsageConsent === null) return null

  return (
    <div className="cms-player-filter">
      {search ? <span className="cms-player-filter__badge">Tìm: {search}</span> : null}
      {dataUsageConsent === true ? <span className="cms-player-filter__badge">Đồng ý lưu trữ dữ liệu</span> : null}
      <button type="button" className="cms-player-filter__clear" onClick={onClear}>Xóa bộ lọc</button>
    </div>
  )
}
