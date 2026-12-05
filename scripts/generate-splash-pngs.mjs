/**
 * Gera as imagens de inicialização (apple-touch-startup-image) do Invest CDB.
 *
 * Uso: node scripts/generate-splash-pngs.mjs
 *
 * As imagens são PNGs com um degradê verde-escuro idêntico ao da Splash Screen,
 * usados pelo iOS ao abrir o PWA instalado — assim não há flash branco durante
 * a inicialização. O script usa apenas módulos nativos do Node (zlib), sem
 * dependências externas.
 */
import { deflateSync } from 'node:zlib'
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const OUT_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'public')

// CSS pixels (largura x altura) e proporção de pixels de cada dispositivo.
const TARGETS = [
  { device: 'iPhone SE (375x667 @2)', px: [750, 1334] },
  { device: 'iPhone X/XS/11 Pro (375x812 @3)', px: [1125, 2436] },
  { device: 'iPhone 12/13/14 (390x844 @3)', px: [1170, 2532] },
  { device: 'iPhone 15/16 (393x852 @3)', px: [1179, 2556] },
  { device: 'iPhone 16 Pro (402x874 @3)', px: [1206, 2622] },
  { device: 'iPhone 12/13 Pro Max (428x926 @3)', px: [1284, 2778] },
  { device: 'iPhone 14/15 Pro Max (430x932 @3)', px: [1290, 2796] },
  { device: 'iPhone 16 Pro Max (440x956 @3)', px: [1320, 2868] },
  { device: 'iPad mini (768x1024 @2)', px: [1536, 2048] },
  { device: 'iPad 10.2 (810x1080 @2)', px: [1620, 2160] },
  { device: 'iPad Air 10.9 (820x1180 @2)', px: [1640, 2360] },
  { device: 'iPad Pro 11 (834x1194 @2)', px: [1668, 2388] },
  { device: 'iPad Pro 12.9 (1024x1366 @2)', px: [2048, 2732] },
]

// Paleta da identidade visual: base #05080f com brilhos verde-esmeralda.
const TOP = [7, 18, 14] // verde-escuro levemente aceso no topo
const BOTTOM = [4, 7, 11] // abismo
const GLOWS = [
  { x: 0.5, y: 0.4, r: 0.55, c: [62, 240, 176], i: 0.14, p: 2.6 }, // brilho esmeralda central
  { x: 0.5, y: 1.12, r: 0.8, c: [8, 74, 58], i: 0.5, p: 1.8 }, // profundidade verde na base
  { x: 1.02, y: -0.02, r: 0.55, c: [16, 58, 90], i: 0.34, p: 1.6 }, // toque azul no canto
]

const CRC_TABLE = (() => {
  const table = new Uint32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    table[n] = c >>> 0
  }
  return table
})()

function crc32(buf) {
  let c = 0xffffffff
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const typeBuf = Buffer.from(type, 'ascii')
  const crcBuf = Buffer.alloc(4)
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])))
  return Buffer.concat([len, typeBuf, data, crcBuf])
}

function renderPixels(width, height) {
  const px = Buffer.alloc(width * height * 3)
  const glowCount = GLOWS.length
  const glowRows = new Float64Array(glowCount)

  for (let y = 0; y < height; y++) {
    const t = y / (height - 1)
    const baseR = TOP[0] + (BOTTOM[0] - TOP[0]) * t
    const baseG = TOP[1] + (BOTTOM[1] - TOP[1]) * t
    const baseB = TOP[2] + (BOTTOM[2] - TOP[2]) * t

    for (let g = 0; g < glowCount; g++) glowRows[g] = y / height - GLOWS[g].y

    for (let x = 0; x < width; x++) {
      let r = baseR
      let gr = baseG
      let b = baseB
      for (let g = 0; g < glowCount; g++) {
        const glow = GLOWS[g]
        const dx = x / width - glow.x
        const d = Math.sqrt(dx * dx + glowRows[g] * glowRows[g]) / glow.r
        if (d < 1) {
          const w = Math.pow(1 - d, glow.p) * glow.i
          r += glow.c[0] * w
          gr += glow.c[1] * w
          b += glow.c[2] * w
        }
      }
      const i = (y * width + x) * 3
      px[i] = Math.min(255, Math.round(r))
      px[i + 1] = Math.min(255, Math.round(gr))
      px[i + 2] = Math.min(255, Math.round(b))
    }
  }
  return px
}

function encodePng(width, height, pixels) {
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width, 0)
  ihdr.writeUInt32BE(height, 4)
  ihdr[8] = 8 // profundidade de bits
  ihdr[9] = 2 // tipo de cor: RGB
  const stride = width * 3
  const raw = Buffer.alloc((stride + 1) * height)
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0 // filtro: nenhum
    pixels.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride)
  }
  const idat = deflateSync(raw, { level: 9 })
  return Buffer.concat([signature, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))])
}

mkdirSync(OUT_DIR, { recursive: true })
for (const { device, px } of TARGETS) {
  const [width, height] = px
  const pixels = renderPixels(width, height)
  const file = `splash-${width}x${height}.png`
  writeFileSync(join(OUT_DIR, file), encodePng(width, height, pixels))
  console.log(`✓ ${file} (${device})`)
}
console.log(`\n${TARGETS.length} imagens de inicialização geradas em public/.`)
