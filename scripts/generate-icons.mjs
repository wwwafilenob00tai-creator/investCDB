/**
 * Gera os ícones PWA do Invest CDB (PNG) sem dependências externas.
 * Renderização por SDF com supersampling 3x3 e encoder PNG próprio (zlib + CRC32).
 *
 * Uso: node scripts/generate-icons.mjs
 */
import { deflateSync } from 'node:zlib'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const OUT_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'public')

/* ---------------------------------- PNG ---------------------------------- */

const CRC_TABLE = new Uint32Array(256)
for (let n = 0; n < 256; n++) {
  let c = n
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  CRC_TABLE[n] = c >>> 0
}

function crc32(buf) {
  let c = 0xffffffff
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const typeBuf = Buffer.from(type, 'ascii')
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])))
  return Buffer.concat([len, typeBuf, data, crc])
}

function encodePng(size, rgba) {
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8
  ihdr[9] = 6
  const stride = size * 4 + 1
  const raw = Buffer.alloc(stride * size)
  for (let y = 0; y < size; y++) rgba.copy(raw, y * stride + 1, y * size * 4, (y + 1) * size * 4)
  const idat = deflateSync(raw, { level: 9 })
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

/* ------------------------------- Geometria ------------------------------- */

function sdRoundRect(px, py, cx, cy, hw, hh, r) {
  const qx = Math.abs(px - cx) - hw + r
  const qy = Math.abs(py - cy) - hh + r
  return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r
}

function sdSegment(px, py, ax, ay, bx, by) {
  const abx = bx - ax
  const aby = by - ay
  const apx = px - ax
  const apy = py - ay
  const t = Math.max(0, Math.min(1, (apx * abx + apy * aby) / (abx * abx + aby * aby)))
  return Math.hypot(px - (ax + abx * t), py - (ay + aby * t))
}

const BARS = [
  { cx: 8, top: 17, color: [127, 147, 171] },
  { cx: 13.5, top: 13.5, color: [158, 238, 210] },
  { cx: 19, top: 10.5, color: [62, 240, 176] },
  { cx: 24.5, top: 7.5, color: [244, 255, 251] },
]
const BAR_BOTTOM = 23.5
const BAR_HALF_WIDTH = 1.6
const BAR_RADIUS = 1.5
const LINE = { ax: 7, ay: 19.5, bx: 27.5, by: 8, half: 0.85, color: [62, 240, 176] }
const DOT = { x: 27.5, y: 8, r: 1.95, color: [217, 255, 242], glowR: 3.4 }

function shade(u, v, size, symbolScale) {
  let r = 12
  let g = 25
  let b = 48

  const t = Math.min(1, Math.max(0, v))
  r += (5 - 12) * t
  g += (8 - 25) * t
  b += (15 - 48) * t

  let d = Math.hypot(u - 0.82, v - 0.06)
  let k = Math.max(0, 1 - d / 0.62)
  k *= k
  r += 62 * k * 0.16
  g += 240 * k * 0.16
  b += 176 * k * 0.16

  d = Math.hypot(u - 0.1, v - 0.08)
  k = Math.max(0, 1 - d / 0.75)
  k *= k
  r += 28 * k * 0.22
  g += 78 * k * 0.22
  b += 140 * k * 0.22

  const s = (symbolScale * size) / 32
  const gx = 16 + ((u - 0.5) * size) / s
  const gy = 16 + ((v - 0.5) * size) / s

  const blend = (out, src, alpha) => {
    out[0] += (src[0] - out[0]) * alpha
    out[1] += (src[1] - out[1]) * alpha
    out[2] += (src[2] - out[2]) * alpha
  }

  const px = [r, g, b]

  for (const bar of BARS) {
    const cy = (bar.top + BAR_BOTTOM) / 2
    const hh = (BAR_BOTTOM - bar.top) / 2
    const dist = sdRoundRect(gx, gy, bar.cx, cy, BAR_HALF_WIDTH, hh, BAR_RADIUS)
    const alpha = Math.min(1, Math.max(0, 0.5 - dist * s))
    if (alpha > 0) blend(px, bar.color, alpha)
  }

  const lineDist = sdSegment(gx, gy, LINE.ax, LINE.ay, LINE.bx, LINE.by)
  const lineAlpha = Math.min(1, Math.max(0, 0.5 - (lineDist - LINE.half) * s))
  if (lineAlpha > 0) blend(px, LINE.color, lineAlpha)

  const glowDist = Math.hypot(gx - DOT.x, gy - DOT.y)
  const glowAlpha = Math.max(0, 1 - glowDist / DOT.glowR) ** 2 * 0.45
  if (glowAlpha > 0) blend(px, [62, 240, 176], glowAlpha)

  const dotAlpha = Math.min(1, Math.max(0, 0.5 - (glowDist - DOT.r) * s))
  if (dotAlpha > 0) blend(px, DOT.color, dotAlpha)

  return px
}

function render(size, symbolScale) {
  const samples = 3
  const rgba = Buffer.alloc(size * size * 4)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let r = 0
      let g = 0
      let b = 0
      for (let sy = 0; sy < samples; sy++) {
        for (let sx = 0; sx < samples; sx++) {
          const u = (x + (sx + 0.5) / samples) / size
          const v = (y + (sy + 0.5) / samples) / size
          const c = shade(u, v, size, symbolScale)
          r += c[0]
          g += c[1]
          b += c[2]
        }
      }
      const n = samples * samples
      const i = (y * size + x) * 4
      rgba[i] = Math.round(r / n)
      rgba[i + 1] = Math.round(g / n)
      rgba[i + 2] = Math.round(b / n)
      rgba[i + 3] = 255
    }
  }
  return rgba
}

/* -------------------------------- Saída --------------------------------- */

mkdirSync(OUT_DIR, { recursive: true })

const targets = [
  { file: 'pwa-192.png', size: 192, symbolScale: 0.62 },
  { file: 'pwa-512.png', size: 512, symbolScale: 0.62 },
  { file: 'pwa-maskable-512.png', size: 512, symbolScale: 0.56 },
  { file: 'apple-touch-icon.png', size: 180, symbolScale: 0.74 },
]

for (const { file, size, symbolScale } of targets) {
  const started = performance.now()
  const png = encodePng(size, render(size, symbolScale))
  writeFileSync(join(OUT_DIR, file), png)
  console.log(`${file}  ${size}x${size}  ${png.length} bytes  (${Math.round(performance.now() - started)}ms)`)
}
