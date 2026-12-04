// Isometric geometry helpers shared by the scene and the walking character.
// One floor tile is TW wide and TH tall (a 2:1 diamond). Cell (gx, gy) maps to the screen as below.
export const N = 9 // the floor is N x N tiles
export const TW = 96
export const TH = 48
export const OX = 480 // screen position of the floor's top corner
export const OY = 190
export const WALL_H = 170

const r1 = (n) => Math.round(n * 10) / 10

export const toScreen = (gx, gy) => ({ x: OX + ((gx - gy) * TW) / 2, y: OY + ((gx + gy) * TH) / 2 })

export function fromScreen(x, y) {
  const a = (x - OX) / (TW / 2)
  const b = (y - OY) / (TH / 2)
  return { gx: (a + b) / 2, gy: (b - a) / 2 }
}

// A point given in cell units (relative to a cell centre) and a height z in pixels, as "x,y".
export const P = (gx, gy, z = 0) => `${r1(((gx - gy) * TW) / 2)},${r1(((gx + gy) * TH) / 2 - z)}`

export function shade(hex, k) {
  const n = parseInt(hex.slice(1), 16)
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(v * k))))
  return `rgb(${c.join(',')})`
}

// An isometric box: a top face and the two faces that point toward the viewer.
export function cuboid({ w = 1, d = 1, h = 40, x = 0, y = 0, z = 0, c = '#3a3a7a', cls = '' }) {
  const x0 = x - w / 2
  const x1 = x + w / 2
  const y0 = y - d / 2
  const y1 = y + d / 2
  const top = [P(x0, y0, z + h), P(x1, y0, z + h), P(x1, y1, z + h), P(x0, y1, z + h)].join(' ')
  const left = [P(x0, y1, z), P(x1, y1, z), P(x1, y1, z + h), P(x0, y1, z + h)].join(' ')
  const right = [P(x1, y1, z), P(x1, y0, z), P(x1, y0, z + h), P(x1, y1, z + h)].join(' ')
  return `<g class="cub ${cls}"><polygon points="${left}" fill="${c}"/><polygon points="${right}" fill="${shade(c, 0.66)}"/><polygon points="${top}" fill="${shade(c, 1.28)}"/></g>`
}

// A flat rectangle painted on the left-front face (plane y) or right-front face (plane x) of a box.
export const quadL = (x0, x1, y, z0, z1, cls = '') =>
  `<polygon class="${cls}" points="${P(x0, y, z0)} ${P(x1, y, z0)} ${P(x1, y, z1)} ${P(x0, y, z1)}"/>`
export const quadR = (x, y0, y1, z0, z1, cls = '') =>
  `<polygon class="${cls}" points="${P(x, y0, z0)} ${P(x, y1, z0)} ${P(x, y1, z1)} ${P(x, y0, z1)}"/>`
export const flat = (x0, y0, x1, y1, z = 0, cls = '') =>
  `<polygon class="${cls}" points="${P(x0, y0, z)} ${P(x1, y0, z)} ${P(x1, y1, z)} ${P(x0, y1, z)}"/>`
