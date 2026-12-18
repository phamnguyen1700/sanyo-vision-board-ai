type PlayerNameProps = {
  name: string
}

export function PlayerName({ name }: PlayerNameProps) {
  const normalizedName = name.trim()
  if (!normalizedName) return null

  return (
    <div className="fm-result-player-name" data-result-player-name="true">
      <img src="/result/name/VISION_BOARD_Template1A.png" alt="" aria-hidden="true" />
      <span>{normalizedName}</span>
    </div>
  )
}
