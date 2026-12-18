// Use the rendered centers and cumulative rotations so exported frames follow the CSS collage.
export async function exportBoard(board: HTMLElement) {
  await document.fonts.ready
  const elements = Array.from(board.querySelectorAll<HTMLElement>('img, .fm-result-photo, .fm-result-q1-vibe'))
  const photos = board.querySelectorAll('[data-result-photo]')
  if (photos.length !== 4 || board.querySelector('.fm-image-state')) throw new Error('pending')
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
      if (element.classList.contains('fm-result-board-overlay')) {
        const points = style.clipPath.match(/[-\d.]+%\s+[-\d.]+%/g)
        if (points?.length) {
          ctx.beginPath()
          points.forEach((point, index) => {
            const [x, y] = point.split(/\s+/).map(parseFloat)
            const px = (x / 100 - 0.5) * w
            const py = (y / 100 - 0.5) * h
            if (index === 0) ctx.moveTo(px, py)
            else ctx.lineTo(px, py)
          })
          ctx.closePath()
          ctx.clip('evenodd')
        }
      }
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
    ctx.strokeStyle = '#fff'
    ctx.lineWidth = parseFloat(style.getPropertyValue('-webkit-text-stroke-width')) || 3
    ctx.lineJoin = 'round'
    lines.forEach((text, index) => {
      const y = (index - (lines.length - 1) / 2) * lineHeight
      ctx.strokeText(text, 0, y)
      ctx.fillText(text, 0, y)
    })
    ctx.restore()
  }
  const quote = board.querySelector<HTMLElement>('.fm-result-quote')
  if (quote) {
    const rect = quote.getBoundingClientRect()
    const style = getComputedStyle(quote)
    let rotation = 0
    for (let node: HTMLElement | null = quote; node && node !== board; node = node.parentElement) {
      const transform = getComputedStyle(node).transform
      if (transform === 'none') continue
      const matrix = new DOMMatrix(transform)
      rotation += Math.atan2(matrix.b, matrix.a)
    }
    const fontSize = parseFloat(style.fontSize)
    const lines = (quote.textContent || '').split('\n')
    const lineHeight = fontSize * 1.2
    ctx.save()
    ctx.translate((rect.left + rect.width / 2 - box.left) / scale, (rect.top + rect.height / 2 - box.top) / scale)
    ctx.rotate(rotation)
    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.lineWidth = 2
    ctx.strokeStyle = '#fff'
    ctx.fillStyle = style.color
    lines.forEach((text, index) => {
      const y = (index - (lines.length - 1) / 2) * lineHeight
      ctx.strokeText(text, 0, y)
      ctx.fillText(text, 0, y)
    })
    ctx.restore()
  }
  const playerName = board.querySelector<HTMLElement>('.fm-result-player-name')
  if (playerName) {
    const rect = playerName.getBoundingClientRect()
    const style = getComputedStyle(playerName)
    let rotation = 0
    for (let node: HTMLElement | null = playerName; node && node !== board; node = node.parentElement) {
      const transform = getComputedStyle(node).transform
      if (transform === 'none') continue
      const matrix = new DOMMatrix(transform)
      rotation += Math.atan2(matrix.b, matrix.a)
    }
    ctx.save()
    ctx.translate((rect.left + rect.width / 2 - box.left) / scale, (rect.top + rect.height / 2 - box.top) / scale)
    ctx.rotate(rotation)
    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.lineWidth = 2
    ctx.strokeStyle = '#fff'
    ctx.fillStyle = style.color
    ctx.strokeText(playerName.textContent || '', 0, 0)
    ctx.fillText(playerName.textContent || '', 0, 0)
    ctx.restore()
  }
  return new Promise<File>((resolve, reject) => canvas.toBlob(blob => {
    if (blob) resolve(new File([blob], 'sanyo-vision-board-2027.png', { type: 'image/png' }))
    else reject(new Error('export'))
  }, 'image/png'))
}
