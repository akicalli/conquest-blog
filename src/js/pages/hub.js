// The home page: an isometric Sanctuary you can walk around. Every station is a link to a page.
// Click a station or walk up to it and a holographic window explains it and offers an Enter button.
import '../../styles/hub.css'
import '../../styles/guide.css'
import { posts } from '../../data/posts.js'
import { RANKS, achievements, unlocked, getRank, getXp, isRead } from '../state.js'
import { esc } from '../utils.js'
import { maybeStartIntro, playIntro } from '../intro.js'
import { openPortal, flashScreen } from '../warp.js'
import { openStatus, isStatusOpen } from '../hub/status.js'
import { N, toScreen, fromScreen, P } from '../hub/iso.js'
import { STATIONS, sceneMarkup } from '../hub/scene.js'
import { createHunter, walkable, nearestWalkable, findPath } from '../hub/hunter.js'
import { openStationModal, isModalOpen } from '../hub/modal.js'
import { isVisited, markVisited, nextMissionId, progress, isGuideHidden, setGuideHidden, resetGuide, takeFresh } from '../guide.js'

const SVG_NS = 'http://www.w3.org/2000/svg'
const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const touchFirst = () => window.matchMedia('(pointer: coarse)').matches

export default function hub(main) {
  const hint = touchFirst()
    ? 'Tap a station for details, or tap the floor to walk.'
    : 'Click the scene, then walk with the arrow keys or WASD. Click a station for details.'

  main.innerHTML = `
    <section class="hub">
      <header class="hub-head">
        <p class="eyebrow">[ SYSTEM ] The Sanctuary</p>
        <h1>Project: Conquest</h1>
        <p class="tagline">Forged Through Challenges. Destined for Greatness.</p>
      </header>

      <div class="hub-stage">
        <div class="guide-strip" id="guide-strip"></div>
        <div class="hub-scroller" id="hub-scroller">
          <svg class="hub-svg" id="hub-svg" viewBox="16 8 928 640" tabindex="0" role="group"
               aria-label="The Sanctuary, an isometric room. Walk with the arrow keys or WASD, or use the list of places below.">
            ${sceneMarkup()}
          </svg>
        </div>
        <div class="hub-tip" id="hub-tip" hidden></div>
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
  const trail = svg.querySelector('#hub-trail')
  const guideLayer = svg.querySelector('#hub-guide')
  const fxTop = svg.querySelector('#hub-fx-top')
  const hit = svg.querySelector('#hub-hit')
  const hover = svg.querySelector('#hub-hover')
  const promptEl = main.querySelector('#hub-prompt')
  const hintEl = main.querySelector('#hub-hint')
  const live = main.querySelector('#hub-live')
  const strip = main.querySelector('#guide-strip')
  const tip = main.querySelector('#hub-tip')
  const stationEl = (id) => svg.querySelector(`.station[data-id="${id}"]`)

  let entering = false // true while the character walks into a portal

  // ---- Depth sorting: the character is placed between the static pieces by their grid depth ----
  let statics = [...entLayer.children].map((el) => ({ el, depth: 0 }))
  STATIONS.forEach((s) => {
    statics.find((e) => e.el === stationEl(s.id)).depth = s.gx + s.gy
  })

  const hunter = createHunter({
    layer: entLayer,
    start: { x: 6, y: 6 },
    onStep(p, done) {
      sortHunter()
      if (done) {
        puff(p)
        follow()
        drawTrail()
      }
    },
    onArrive(cell) {
      if (entering) return
      const s = stationNear(cell)
      const changed = s !== near
      setNear(s)
      // Walking up to a station opens its info window (once, until you walk away and come back).
      if (s && changed && s.id !== dismissedId) openInfo(s)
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

  // ---- Mission guide: a strip with the current mission, a guide arrow over the target and a glowing path to it ----
  function tilePoints(c) {
    const a = toScreen(c.x, c.y)
    const b = toScreen(c.x + 1, c.y)
    const d = toScreen(c.x + 1, c.y + 1)
    const f = toScreen(c.x, c.y + 1)
    return `${a.x},${a.y} ${b.x},${b.y} ${d.x},${d.y} ${f.x},${f.y}`
  }

  const targetStation = () => STATIONS.find((s) => s.id === nextMissionId()) || null

  function drawTrail() {
    const t = targetStation()
    if (isGuideHidden() || !t) {
      trail.innerHTML = ''
      return
    }
    const path = findPath(hunter.cell(), t.stand)
    trail.innerHTML = path
      .map((c, i) => `<polygon class="trail${i === path.length - 1 ? ' end' : ''}" style="animation-delay:${i * 0.09}s" points="${tilePoints(c)}"/>`)
      .join('')
  }

  function renderGuide() {
    const t = targetStation()
    const hidden = isGuideHidden()
    const { done, total } = progress()

    if (hidden) {
      strip.innerHTML = '<button class="link-btn" type="button" data-g="show">Show mission guide</button>'
    } else if (!t) {
      strip.innerHTML = `<span class="guide-tag">[ ALL MISSIONS COMPLETE ]</span>
        <span class="guide-text">The Sanctuary is yours, Hunter.</span>
        <button class="link-btn" type="button" data-g="reset">Restart guide</button>`
    } else {
      strip.innerHTML = `<span class="guide-tag">[ MISSION ${done + 1} / ${total} ]</span>
        <span class="guide-text"><strong>${esc(t.mission.title)}</strong> \u2014 ${esc(t.mission.goal)}</span>
        <button class="link-btn" type="button" data-g="brief">Mission briefing</button>
        <button class="link-btn" type="button" data-g="hide">Hide guide</button>`
    }
    strip.classList.toggle('is-hidden', hidden)

    // the arrow floating over the target station
    if (hidden || !t) {
      guideLayer.innerHTML = ''
    } else {
      const c = toScreen(t.gx + 0.5, t.gy + 0.5)
      guideLayer.innerHTML = `<g transform="translate(${c.x},${c.y + t.top})">
        <g class="guide-arrow"><path d="M-16,-26 L0,-6 L16,-26 L0,-18 Z"/><path class="a2" d="M-16,-42 L0,-22 L16,-42 L0,-34 Z"/></g></g>`
    }
    STATIONS.forEach((s) => {
      stationEl(s.id).classList.toggle('is-target', !hidden && !!t && t.id === s.id)
      svg.querySelector(`.label[data-for="${s.id}"]`).classList.toggle('done', isVisited(s.id))
    })
    drawTrail()
  }

  strip.addEventListener('click', (e) => {
    const g = e.target.closest('[data-g]')?.dataset.g
    if (g === 'hide') setGuideHidden(true)
    else if (g === 'show') setGuideHidden(false)
    else if (g === 'reset') resetGuide()
    else if (g === 'brief') showStatus()
  })
  window.addEventListener('conquest:guide', renderGuide)

  // ---- Name plates brighten for the station you point at, focus, or stand next to ----
  let nearId = null
  let pointId = null
  function refreshLabels() {
    svg.querySelectorAll('.label').forEach((l) => l.classList.toggle('on', l.dataset.for === nearId || l.dataset.for === pointId))
  }

  // ---- Info window + prompt ----
  let near = null
  let dismissedId = null // closed the window for this station; do not reopen until you walk away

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

  function openInfo(s) {
    if (isModalOpen()) return
    showTip(null)
    openStationModal(s, {
      mission: !isGuideHidden() && nextMissionId() === s.id,
      visited: isVisited(s.id),
      onEnter: () => enterStation(s),
      onClose: () => {
        dismissedId = s.id
      },
    })
  }

  function setNear(s) {
    if (s === near) return
    near = s
    if (!s || s.id !== dismissedId) dismissedId = null
    svg.querySelectorAll('.station').forEach((a) => a.classList.toggle('is-near', !!s && a.dataset.id === s.id))
    nearId = s ? s.id : null
    refreshLabels()
    if (s) {
      promptEl.hidden = false
      hintEl.hidden = true
      promptEl.innerHTML = `<span class="hub-prompt-text">${esc(s.blurb)}</span>
        <button class="btn btn-ghost" type="button" data-details="${s.id}">Details</button>
        <a class="btn" data-enter data-id="${s.id}" href="${s.href}">Enter</a>`
      live.textContent = `Next to ${s.name}. Details are open; choose Enter to go to ${s.goes}.`
    } else {
      promptEl.hidden = true
      hintEl.hidden = false
      promptEl.innerHTML = ''
      live.textContent = ''
    }
  }

  // ---- Entering a station: walk to its entry tile, step into a portal, flash, then change page ----
  const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

  async function enterStation(s) {
    if (entering) return
    markVisited(s.id)
    if (reduced()) {
      location.href = s.href // no walking or flashing for reduced motion
      return
    }
    entering = true
    showTip(null)
    stage.classList.add('is-entering')
    const note = document.createElement('p')
    note.className = 'entering-note'
    note.textContent = `Entering ${s.name}... (click to skip)`
    stage.append(note)

    let left = false
    const go = () => {
      if (left) return
      left = true
      flashScreen()
      try {
        sessionStorage.setItem('conquest-warp', '1') // the next page fades the bloom out
      } catch {
        // storage blocked: the page still changes
      }
      setTimeout(() => (location.href = s.href), 260)
    }
    // Escape or a click skips the sequence
    const skip = (e) => {
      if (e.type === 'click' || e.key === 'Escape') go()
    }
    document.addEventListener('keydown', skip, true)
    document.addEventListener('click', skip, true)

    await hunter.walkTo(s.stand)
    if (left) return
    const to = { x: (s.stand.x + s.gx) / 2, y: (s.stand.y + s.gy) / 2 }
    const portal = openPortal({ floor: fxFloor, top: fxTop, at: toScreen(to.x + 0.5, to.y + 0.5) })
    await wait(450)
    if (left) return
    await hunter.enterPortal(to, 520)
    if (left) return
    portal.flare()
    await wait(150)
    go()
  }

  stage.addEventListener('click', (e) => {
    const details = e.target.closest('[data-details]')
    if (details) return openInfo(STATIONS.find((s) => s.id === details.dataset.details))
    const link = e.target.closest('a[data-enter]')
    if (!link || e.metaKey || e.ctrlKey || e.shiftKey) return
    e.preventDefault()
    enterStation(STATIONS.find((s) => s.id === link.dataset.id))
  })

  // ---- Hover tooltip ----
  function showTip(s, e) {
    if (!s || entering) {
      tip.hidden = true
      return
    }
    const r = stage.getBoundingClientRect()
    tip.innerHTML = `<strong>${esc(s.name)}</strong><span>Opens ${esc(s.goes)} \u00b7 click for details</span>`
    tip.style.left = `${Math.min(e.clientX - r.left + 16, r.width - 190)}px`
    tip.style.top = `${e.clientY - r.top + 16}px`
    tip.hidden = false
  }

  // ---- Pointer: hover tile, click to walk, click a station for its info ----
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
    hover.setAttribute('points', tilePoints(c))
    hover.removeAttribute('hidden')
  })
  hit.addEventListener('pointerleave', () => hover.setAttribute('hidden', ''))

  hit.addEventListener('pointerdown', (e) => {
    if (entering) return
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
      if (e.metaKey || e.ctrlKey || e.shiftKey) return
      e.preventDefault()
      if (entering) return
      openInfo(s)
    })
    const on = (e) => {
      pointId = s.id
      refreshLabels()
      if (e.pointerType === 'mouse') showTip(s, e)
    }
    const off = () => {
      pointId = null
      refreshLabels()
      showTip(null)
    }
    a.addEventListener('pointerenter', on)
    a.addEventListener('pointermove', (e) => e.pointerType === 'mouse' && showTip(s, e))
    a.addEventListener('pointerleave', off)
    a.addEventListener('focus', () => {
      pointId = s.id
      refreshLabels()
    })
    a.addEventListener('blur', off)
  })

  // ---- Keyboard: arrow keys or WASD, relative to the screen ----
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
    if (entering) return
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
      openInfo(near)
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

  renderGuide()

  // ---- Status window: the mission briefing ----
  const SESSION_KEY = 'conquest-status-session'
  const shownThisSession = () => {
    try {
      return sessionStorage.getItem(SESSION_KEY) === '1'
    } catch {
      return false
    }
  }

  function showStatus(completedIds = []) {
    if (isStatusOpen() || isModalOpen() || entering) return
    try {
      sessionStorage.setItem(SESSION_KEY, '1')
    } catch {
      // storage blocked: it may show again on the next visit
    }
    const names = completedIds.map((id) => STATIONS.find((s) => s.id === id)?.name).filter(Boolean)
    openStatus({ target: isGuideHidden() ? null : targetStation(), completed: names, onAccept: pingGuide })
  }

  // After "Accept mission": make sure the guide is on and flash the strip once
  function pingGuide() {
    if (isGuideHidden()) setGuideHidden(false)
    stage.classList.add('guide-ping')
    setTimeout(() => stage.classList.remove('guide-ping'), 2400)
  }

  const fresh = takeFresh() // missions finished since the hub was last shown
  main.querySelector('#replay-intro').addEventListener('click', playIntro)
  maybeStartIntro() // plays only on a visitor's first visit

  // Shown once per browser session, and again after each completed mission (not if you hid the guide)
  if (!isGuideHidden() && (fresh.length || !shownThisSession())) {
    const open = () => setTimeout(() => showStatus(fresh), 600)
    if (document.querySelector('.intro')) window.addEventListener('conquest:intro-closed', open, { once: true })
    else open()
  }

  // Coming back with the browser's Back button: start fresh
  window.addEventListener('pageshow', (e) => {
    if (e.persisted) location.reload()
  })
}
