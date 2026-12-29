interface PlayerFilterProps {
  search: string
  dataUsageConsent: boolean | null
  marketingConsent: boolean | null
  onClear: () => void
}

export function PlayerFilter({ search, dataUsageConsent, marketingConsent, onClear }: PlayerFilterProps) {
  if (!search && dataUsageConsent === null && marketingConsent === null) return null

  return (
    <div className="cms-player-filter">
      {search ? <span className="cms-player-filter__badge">Tìm: {search}</span> : null}
      {dataUsageConsent === true ? <span className="cms-player-filter__badge">Đồng ý lưu trữ dữ liệu</span> : null}
      {marketingConsent === true ? <span className="cms-player-filter__badge">Đồng ý nhận quảng cáo</span> : null}
      <button type="button" className="cms-player-filter__clear" onClick={onClear}>Xóa bộ lọc</button>
    </div>
  )
}
