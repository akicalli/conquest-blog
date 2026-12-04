// The walking character: a chibi body drawn in code with your anime head on top.
// Handles pathfinding on the grid, step animation, facing direction and the reduced-motion jump.
import { N, toScreen } from './iso.js'
import { STATIONS } from './scene.js'

const SVG_NS = 'http://www.w3.org/2000/svg'
const SPEED = 0.28 // screen pixels per millisecond
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

const key = (x, y) => `${x},${y}`
const blocked = new Set(STATIONS.map((s) => key(s.gx, s.gy)))

// The outer ring of tiles is decoration; stations are solid.
export const walkable = (x, y) => x >= 1 && y >= 1 && x <= N - 2 && y <= N - 2 && !blocked.has(key(x, y))

const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]

function canStep(x, y, dx, dy) {
  if (!walkable(x + dx, y + dy)) return false
  // No cutting corners between two solid tiles on a diagonal move.
  if (dx !== 0 && dy !== 0) return walkable(x + dx, y) && walkable(x, y + dy)
  return true
}

// Breadth-first search over the grid; returns the list of cells to walk through.
export function findPath(from, to) {
  const start = key(from.x, from.y)
  const goal = key(to.x, to.y)
  if (start === goal) return []
  const prev = new Map([[start, null]])
  const queue = [from]
  while (queue.length) {
    const c = queue.shift()
    if (key(c.x, c.y) === goal) break
    for (const [dx, dy] of DIRS) {
      if (!canStep(c.x, c.y, dx, dy)) continue
      const n = { x: c.x + dx, y: c.y + dy }
      const k = key(n.x, n.y)
      if (prev.has(k)) continue
      prev.set(k, c)
      queue.push(n)
    }
  }
  if (!prev.has(goal)) return []
  const path = []
  let c = to
  while (c && key(c.x, c.y) !== start) {
    path.unshift(c)
    c = prev.get(key(c.x, c.y))
  }
  return path
}

// The closest walkable tile to any point (used when a click lands on a solid or outer tile).
export function nearestWalkable(cell) {
  let best = null
  let bestD = Infinity
  for (let x = 1; x <= N - 2; x++) {
    for (let y = 1; y <= N - 2; y++) {
      if (!walkable(x, y)) continue
      const d = (x - cell.x) ** 2 + (y - cell.y) ** 2
      if (d < bestD) {
        bestD = d
        best = { x, y }
      }
    }
  }
  return best
}

const markup = `
  <g class="hunter-flip">
    <ellipse class="h-ring" cx="0" cy="0" rx="30" ry="13"/>
    <ellipse class="h-shadow" cx="0" cy="2" rx="19" ry="7.5"/>
    <g class="h-body">
      <g class="leg leg-l"><rect x="-10" y="-32" width="9" height="30" rx="4.5" fill="#1c1a3c"/><rect x="-11" y="-8" width="12" height="8" rx="4" fill="#6d4bd8"/></g>
      <g class="leg leg-r"><rect x="1" y="-32" width="9" height="30" rx="4.5" fill="#1c1a3c"/><rect x="0" y="-8" width="12" height="8" rx="4" fill="#6d4bd8"/></g>
      <g class="arm arm-l"><rect x="-23" y="-64" width="9" height="28" rx="4.5" fill="#2b2160"/><circle cx="-18.5" cy="-35" r="5" fill="#d3935f"/></g>
      <path d="M-15,-66 L15,-66 L17,-30 L-17,-30 Z" fill="#2b2160"/>
      <path d="M-15,-66 L0,-52 L15,-66" fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-linejoin="round"/>
      <rect x="-17" y="-40" width="34" height="5" fill="#8b5cf6"/>
      <g class="arm arm-r"><rect x="14" y="-64" width="9" height="28" rx="4.5" fill="#2b2160"/><circle cx="18.5" cy="-35" r="5" fill="#d3935f"/></g>
      <rect x="-5" y="-72" width="10" height="9" fill="#d3935f"/>
      <image class="h-head" href="/assets/hub/hunter-head.webp" x="-33" y="-130" width="66" height="61"/>
    </g>
    <g class="bubble"><rect x="-44" y="-168" width="88" height="24" rx="12"/><path d="M-6,-144 h12 l-6,9 z"/><text x="0" y="-151" text-anchor="middle">Move me!</text></g>
  </g>`

export function createHunter({ layer, start, onStep, onArrive }) {
  const el = document.createElementNS(SVG_NS, 'g')
  el.setAttribute('class', 'hunter')
  el.innerHTML = markup
  layer.append(el)
  const flip = el.querySelector('.hunter-flip')

  let cell = { ...start }
  let pos = { ...start }
  let step = null
  let path = []
  let dir = { dx: 0, dy: 0 }
  let face = 1
  let raf = 0

  const place = () => {
    const s = toScreen(pos.x + 0.5, pos.y + 0.5)
    el.setAttribute('transform', `translate(${s.x},${s.y})`)
  }
  place()

  const setFace = (from, to) => {
    const dx = to.x - from.x - (to.y - from.y) // screen-x direction of the step
    if (dx === 0) return
    face = dx > 0 ? 1 : -1
    flip.style.transform = face < 0 ? 'scaleX(-1)' : 'none'
  }

  function startStep(to) {
    setFace(cell, to)
    if (reduced()) {
      cell = { ...to }
      pos = { ...to }
      place()
      onStep?.(cell, true)
      return
    }
    const a = toScreen(cell.x, cell.y)
    const b = toScreen(to.x, to.y)
    const dist = Math.hypot(b.x - a.x, b.y - a.y)
    step = { from: { ...cell }, to, t0: performance.now(), dur: dist / SPEED }
    el.classList.add('walking')
    el.classList.add('moved')
  }

  function next() {
    if (step) return
    if (path.length) startStep(path.shift())
    else if ((dir.dx || dir.dy) && canStep(cell.x, cell.y, dir.dx, dir.dy)) startStep({ x: cell.x + dir.dx, y: cell.y + dir.dy })
  }

  function finish() {
    el.classList.remove('walking')
    onArrive?.(cell)
  }

  function frame(now) {
    raf = 0
    if (step) {
      const t = Math.min(1, (now - step.t0) / step.dur)
      pos = { x: step.from.x + (step.to.x - step.from.x) * t, y: step.from.y + (step.to.y - step.from.y) * t }
      place()
      onStep?.(pos, false)
      if (t >= 1) {
        cell = { ...step.to }
        pos = { ...cell }
        step = null
        place()
        onStep?.(cell, true)
      }
    }
    if (!step) next()
    if (step) raf = requestAnimationFrame(frame)
    else finish()
  }

  function kick() {
    if (raf) return
    if (reduced()) {
      while (path.length) startStep(path.shift())
      if (dir.dx || dir.dy) next()
      finish()
      return
    }
    raf = requestAnimationFrame(frame)
  }

  return {
    el,
    depth: () => pos.x + pos.y,
    cell: () => ({ ...cell }),
    pos: () => ({ ...pos }),
    walkTo(target) {
      const origin = step ? step.to : cell
      path = findPath(origin, target)
      if (path.length || step) kick()
      else finish()
    },
    setDir(dx, dy) {
      dir = { dx, dy }
      if (dx || dy) {
        path = []
        kick()
      }
    },
    hideBubble() {
      el.classList.add('moved')
    },
  }
}
