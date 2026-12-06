// The walking character: a "Shadow Hunter" chibi drawn entirely in code (hair, glowing eyes, coat, shadow wisps).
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
    <ellipse class="h-ring" cx="0" cy="0" rx="31" ry="13"/>
    <ellipse class="h-ring2" cx="0" cy="0" rx="21" ry="8.5"/>
    <ellipse class="h-shadow" cx="0" cy="2" rx="19" ry="7.5"/>
    <g class="wisps">
      <path class="wisp w1" d="M-16,-4 C-27,-22 -12,-34 -19,-54 C-8,-40 -6,-22 -10,-4 Z"/>
      <path class="wisp w2" d="M16,-4 C27,-22 12,-34 19,-54 C8,-40 6,-22 10,-4 Z"/>
      <path class="wisp w3" d="M0,-6 C-7,-24 7,-36 0,-60 C11,-40 8,-24 4,-6 Z"/>
    </g>
    <g class="h-body">
      <g class="leg leg-l"><rect x="-10" y="-34" width="9" height="32" rx="4.5" fill="#0a1330"/><rect x="-11" y="-9" width="12" height="9" rx="4" fill="#050b1f" stroke="#2d8cff" stroke-width="1.2"/></g>
      <g class="leg leg-r"><rect x="1" y="-34" width="9" height="32" rx="4.5" fill="#0a1330"/><rect x="0" y="-9" width="12" height="9" rx="4" fill="#050b1f" stroke="#2d8cff" stroke-width="1.2"/></g>
      <g class="arm arm-l"><rect x="-25" y="-68" width="10" height="30" rx="5" fill="#0d1a3d" stroke="#1f5fc0" stroke-width="1"/><circle cx="-20" cy="-37" r="5" fill="#060c20"/></g>
      <path d="M-18,-72 L18,-72 L22,-26 L9,-22 L0,-29 L-9,-22 L-22,-26 Z" fill="#0d1a3d" stroke="#2d8cff" stroke-width="1.6" stroke-linejoin="round"/>
      <path class="emblem" d="M0,-60 l5.5,3.2 v6.4 l-5.5,3.2 l-5.5,-3.2 v-6.4 z" fill="none" stroke="#5ee7ff" stroke-width="1.6"/>
      <rect x="-19" y="-42" width="38" height="4" fill="#1f5fc0"/>
      <path d="M-18,-72 L-10,-80 L0,-70 L10,-80 L18,-72 L12,-63 L0,-57 L-12,-63 Z" fill="#081230" stroke="#5ee7ff" stroke-width="1.4" stroke-linejoin="round"/>
      <g class="arm arm-r"><rect x="15" y="-68" width="10" height="30" rx="5" fill="#0d1a3d" stroke="#1f5fc0" stroke-width="1"/><circle cx="20" cy="-37" r="5" fill="#060c20"/></g>
      <rect x="-5" y="-82" width="10" height="9" fill="#c98e63"/>
      <circle cx="0" cy="-100" r="24" fill="#d9a074"/>
      <path d="M-24,-98 A24,24 0 0 0 24,-98 Q0,-84 -24,-98 Z" fill="rgba(60,20,10,0.16)"/>
      <path class="hair" d="M-26,-98 C-28,-116 -18,-126 -8,-124 L-12,-138 L-2,-128 L2,-142 L6,-128 L16,-136 L13,-122 C24,-120 30,-110 26,-98 L21,-97 L16,-108 L9,-97 L2,-108 L-5,-97 L-12,-108 L-19,-97 Z" fill="#04071a" stroke="#2d8cff" stroke-width="1.2" stroke-linejoin="round"/>
      <path d="M-14,-102.5 L-4,-99 M14,-102.5 L4,-99" stroke="#04071a" stroke-width="2.6" stroke-linecap="round"/>
      <ellipse class="eye" cx="-8.5" cy="-93" rx="3.6" ry="4.8"/><ellipse class="eye" cx="8.5" cy="-93" rx="3.6" ry="4.8"/>
    </g>
    <g class="bubble"><rect x="-44" y="-182" width="88" height="24" rx="3"/><path d="M-6,-158 h12 l-6,9 z"/><text x="0" y="-165" text-anchor="middle">Move me!</text></g>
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
  let arrivals = [] // promises waiting for the character to stop

  const place = (scale = 1, lift = 0) => {
    const s = toScreen(pos.x + 0.5, pos.y + 0.5)
    el.setAttribute('transform', `translate(${s.x},${s.y + lift}) scale(${scale})`)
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
    arrivals.splice(0).forEach((resolve) => resolve())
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
    // Walks to a tile; the returned promise resolves when the character has arrived.
    walkTo(target) {
      return new Promise((resolve) => {
        arrivals.push(resolve)
        const origin = step ? step.to : cell
        path = findPath(origin, target)
        if (path.length || step) kick()
        else finish()
      })
    },
    // Steps into a portal: slides to the portal tile while shrinking and sinking into the light.
    enterPortal(to, ms = 650) {
      return new Promise((resolve) => {
        step = null
        path = []
        setFace(cell, to)
        el.classList.add('walking', 'moved')
        const from = { ...pos }
        const t0 = performance.now()
        const tick = (now) => {
          const t = Math.min(1, (now - t0) / ms)
          pos = { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t }
          place(Math.max(0.02, 1 - t * t), 22 * t)
          el.style.opacity = String(Math.max(0, 1 - t * 1.15))
          onStep?.(pos, false)
          if (t < 1) requestAnimationFrame(tick)
          else {
            el.classList.remove('walking')
            resolve()
          }
        }
        requestAnimationFrame(tick)
      })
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
