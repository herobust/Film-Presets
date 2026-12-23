import type { ColorAdjustments, RGBPoint } from './types'

export const DEFAULT_ADJUSTMENTS: ColorAdjustments = {
  exposure: 0,
  temperature: 0,
  tint: 0,
  brightness: 0,
  contrast: 0,
  clarity: 0,
  fade: 0,
  vibrance: 0,
  saturation: 0,
  hueShift: 0,
  grain: 0,
  grainSize: 1.2,
  vignette: 0,
  halation: 0,
  splitToning: {
    shadowsHue: 210,
    shadowsSat: 0,
    highlightsHue: 40,
    highlightsSat: 0,
    balance: 0,
  },
}

const clamp = (v: number, min = 0, max = 255) => (v < min ? min : v > max ? max : v)

function buildLUT(points?: RGBPoint[]): Uint8Array {
  const lut = new Uint8Array(256)
  if (!points || points.length < 2) {
    for (let i = 0; i < 256; i++) lut[i] = i
    return lut
  }

  const sorted = [...points].sort((a, b) => a.x - b.x)
  for (let i = 0; i < 256; i++) {
    if (i <= sorted[0].x) {
      lut[i] = clamp(sorted[0].y)
      continue
    }
    if (i >= sorted[sorted.length - 1].x) {
      lut[i] = clamp(sorted[sorted.length - 1].y)
      continue
    }
    for (let j = 0; j < sorted.length - 1; j++) {
      const p0 = sorted[j]
      const p1 = sorted[j + 1]
      if (i >= p0.x && i <= p1.x) {
        const t = (i - p0.x) / (p1.x - p0.x || 1)
        lut[i] = clamp(p0.y + (p1.y - p0.y) * t)
        break
      }
    }
  }
  return lut
}

function hslToRgb(h: number, s: number): [number, number, number] {
  const c = s
  const hh = ((h % 360) + 360) % 360 / 60
  const x = c * (1 - Math.abs((hh % 2) - 1))
  let r = 0, g = 0, b = 0
  if (hh < 1) { r = c; g = x }
  else if (hh < 2) { r = x; g = c }
  else if (hh < 3) { g = c; b = x }
  else if (hh < 4) { g = x; b = c }
  else if (hh < 5) { r = x; b = c }
  else { r = c; b = x }
  return [r, g, b]
}

export async function loadImageFromFile(file: File): Promise<HTMLImageElement> {
  let blob: Blob = file
  const isRaf = file.name.toLowerCase().endsWith(".raf")

  if (isRaf) {
    const buffer = await file.arrayBuffer()
    const view = new DataView(buffer)
    const magic = new TextDecoder().decode(new Uint8Array(buffer, 0, 16))
    if (magic.startsWith("FUJIFILMCCD-RAW")) {
      const jpegOffset = view.getUint32(84, false)
      const jpegLength = view.getUint32(88, false)
      if (jpegOffset > 0 && jpegLength > 0 && jpegOffset + jpegLength <= buffer.byteLength) {
        blob = new Blob([buffer.slice(jpegOffset, jpegOffset + jpegLength)], { type: "image/jpeg" })
      } else {
        throw new Error("Не удалось найти встроенное превью JPEG в этом .RAF файле.")
      }
    }
  }

  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error("Не удалось загрузить изображение. Используйте JPEG, PNG, WebP или Fujifilm .RAF."))
    }
    img.src = url
  })
}

export function processImage(
  canvas: HTMLCanvasElement,
  source: HTMLImageElement | HTMLCanvasElement,
  adj: ColorAdjustments
): void {
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return

  const w = canvas.width
  const h = canvas.height
  ctx.clearRect(0, 0, w, h)
  ctx.drawImage(source, 0, 0, w, h)

  const imgData = ctx.getImageData(0, 0, w, h)
  const data = imgData.data

  const expMul = Math.pow(2, adj.exposure)
  const temp = adj.temperature * 0.6
  const tint = adj.tint * 0.5
  const bright = adj.brightness * 1.2
  const contrastFactor = (259 * (adj.contrast + 255)) / (255 * (259 - adj.contrast))
  const satFactor = 1 + adj.saturation / 100
  const vibFactor = adj.vibrance / 100
  const fadeVal = adj.fade * 0.45

  const lutRGB = buildLUT(adj.curveRGB)
  const lutR = buildLUT(adj.curveR)
  const lutG = buildLUT(adj.curveG)
  const lutB = buildLUT(adj.curveB)

  const [shR, shG, shB] = hslToRgb(adj.splitToning.shadowsHue, adj.splitToning.shadowsSat / 100)
  const [hiR, hiG, hiB] = hslToRgb(adj.splitToning.highlightsHue, adj.splitToning.highlightsSat / 100)
  const balanceShift = (adj.splitToning.balance / 100) * 0.35

  const clarityStrength = adj.clarity / 100

  for (let i = 0; i < data.length; i += 4) {
    let r = data[i] * expMul
    let g = data[i + 1] * expMul
    let b = data[i + 2] * expMul

    // White balance
    r += temp
    b -= temp
    g -= tint

    // Brightness & Contrast
    r = contrastFactor * (r + bright - 128) + 128
    g = contrastFactor * (g + bright - 128) + 128
    b = contrastFactor * (b + bright - 128) + 128

    // Curves
    r = lutR[lutRGB[clamp(Math.round(r))]]
    g = lutG[lutRGB[clamp(Math.round(g))]]
    b = lutB[lutRGB[clamp(Math.round(b))]]

    // Clarity (midtone local contrast approximation)
    if (clarityStrength !== 0) {
      const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255
      const midWeight = 1 - Math.abs(lum * 2 - 1)
      const delta = (lum - 0.5) * 48 * clarityStrength * midWeight
      r += delta
      g += delta
      b += delta
    }

    // Fade (lifted blacks)
    if (fadeVal > 0) {
      r = fadeVal + r * (1 - fadeVal / 255)
      g = fadeVal + g * (1 - fadeVal / 255)
      b = fadeVal + b * (1 - fadeVal / 255)
    }

    // Split toning with balance
    const lumNorm = clamp(0.299 * r + 0.587 * g + 0.114 * b, 0, 255) / 255
    const splitPoint = Math.min(0.85, Math.max(0.15, 0.5 - balanceShift))
    if (adj.splitToning.shadowsSat > 0 && lumNorm < splitPoint) {
      const wShadow = (1 - lumNorm / splitPoint) * 0.45
      r += shR * 255 * wShadow
      g += shG * 255 * wShadow
      b += shB * 255 * wShadow
    }
    if (adj.splitToning.highlightsSat > 0 && lumNorm > splitPoint) {
      const wHigh = ((lumNorm - splitPoint) / (1 - splitPoint)) * 0.45
      r += hiR * 255 * wHigh
      g += hiG * 255 * wHigh
      b += hiB * 255 * wHigh
    }

    // Vibrance & Saturation
    const avg = (r + g + b) / 3
    const maxC = Math.max(r, g, b)
    const amt = ((Math.abs(maxC - avg) * 2) / 255) * -vibFactor
    if (vibFactor !== 0) {
      r += (maxC - r) * amt
      g += (maxC - g) * amt
      b += (maxC - b) * amt
    }

    const gray = 0.299 * r + 0.587 * g + 0.114 * b
    r = gray + (r - gray) * satFactor
    g = gray + (g - gray) * satFactor
    b = gray + (b - gray) * satFactor

    data[i] = clamp(r)
    data[i + 1] = clamp(g)
    data[i + 2] = clamp(b)
  }

  ctx.putImageData(imgData, 0, 0)

  // Halation / Bloom
  if (adj.halation > 0) {
    ctx.save()
    ctx.globalCompositeOperation = 'screen'
    ctx.globalAlpha = Math.min(0.45, adj.halation / 140)
    ctx.filter = `blur(${Math.max(4, Math.round(adj.halation / 8))}px)`
    ctx.drawImage(canvas, 0, 0)
    ctx.restore()
  }

  // Vignette
  if (adj.vignette > 0) {
    const grad = ctx.createRadialGradient(
      w / 2, h / 2, Math.min(w, h) * 0.28,
      w / 2, h / 2, Math.max(w, h) * 0.72
    )
    grad.addColorStop(0, 'rgba(0,0,0,0)')
    grad.addColorStop(1, `rgba(0,0,0,${Math.min(0.85, adj.vignette / 115)})`)
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, w, h)
  }

  // Film Grain (properly centered around 128)
  if (adj.grain > 0) {
    const scale = Math.max(0.5, Math.min(3, adj.grainSize || 1.2))
    const gw = Math.max(1, Math.round(w / scale))
    const gh = Math.max(1, Math.round(h / scale))

    const gCanvas = document.createElement('canvas')
    gCanvas.width = gw
    gCanvas.height = gh
    const gCtx = gCanvas.getContext('2d')
    if (gCtx) {
      const gData = gCtx.createImageData(gw, gh)
      const gd = gData.data
      const strength = adj.grain * 0.85
      for (let i = 0; i < gd.length; i += 4) {
        const noise = (Math.random() - 0.5) * 2 * strength
        const val = clamp(128 + noise)
        gd[i] = val
        gd[i + 1] = val
        gd[i + 2] = val
        gd[i + 3] = 255
      }
      gCtx.putImageData(gData, 0, 0)

      ctx.save()
      ctx.globalCompositeOperation = 'overlay'
      ctx.globalAlpha = Math.min(0.65, adj.grain / 100)
      ctx.imageSmoothingEnabled = true
      ctx.drawImage(gCanvas, 0, 0, w, h)
      ctx.restore()
    }
  }
}

export function downloadCanvas(canvas: HTMLCanvasElement, filename = 'film-preset-export.jpg', quality = 0.92): void {
  const link = document.createElement('a')
  link.download = filename
  link.href = canvas.toDataURL('image/jpeg', quality)
  link.click()
}
