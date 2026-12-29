// Keep the original silhouette and replace its inner edge with white.
export function drawOutlinedHead(canvas: HTMLCanvasElement, image: HTMLImageElement) {
  const { width, height } = canvas
  const ctx = canvas.getContext('2d')!
  const scale = Math.min(width / image.naturalWidth, height / image.naturalHeight)
  const w = image.naturalWidth * scale
  const h = image.naturalHeight * scale
  const mask = document.createElement('canvas')
  mask.width = width
  mask.height = height
  const alpha = mask.getContext('2d')!
  alpha.drawImage(image, (width - w) / 2, height - h, w, h)
  ctx.clearRect(0, 0, width, height)
  ctx.drawImage(mask, 0, 0)

  // Intersect shifted silhouettes to inset the photo along the entire contour.
  const radius = Math.max(1, Math.round(Math.min(w, h) * 0.025))
  ctx.save()
  ctx.globalCompositeOperation = 'destination-in'
  for (let i = 0; i < 16; i++) {
    const angle = i * Math.PI / 8
    ctx.drawImage(mask, Math.round(radius * Math.cos(angle)), Math.round(radius * Math.sin(angle)))
  }
  alpha.globalCompositeOperation = 'source-in'
  alpha.fillStyle = '#fff'
  alpha.fillRect(0, 0, width, height)
  ctx.globalCompositeOperation = 'destination-over'
  ctx.drawImage(mask, 0, 0)
  ctx.restore()
}
