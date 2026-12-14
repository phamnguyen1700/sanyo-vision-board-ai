// Use the rendered centers and cumulative rotations so exported frames follow the CSS collage.
export async function exportBoard(board: HTMLElement) {
  const elements = Array.from(board.querySelectorAll<HTMLElement>('img, .fm-result-photo, .fm-result-q1-vibe'))
  const photos = board.querySelectorAll('[data-result-photo]')
  if (photos.length !== 5 || board.querySelector('.fm-image-state')) throw new Error('pending')
  const sources = new Map<HTMLElement, HTMLImageElement>()
  await Promise.all(elements.map(async element => {
    if (!(element instanceof HTMLImageElement)) return
    const image = new Image()
    image.crossOrigin = 'anonymous'
    image.src = element.currentSrc || element.src
    await image.decode()
    sources.set(element, image)
  }))

  const box = board.getBoundingClientRect()
  const scale = box.width / board.offsetWidth
  const canvas = document.createElement('canvas')
  const pad = 70
  canvas.width = (board.offsetWidth + pad * 2) * 2
  canvas.height = (board.offsetHeight + pad * 2) * 2
  const ctx = canvas.getContext('2d')!
  ctx.scale(2, 2)
  ctx.fillStyle = '#fffdf7'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.translate(pad, pad)

  for (const element of elements) {
    const rect = element.getBoundingClientRect()
    const style = getComputedStyle(element)
    const w = element.offsetWidth
    const h = element.offsetHeight
    let rotation = 0
    for (let node: HTMLElement | null = element; node && node !== board; node = node.parentElement) {
      const transform = getComputedStyle(node).transform
      if (transform === 'none') continue
      const matrix = new DOMMatrix(transform)
      rotation += Math.atan2(matrix.b, matrix.a)
    }
    ctx.save()
    ctx.translate((rect.left + rect.width / 2 - box.left) / scale, (rect.top + rect.height / 2 - box.top) / scale)
    ctx.rotate(rotation)
    ctx.beginPath()
    ctx.roundRect(-w / 2, -h / 2, w, h, parseFloat(style.borderRadius) || 0)
    const image = sources.get(element)
    if (image) {
      ctx.clip()
      const ratio = style.objectFit === 'contain' ? Math.min : Math.max
      const factor = ratio(w / image.naturalWidth, h / image.naturalHeight)
      const width = style.objectFit === 'fill' ? w : image.naturalWidth * factor
      const height = style.objectFit === 'fill' ? h : image.naturalHeight * factor
      ctx.drawImage(image, -width / 2, -height / 2, width, height)
    } else {
      ctx.shadowColor = '#33221744'
      ctx.shadowBlur = 15
      ctx.shadowOffsetY = 6
      ctx.fillStyle = '#fff'
      ctx.fill()
    }
    ctx.restore()
  }

  for (const banner of board.querySelectorAll<HTMLElement>('.fm-result-answer-banner')) {
    const rect = banner.getBoundingClientRect()
    const style = getComputedStyle(banner)
    const width = banner.offsetWidth
    const height = banner.offsetHeight
    let rotation = 0
    for (let node: HTMLElement | null = banner; node && node !== board; node = node.parentElement) {
      const transform = getComputedStyle(node).transform
      if (transform === 'none') continue
      const matrix = new DOMMatrix(transform)
      rotation += Math.atan2(matrix.b, matrix.a)
    }
    ctx.save()
    ctx.translate((rect.left + rect.width / 2 - box.left) / scale, (rect.top + rect.height / 2 - box.top) / scale)
    ctx.rotate(rotation)
    ctx.shadowColor = style.boxShadow.includes('none') ? 'transparent' : '#33221744'
    ctx.shadowBlur = 8
    ctx.shadowOffsetY = 3
    ctx.fillStyle = style.backgroundColor
    ctx.strokeStyle = style.borderColor
    ctx.lineWidth = Math.max(1, parseFloat(style.borderTopWidth) || 1)
    ctx.beginPath()
    ctx.roundRect(-width / 2, -height / 2, width, height, parseFloat(style.borderRadius) || 2)
    ctx.fill()
    ctx.stroke()
    ctx.shadowColor = 'transparent'
    ctx.fillStyle = style.color
    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const words = (banner.textContent || '').trim().split(/\s+/)
    const lines: string[] = []
    let line = ''
    const maxWidth = width - (parseFloat(style.paddingLeft) || 8) - (parseFloat(style.paddingRight) || 8)
    for (const word of words) {
      const candidate = line ? `${line} ${word}` : word
      if (line && ctx.measureText(candidate).width > maxWidth) {
        lines.push(line)
        line = word
      } else line = candidate
    }
    if (line) lines.push(line)
    const lineHeight = parseFloat(style.lineHeight) || parseFloat(style.fontSize) * 1.2
    lines.forEach((text, index) => ctx.fillText(text, 0, (index - (lines.length - 1) / 2) * lineHeight, maxWidth))
    ctx.restore()
  }
  return new Promise<File>((resolve, reject) => canvas.toBlob(blob => {
    if (blob) resolve(new File([blob], 'sanyo-vision-board-2027.png', { type: 'image/png' }))
    else reject(new Error('export'))
  }, 'image/png'))
}
