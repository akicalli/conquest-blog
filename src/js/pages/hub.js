// The home page: an isometric Sanctuary you can walk around. Every station is a link to a page.
import '../../styles/hub.css'
import { posts } from '../../data/posts.js'
import { RANKS, achievements, unlocked, getRank, getXp, isRead } from '../state.js'
import { esc } from '../utils.js'
import { maybeStartIntro, playIntro } from '../intro.js'
import { N, toScreen, fromScreen, P } from '../hub/iso.js'
import { STATIONS, sceneMarkup } from '../hub/scene.js'
import { createHunter, walkable, nearestWalkable } from '../hub/hunter.js'

const SVG_NS = 'http://www.w3.org/2000/svg'
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const touchFirst = () => window.matchMedia('(pointer: coarse)').matches

export default function hub(main) {
  const hint = touchFirst()
    ? 'Tap a station or the floor to walk there.'
    : 'Click the scene, then walk with the arrow keys or WASD. Click a station to go to it.'

  main.innerHTML = `
    <section class="hub">
      <header class="hub-head">
        <p class="eyebrow">[ SYSTEM ] The Sanctuary</p>
        <h1>Project: Conquest</h1>
        <p class="tagline">Forged Through Challenges. Destined for Greatness.</p>
      </header>

      <div class="hub-stage">
        <div class="hub-scroller" id="hub-scroller">
          <svg class="hub-svg" id="hub-svg" viewBox="16 8 928 640" tabindex="0" role="group"
               aria-label="The Sanctuary, an isometric room. Walk with the arrow keys or WASD, or use the list of places below.">
            ${sceneMarkup()}
          </svg>
        </div>
        <div class="hub-bar">
          <p class="hub-hint" id="hub-hint">${hint}</p>
          <div class="hub-prompt" id="hub-prompt" hidden></div>
        </div>
        <p class="sr-only" id="hub-live" role="status" aria-live="polite"></p>
      </div>

      <div id="hub-status"></div>

      <section class="section">
        <h2>Places</h2>
        <div class="grid">${STATIONS.map(
          (s) => `
          <article class="card">
            <h3><a href="${s.href}">${esc(s.name)}</a></h3>
            <p>${esc(s.blurb)}</p>
            <p class="card-meta">Leads to: ${esc(s.goes)}</p>
          </article>`
        ).join('')}</div>
        <p class="replay"><button class="link-btn" type="button" id="replay-intro">Replay intro</button></p>
      </section>
    </section>`

  const stage = main.querySelector('.hub-stage')
  const scroller = main.querySelector('#hub-scroller')
  const svg = main.querySelector('#hub-svg')
  const entLayer = svg.querySelector('#hub-ents')
  const fxFloor = svg.querySelector('#hub-fx-floor')
  const hit = svg.querySelector('#hub-hit')
  const hover = svg.querySelector('#hub-hover')
  const promptEl = main.querySelector('#hub-prompt')
  const hintEl = main.querySelector('#hub-hint')
  const live = main.querySelector('#hub-live')

  // ---- Depth sorting: the character is placed between the static pieces by their grid depth ----
  let statics = [...entLayer.children].map((el) => ({ el, depth: Number(el.dataset.depth) || 0 }))
  STATIONS.forEach((s) => {
    const el = entLayer.querySelector(`[data-id="${s.id}"]`)
    statics.find((e) => e.el === el).depth = s.gx + s.gy
  })

  const hunter = createHunter({
    layer: entLayer,
    start: { x: 6, y: 6 },
    onStep(p, done) {
      sortHunter()
      if (done) {
        puff(p)
        follow()
      }
    },
    onArrive(cell) {
      setNear(stationNear(cell))
    },
  })

  function sortHunter() {
    const d = hunter.depth()
    const ordered = statics.filter((e) => e.el.isConnected).sort((a, b) => a.depth - b.depth)
    const after = ordered.find((e) => e.depth > d)
    const want = after ? after.el : null
    if (hunter.el.nextSibling !== want) entLayer.insertBefore(hunter.el, want)
  }
  sortHunter()

  // ---- Shadow soldiers: one for every chapter you have cleared, standing along the front-right edge ----
  function renderSoldiers() {
    statics.filter((e) => e.soldier).forEach((e) => e.el.remove())
    statics = statics.filter((e) => !e.soldier)
    posts.forEach((p, j) => {
      const c = toScreen(N - 0.5, j + 0.5)
      const g = document.createElementNS(SVG_NS, 'g')
      g.setAttribute('transform', `translate(${c.x},${c.y})`)
      g.setAttribute('class', isRead(p.slug) ? 'soldier' : 'soldier-slot')
      g.innerHTML = isRead(p.slug)
        ? `<title>${esc(p.chapter)}: ${esc(p.title)}</title>
           <ellipse class="s-shadow" cx="0" cy="2" rx="13" ry="5"/>
           <g class="s-body" style="animation-delay:${(j % 4) * 0.35}s">
             <path d="M-9,0 L-8,-26 Q0,-32 8,-26 L9,0 Z"/><circle cx="0" cy="-35" r="7"/>
             <circle class="s-eye" cx="-2.6" cy="-36" r="1.4"/><circle class="s-eye" cx="2.6" cy="-36" r="1.4"/>
           </g>`
        : `<polygon points="${P(-0.35, -0.35)} ${P(0.35, -0.35)} ${P(0.35, 0.35)} ${P(-0.35, 0.35)}"/>`
      entLayer.append(g)
      statics.push({ el: g, depth: N - 1 + j, soldier: true })
    })
    sortHunter()
  }

  function renderStatus() {
    const { rank } = getRank()
    const cleared = posts.filter((p) => isRead(p.slug)).length
    svg.style.setProperty('--aura', (0.12 + RANKS.indexOf(rank) * 0.16).toFixed(2))
    main.querySelector('#hub-status').innerHTML = `
      <div class="stats" aria-label="Your progress">
        <div class="stat"><strong>${rank.name}</strong><span>${getXp()} XP</span></div>
        <div class="stat"><strong>${cleared} / ${posts.length}</strong><span>Chapters cleared</span></div>
        <div class="stat"><strong>${unlocked().length} / ${achievements.length}</strong><span>Achievements</span></div>
      </div>`
  }
  renderStatus()
  renderSoldiers()
  window.addEventListener('conquest:update', () => {
    renderStatus()
    renderSoldiers()
  })

  // ---- Name plates brighten for the station you point at, focus, or stand next to ----
  let nearId = null
  let pointId = null
  function showLabel(id) {
    nearId = id
    refreshLabels()
  }
  function refreshLabels() {
    svg.querySelectorAll('.label').forEach((l) => l.classList.toggle('on', l.dataset.for === nearId || l.dataset.for === pointId))
  }
  svg.querySelectorAll('.station').forEach((a) => {
    const on = () => {
      pointId = a.dataset.id
      refreshLabels()
    }
    const off = () => {
      pointId = null
      refreshLabels()
    }
    a.addEventListener('pointerenter', on)
    a.addEventListener('pointerleave', off)
    a.addEventListener('focus', on)
    a.addEventListener('blur', off)
  })

  // ---- Prompt shown when the character stands next to a station ----
  let near = null
  const stationNear = (cell) => {
    let best = null
    let bestD = Infinity
    for (const s of STATIONS) {
      const d = Math.max(Math.abs(s.gx - cell.x), Math.abs(s.gy - cell.y))
      if (d <= 1 && d < bestD) {
        best = s
        bestD = d
      }
    }
    return best
  }

  function setNear(s) {
    if (s === near) return
    near = s
    svg.querySelectorAll('.station').forEach((a) => a.classList.toggle('is-near', !!s && a.dataset.id === s.id))
    showLabel(s ? s.id : null)
    if (s) {
      promptEl.hidden = false
      hintEl.hidden = true
      promptEl.innerHTML = `<span class="hub-prompt-text">${esc(s.blurb)}</span>
        <a class="btn" data-enter href="${s.href}">Enter ${esc(s.name)}</a>
        <span class="hub-key" aria-hidden="true">or press Enter</span>`
      live.textContent = `Next to ${s.name}. Press Enter to open ${s.goes}.`
    } else {
      promptEl.hidden = true
      hintEl.hidden = false
      promptEl.innerHTML = ''
      live.textContent = ''
    }
  }

  // ---- Leaving the scene: a quick fade, then the page changes ----
  function enter(href) {
    if (reduced()) {
      location.href = href
      return
    }
    stage.classList.add('leaving')
    setTimeout(() => (location.href = href), 240)
  }

  stage.addEventListener('click', (e) => {
    const link = e.target.closest('a[data-enter]')
    if (!link || e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    enter(link.getAttribute('href'))
  })

  // ---- Pointer: hover tile, click to walk, click a station to walk to it ----
  function svgPoint(e) {
    const pt = svg.createSVGPoint()
    pt.x = e.clientX
    pt.y = e.clientY
    return pt.matrixTransform(svg.getScreenCTM().inverse())
  }

  const cellAt = (e) => {
    const p = svgPoint(e)
    const g = fromScreen(p.x, p.y)
    return { x: Math.floor(g.gx), y: Math.floor(g.gy) }
  }

  function ripple(c) {
    const s = toScreen(c.x + 0.5, c.y + 0.5)
    const r = document.createElementNS(SVG_NS, 'ellipse')
    r.setAttribute('class', 'ripple')
    r.setAttribute('cx', s.x)
    r.setAttribute('cy', s.y)
    r.setAttribute('rx', 12)
    r.setAttribute('ry', 6)
    fxFloor.append(r)
    r.addEventListener('animationend', () => r.remove())
    setTimeout(() => r.remove(), 900)
  }

  function puff(p) {
    if (reduced()) return
    const s = toScreen(p.x + 0.5, p.y + 0.5)
    const d = document.createElementNS(SVG_NS, 'circle')
    d.setAttribute('class', 'puff')
    d.setAttribute('cx', s.x)
    d.setAttribute('cy', s.y)
    d.setAttribute('r', 5)
    fxFloor.append(d)
    d.addEventListener('animationend', () => d.remove())
    setTimeout(() => d.remove(), 700)
  }

  hit.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return
    const c = cellAt(e)
    if (!walkable(c.x, c.y)) {
      hover.setAttribute('hidden', '')
      return
    }
    const a = toScreen(c.x, c.y)
    const b = toScreen(c.x + 1, c.y)
    const d = toScreen(c.x + 1, c.y + 1)
    const f = toScreen(c.x, c.y + 1)
    hover.setAttribute('points', `${a.x},${a.y} ${b.x},${b.y} ${d.x},${d.y} ${f.x},${f.y}`)
    hover.removeAttribute('hidden')
  })
  hit.addEventListener('pointerleave', () => hover.setAttribute('hidden', ''))

  hit.addEventListener('pointerdown', (e) => {
    let c = cellAt(e)
    c = { x: Math.max(1, Math.min(N - 2, c.x)), y: Math.max(1, Math.min(N - 2, c.y)) }
    if (!walkable(c.x, c.y)) c = nearestWalkable(c)
    ripple(c)
    setNear(null)
    hunter.walkTo(c)
    svg.focus({ preventScroll: true })
  })

  svg.querySelectorAll('.station').forEach((a) => {
    const s = STATIONS.find((x) => x.id === a.dataset.id)
    a.addEventListener('click', (e) => {
      if (e.detail === 0 || e.metaKey || e.ctrlKey || e.shiftKey) {
        // Keyboard activation (Tab, then Enter) goes straight to the page.
        if (e.detail === 0) {
          e.preventDefault()
          enter(s.href)
        }
        return
      }
      e.preventDefault()
      if (near === s) return enter(s.href) // already standing here: go in
      ripple(s.stand)
      setNear(null)
      hunter.walkTo(s.stand)
      svg.focus({ preventScroll: true })
    })
  })

  // ---- Keyboard: arrow keys or WASD, relative to the screen; Enter opens the nearby station ----
  const VEC = { ArrowUp: [-1, -1], w: [-1, -1], ArrowDown: [1, 1], s: [1, 1], ArrowLeft: [-1, 1], a: [-1, 1], ArrowRight: [1, -1], d: [1, -1] }
  const held = new Set()
  const heldKey = (k) => (k.length === 1 ? k.toLowerCase() : k)

  function applyDir() {
    let dx = 0
    let dy = 0
    held.forEach((k) => {
      dx += VEC[k][0]
      dy += VEC[k][1]
    })
    hunter.setDir(Math.sign(dx), Math.sign(dy))
  }

  stage.addEventListener('keydown', (e) => {
    const k = heldKey(e.key)
    if (VEC[k] && (e.target === svg || svg.contains(e.target))) {
      e.preventDefault()
      if (!held.has(k)) {
        held.add(k)
        setNear(null)
        applyDir()
      }
    } else if (e.key === 'Enter' && e.target === svg && near) {
      e.preventDefault()
      enter(near.href)
    }
  })
  stage.addEventListener('keyup', (e) => {
    const k = heldKey(e.key)
    if (held.delete(k)) applyDir()
  })
  svg.addEventListener('blur', () => {
    held.clear()
    hunter.setDir(0, 0)
  })

  // ---- Small screens: the scene scrolls sideways and follows the character ----
  function follow() {
    if (scroller.scrollWidth <= scroller.clientWidth + 2) return
    const p = hunter.pos()
    const s = toScreen(p.x + 0.5, p.y + 0.5)
    const scale = svg.getBoundingClientRect().width / 928
    const x = (s.x - 16) * scale
    const left = scroller.scrollLeft
    if (x < left + scroller.clientWidth * 0.3 || x > left + scroller.clientWidth * 0.7) {
      scroller.scrollTo({ left: x - scroller.clientWidth / 2, behavior: reduced() ? 'auto' : 'smooth' })
    }
  }
  requestAnimationFrame(() => {
    scroller.scrollLeft = (scroller.scrollWidth - scroller.clientWidth) / 2
  })

  // ---- Parallax: the dust in the light beam drifts a little with the pointer ----
  const dust = svg.querySelector('#hub-dust')
  if (!reduced()) {
    stage.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return
      const r = stage.getBoundingClientRect()
      const px = ((e.clientX - r.left) / r.width - 0.5) * 14
      const py = ((e.clientY - r.top) / r.height - 0.5) * 8
      dust.style.transform = `translate(${px.toFixed(1)}px, ${py.toFixed(1)}px)`
    })
  }

  main.querySelector('#replay-intro').addEventListener('click', playIntro)
  maybeStartIntro() // plays only on a visitor's first visit
}
