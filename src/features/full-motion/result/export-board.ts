// Use the rendered centers and cumulative rotations so exported frames follow the CSS collage.
type ExportBoardOptions = {
  padding?: number;
};

export async function exportBoard(
  board: HTMLElement,
  filename = "sanyo-vision-board-2027.png",
  options: ExportBoardOptions = {},
) {
  await document.fonts.ready;
  const allElements = Array.from(
    board.querySelectorAll<HTMLElement>(
      "img, .fm-result-photo, .fm-result-q1-vibe",
    ),
  );
  const background = allElements.find((element) =>
    element.classList.contains("fm-result-board-image"),
  );
  const layerZIndex = (element: HTMLElement) => {
    let highest = 0;
    for (
      let node: HTMLElement | null = element;
      node && node !== board;
      node = node.parentElement
    ) {
      const value = Number.parseInt(getComputedStyle(node).zIndex, 10);
      if (Number.isFinite(value)) highest = Math.max(highest, value);
    }
    return highest;
  };
  // Paint from the lowest stacking layer to the highest one. The board
  // template has transparent cutouts, so Q2-Q5 photos must be painted first
  // and the Vision Board template must be painted over them afterward.
  const elements = allElements.sort((left, right) => {
    const zIndexDifference = layerZIndex(left) - layerZIndex(right);
    if (zIndexDifference !== 0) return zIndexDifference;
    if (left === background) return 1;
    if (right === background) return -1;
    return 0;
  });
  const photos = board.querySelectorAll("[data-result-photo]");
  if (photos.length !== 4 || board.querySelector(".fm-image-state"))
    throw new Error("pending");
  const sources = new Map<HTMLElement, HTMLImageElement>();
  await Promise.all(
    elements.map(async (element) => {
      if (!(element instanceof HTMLImageElement)) return;
      const image = new Image();
      image.crossOrigin = "anonymous";
      image.src = element.currentSrc || element.src;
      await image.decode();
      sources.set(element, image);
    }),
  );

  const box = board.getBoundingClientRect();
  const scale = box.width / board.offsetWidth;
  const canvas = document.createElement("canvas");
  const pad = options.padding ?? 70;
  canvas.width = (board.offsetWidth + pad * 2) * 2;
  canvas.height = (board.offsetHeight + pad * 2) * 2;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(2, 2);
  ctx.fillStyle = "#fffdf7";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.translate(pad, pad);

  for (const element of elements) {
    const rect = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    const w = element.offsetWidth;
    const h = element.offsetHeight;
    let rotation = 0;
    for (
      let node: HTMLElement | null = element;
      node && node !== board;
      node = node.parentElement
    ) {
      const transform = getComputedStyle(node).transform;
      if (transform === "none") continue;
      const matrix = new DOMMatrix(transform);
      rotation += Math.atan2(matrix.b, matrix.a);
    }
    ctx.save();
    ctx.translate(
      (rect.left + rect.width / 2 - box.left) / scale,
      (rect.top + rect.height / 2 - box.top) / scale,
    );
    ctx.rotate(rotation);
    ctx.beginPath();
    ctx.roundRect(-w / 2, -h / 2, w, h, parseFloat(style.borderRadius) || 0);
    const image = sources.get(element);
    if (image) {
      ctx.clip();
      if (element.classList.contains("fm-result-board-overlay")) {
        const points = style.clipPath.match(/[-\d.]+%\s+[-\d.]+%/g);
        if (points?.length) {
          ctx.beginPath();
          points.forEach((point, index) => {
            const [x, y] = point.split(/\s+/).map(parseFloat);
            const px = (x / 100 - 0.5) * w;
            const py = (y / 100 - 0.5) * h;
            if (index === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          });
          ctx.closePath();
          ctx.clip("evenodd");
        }
      }
      const ratio = style.objectFit === "contain" ? Math.min : Math.max;
      const factor = ratio(w / image.naturalWidth, h / image.naturalHeight);
      const width =
        style.objectFit === "fill" ? w : image.naturalWidth * factor;
      const height =
        style.objectFit === "fill" ? h : image.naturalHeight * factor;
      ctx.drawImage(image, -width / 2, -height / 2, width, height);
    } else {
      ctx.shadowColor = "#33221744";
      ctx.shadowBlur = 15;
      ctx.shadowOffsetY = 6;
      ctx.fillStyle = "#fff";
      ctx.fill();
    }
    ctx.restore();
  }

  for (const banner of board.querySelectorAll<HTMLElement>(
    ".fm-result-answer-banner",
  )) {
    const rect = banner.getBoundingClientRect();
    let rotation = 0;
    let scaleX = 1;
    let scaleY = 1;
    for (
      let node: HTMLElement | null = banner;
      node && node !== board;
      node = node.parentElement
    ) {
      const transform = getComputedStyle(node).transform;
      if (transform === "none") continue;
      const matrix = new DOMMatrix(transform);
      rotation += Math.atan2(matrix.b, matrix.a);
      scaleX *= Math.hypot(matrix.a, matrix.b);
      scaleY *= Math.hypot(matrix.c, matrix.d);
    }
    const svg = banner.querySelector("svg");
    if (!svg) continue;
    const serialized = new XMLSerializer().serializeToString(svg);
    const svgUrl = URL.createObjectURL(
      new Blob([serialized], { type: "image/svg+xml" }),
    );
    const svgImage = new Image();
    svgImage.src = svgUrl;
    await svgImage.decode();
    const width = banner.offsetWidth * scaleX;
    const height = banner.offsetHeight * scaleY;
    ctx.save();
    ctx.translate(
      (rect.left + rect.width / 2 - box.left) / scale,
      (rect.top + rect.height / 2 - box.top) / scale,
    );
    ctx.rotate(rotation);
    ctx.drawImage(svgImage, -width / 2, -height / 2, width, height);
    ctx.restore();
    URL.revokeObjectURL(svgUrl);
  }
  for (const quote of board.querySelectorAll<HTMLElement>(".fm-result-quote")) {
    const rect = quote.getBoundingClientRect();
    let rotation = 0;
    let scaleX = 1;
    let scaleY = 1;
    for (
      let node: HTMLElement | null = quote;
      node && node !== board;
      node = node.parentElement
    ) {
      const transform = getComputedStyle(node).transform;
      if (transform === "none") continue;
      const matrix = new DOMMatrix(transform);
      rotation += Math.atan2(matrix.b, matrix.a);
      scaleX *= Math.hypot(matrix.a, matrix.b);
      scaleY *= Math.hypot(matrix.c, matrix.d);
    }
    const svg = quote.querySelector("svg");
    if (!svg) continue;
    const bounds = svg.getBBox();
    const viewBox = svg.viewBox.baseVal;
    const padding = 8;

    const expandedWidth = Math.max(
      viewBox.width,
      bounds.x + bounds.width + padding,
    );

    const clonedSvg = svg.cloneNode(true) as SVGSVGElement;

    clonedSvg.setAttribute(
      "viewBox",
      `${viewBox.x} ${viewBox.y} ${expandedWidth} ${viewBox.height}`,
    );

    clonedSvg.setAttribute("width", String(expandedWidth));
    clonedSvg.setAttribute("height", String(viewBox.height));

    const serialized = new XMLSerializer().serializeToString(clonedSvg);
    const svgUrl = URL.createObjectURL(
      new Blob([serialized], { type: "image/svg+xml" }),
    );
    const svgImage = new Image();
    svgImage.src = svgUrl;
    await svgImage.decode();
    const width = quote.offsetWidth * scaleX;
    const height = quote.offsetHeight * scaleY;
    ctx.save();
    ctx.translate(
      (rect.left + rect.width / 2 - box.left) / scale,
      (rect.top + rect.height / 2 - box.top) / scale,
    );
    ctx.rotate(rotation);
    const expandedRenderWidth = width * (expandedWidth / viewBox.width);

    ctx.drawImage(
      svgImage,
      -width / 2,
      -height / 2,
      expandedRenderWidth,
      height,
    );
    ctx.restore();
    URL.revokeObjectURL(svgUrl);
  }
  const playerName = board.querySelector<HTMLElement>(".fm-result-player-name");
  if (playerName) {
    const rect = playerName.getBoundingClientRect();
    const style = getComputedStyle(playerName);
    let rotation = 0;
    for (
      let node: HTMLElement | null = playerName;
      node && node !== board;
      node = node.parentElement
    ) {
      const transform = getComputedStyle(node).transform;
      if (transform === "none") continue;
      const matrix = new DOMMatrix(transform);
      rotation += Math.atan2(matrix.b, matrix.a);
    }
    ctx.save();
    ctx.translate(
      (rect.left + rect.width / 2 - box.left) / scale,
      (rect.top + rect.height / 2 - box.top) / scale,
    );
    ctx.rotate(rotation);
    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = style.color;
    ctx.fillText(playerName.textContent || "", 0, 0);
    ctx.restore();
  }
  return new Promise<File>((resolve, reject) =>
    canvas.toBlob((blob) => {
      if (blob) resolve(new File([blob], filename, { type: "image/png" }));
      else reject(new Error("export"));
    }, "image/png"),
  );
}
