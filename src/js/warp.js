// Portal and screen-flash effects used when you enter a station, plus the soft bloom on arrival.
import '../styles/warp.css'

const SVG_NS = 'http://www.w3.org/2000/svg'
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// A glowing portal opens on the floor, with a column of light rising from it.
export function openPortal({ floor, top, at }) {
  const ring = document.createElementNS(SVG_NS, 'g')
  ring.setAttribute('class', 'pf')
  ring.setAttribute('transform', `translate(${at.x},${at.y})`)
  ring.innerHTML = `
    <ellipse class="pf-glow" rx="54" ry="26"/>
    <ellipse class="pf-ring r1" rx="40" ry="19"/>
    <ellipse class="pf-ring r2" rx="28" ry="13"/>
    <ellipse class="pf-core" rx="18" ry="8.5"/>`
  floor.append(ring)

  const beam = document.createElementNS(SVG_NS, 'g')
  beam.setAttribute('class', 'pf-beam')
  beam.setAttribute('transform', `translate(${at.x},${at.y})`)
  const sparks = [-18, -8, 4, 14, 22]
    .map((x, i) => `<circle class="pf-spark" cx="${x}" cy="-6" r="${1.6 + (i % 2)}" style="animation-delay:${i * 0.18}s"/>`)
    .join('')
  beam.innerHTML = `
    <defs>
      <linearGradient id="g-pbeam" x1="0" y1="1" x2="0" y2="0">
        <stop offset="0" stop-color="#bff4ff" stop-opacity="0.9"/>
        <stop offset="1" stop-color="#2d8cff" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <rect class="pf-col" x="-26" y="-200" width="52" height="200" fill="url(#g-pbeam)"/>${sparks}`
  top.append(beam)

  return {
    flare() {
      ring.classList.add('flare')
      beam.classList.add('flare')
    },
    remove() {
      ring.remove()
      beam.remove()
    },
  }
}

// One soft cyan-white bloom over the whole screen (a single flash, not a strobe).
export function flashScreen() {
  const d = document.createElement('div')
  d.className = 'warp-flash'
  document.body.append(d)
}

// On the next page, the same bloom fades away, so the move through the portal feels continuous.
export function playArrival() {
  try {
    if (sessionStorage.getItem('conquest-warp') !== '1') return
    sessionStorage.removeItem('conquest-warp')
  } catch {
    return
  }
  if (reduced()) return
  const d = document.createElement('div')
  d.className = 'warp-flash arrive'
  document.body.append(d)
  d.addEventListener('animationend', () => d.remove())
  setTimeout(() => d.remove(), 1200)
}
