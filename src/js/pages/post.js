// One template for every chapter: post.html?slug=year-1
// Builds the holographic chapter page: hero + journey strip, "At a glance" panel,
// section panels with callouts, section navigation (rail / chip bar / phone bar),
// the "Chapter cleared" finale and the previous / next cards.
// The text of every chapter still comes from data/posts.js and is never changed here.
import '../../styles/post.css'
import { posts } from '../../data/posts.js'
import { gwa, ojt, projects } from '../../data/site.js'
import { esc, readMins, postUrl } from '../utils.js'
import { setActiveNav } from '../layout.js'
import { trackReading } from '../reading.js'
import { isRead, getXp, getRank, MAX_XP, XP_PER_POST } from '../state.js'

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n))

// ---------------------------------------------------------------------------
// Callouts: chosen from the heading you wrote. A heading that matches nothing is a standard panel.
// ---------------------------------------------------------------------------
const CALLOUTS = [
  { type: 'challenge', glyph: '\u2694', badge: 'CHALLENGE', words: ['challenge', 'hardest', 'mistakes', 'surprised'] },
  { type: 'achievement', glyph: '\u2605', badge: 'ACHIEVEMENT UNLOCKED', words: ['proudest', 'proud of'] },
  { type: 'skill', glyph: '\u25b2', badge: 'SKILL GAINED', words: ['learned', 'take away', 'soft skills', 'grew', 'feedback'] },
  { type: 'quote', glyph: '\u275d', badge: 'MESSAGE', words: ['advice', 'to my', 'to everyone', 'what is next'] },
]

export function calloutFor(heading) {
  const h = String(heading).toLowerCase()
  return CALLOUTS.find((c) => c.words.some((w) => h.includes(w))) || { type: 'standard' }
}

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------
const RESERVED = new Set(['main', 'chapter-hero', 'chapter-glance', 'chapter-finale'])

const slugify = (text) =>
  String(text)
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'section'

// "Chapter 1" -> "01", "OJT 2" -> "OJT 2", "Final Reflection" -> "FINAL"
function watermark(p) {
  const m = p.chapter.match(/^Chapter\s+(\d+)/i)
  if (m) return m[1].padStart(2, '0')
  if (/^OJT/i.test(p.chapter)) return p.chapter.toUpperCase()
  return 'FINAL'
}

const xpChip = (slug) => (isRead(slug) ? '\u2714 Cleared' : `\u2605 +${XP_PER_POST} XP`)

function listHtml(b) {
  if (!b.list) return ''
  const items = b.list.map((li, k) => `<li style="--k:${k}">${esc(li)}</li>`).join('')
  return b.ordered ? `<ol class="ch-lessons">${items}</ol>` : `<ul class="ch-bullets">${items}</ul>`
}

// Decode effect: the real title is always in the DOM (a screen-reader copy sits next to it);
// this only animates the visible copy.
function decode(el, text) {
  if (reduced()) return
  const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#$%&@?'
  const chars = [...text]
  const t0 = performance.now()
  const tick = (now) => {
    const p = Math.min(1, (now - t0) / 800)
    const lock = Math.floor(p * chars.length)
    el.textContent = chars.map((c, i) => (i < lock || !/[a-z0-9]/i.test(c) ? c : glyphs[Math.floor(Math.random() * glyphs.length)])).join('')
    if (p < 1) requestAnimationFrame(tick)
    else el.textContent = text
  }
  requestAnimationFrame(tick)
}

function countTo(el, target, ms = 900) {
  if (reduced()) {
    el.textContent = String(target)
    return
  }
  const t0 = performance.now()
  const tick = (now) => {
    const p = Math.min(1, (now - t0) / ms)
    el.textContent = String(Math.round(target * (1 - (1 - p) ** 3)))
    if (p < 1) requestAnimationFrame(tick)
  }
  requestAnimationFrame(tick)
}

// ---------------------------------------------------------------------------
// Sections (intro + one panel per heading)
// ---------------------------------------------------------------------------
function buildSections(p) {
  const used = new Set(RESERVED)
  const unique = (text) => {
    const base = slugify(text)
    let id = base
    let n = 2
    while (used.has(id)) id = `${base}-${n++}`
    used.add(id)
    return id
  }

  const sections = []
  let introSeen = false

  p.body.forEach((b) => {
    if (!b.h) {
      const first = !introSeen
      introSeen = true
      const id = unique('intro')
      sections.push({
        id,
        label: first ? 'Intro' : null,
        html: `<div class="ch-intro" id="${id}" ${first ? 'data-panel aria-label="Introduction"' : ''} tabindex="-1" data-rv>${b.p ? `<p>${esc(b.p)}</p>` : ''}${listHtml(b)}</div>`,
      })
      return
    }
    const c = calloutFor(b.h)
    const id = unique(b.h)
    const badge = c.badge
      ? `<span class="ch-badge"><span class="ch-glyph" aria-hidden="true">${c.glyph}</span> ${c.badge}</span>`
      : ''
    sections.push({
      id,
      label: b.h,
      html: `
      <section class="ch-panel ch-glass ch-panel--${c.type}" id="${id}" data-panel data-rv aria-labelledby="${id}-h">
        <span class="ch-fx" aria-hidden="true"></span>
        <header class="ch-panel-head">${badge}<h2 id="${id}-h" tabindex="-1">${esc(b.h)}</h2></header>
        ${b.p ? `<p>${esc(b.p)}</p>` : ''}${listHtml(b)}
      </section>`,
    })
  })
  return sections
}

// ---------------------------------------------------------------------------
// Hero + journey strip
// ---------------------------------------------------------------------------
function renderStrip(i) {
  const last = posts.length - 1
  const nodes = posts
    .map((q, k) => {
      const done = isRead(q.slug)
      const cur = k === i
      const name = `${q.chapter}: ${q.title}`
      return `<li><a class="ch-node${done ? ' is-done' : ''}${cur ? ' is-current' : ''}" href="${postUrl(q.slug)}" data-tip="${esc(name)}" aria-label="${esc(name + (done ? ' (cleared)' : ''))}"${cur ? ' aria-current="page"' : ''}>${done ? '\u2713' : ''}</a></li>`
    })
    .join('')
  return `
    <nav class="ch-strip" aria-label="All chapters" style="--fill:${(i / last).toFixed(4)}">
      <div class="ch-line" aria-hidden="true"><i></i></div>
      <ol>${nodes}</ol>
      <span class="ch-tip" aria-hidden="true"></span>
    </nav>`
}

function renderHero(p, i) {
  const tags = p.tags.map((t, k) => `<span class="tag" style="--t:${k}">${esc(t)}</span>`).join('')
  return `
    <header class="ch-hero ch-glass" id="chapter-hero">
      <div class="ch-wm" aria-hidden="true">${esc(watermark(p))}</div>
      <p class="ch-kicker"><span class="ch-kicker-tag">[ ${esc(p.chapter.toUpperCase())} ]</span> <span>${esc(p.period)}</span></p>
      <h1 class="ch-title"><span class="sr-only">${esc(p.title)}</span><span class="ch-decode" aria-hidden="true">${esc(p.title)}</span></h1>
      <div class="ch-chips">
        <span class="ch-chip">\u23f1 ${readMins(p)} min read</span>
        <span class="ch-chip ch-chip--xp${isRead(p.slug) ? ' is-done' : ''}" data-xp-chip>${xpChip(p.slug)}</span>
        ${tags}
      </div>
      ${renderStrip(i)}
    </header>`
}

// ---------------------------------------------------------------------------
// "At a glance": every number comes from existing data (gwa, ojt, projects, tags)
// ---------------------------------------------------------------------------
function glanceShell(title, inner) {
  return `
    <section class="ch-glance ch-glass" id="chapter-glance" data-rv aria-labelledby="glance-h">
      <span class="ch-fx" aria-hidden="true"></span>
      <header class="ch-panel-head"><span class="ch-badge"><span class="ch-glyph" aria-hidden="true">\u25c8</span> AT A GLANCE</span><h2 id="glance-h">${esc(title)}</h2></header>
      ${inner}
    </section>`
}

function renderGlance(p) {
  const tagRow = `<div class="ch-glance-tags"><span class="ch-mini">FOCUS</span>${p.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>`

  const year = p.slug.match(/^year-(\d+)$/)
  if (year) {
    const n = Number(year[1])
    const rows = gwa.slice((n - 1) * 2, (n - 1) * 2 + 2)
    if (rows.length) {
      const bars = rows
        .map(
          (g) => `
        <div class="ch-gbar" style="--v:${g.value}">
          <span class="ch-gbar-lbl">${esc(g.label)}</span>
          <span class="ch-gtrack"><i></i></span>
          <strong>${g.value.toFixed(2)}%</strong>
        </div>`
        )
        .join('')
      return glanceShell('Grade point average', `<div class="ch-gbars">${bars}</div>${tagRow}`)
    }
    // Year 4 has no finished semester yet: show the thesis status instead.
    const thesis = projects.find((x) => /thesis/i.test(x.name))
    const inner = thesis
      ? `<div class="ch-status"><span class="ch-live"><i aria-hidden="true"></i> IN PROGRESS</span><span class="ch-leader">\u2605 ${esc(thesis.role.toUpperCase())}</span></div>
         <p class="ch-thesis">${esc(thesis.name)}</p>
         <p class="ch-muted">${esc(thesis.status)}</p>${tagRow}`
      : `<div class="ch-status"><span class="ch-live"><i aria-hidden="true"></i> IN PROGRESS</span></div>${tagRow}`
    return glanceShell('Where things stand', inner)
  }

  if (p.category === 'ojt') {
    const hours = Number(ojt['Total hours']) || 0
    const rows = Object.entries(ojt)
      .filter(([k]) => k !== 'Total hours')
      .map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`)
      .join('')
    const inner = `
      <div class="ch-ojt">
        <div class="ch-hours" role="img" aria-label="${hours} OJT hours completed">
          <svg class="ch-ring" viewBox="0 0 100 100" aria-hidden="true"><circle class="ch-ring-bg" cx="50" cy="50" r="44"/><circle class="ch-ring-fg" cx="50" cy="50" r="44" pathLength="100"/></svg>
          <div class="ch-hours-core"><strong>${esc(hours)}</strong><span>HOURS</span></div>
        </div>
        <dl class="ch-ojt-list">${rows}</dl>
      </div>`
    return glanceShell('Training overview', inner)
  }

  // The final reflection shows its three lessons as numbered cards inside its own section.
  return ''
}

// ---------------------------------------------------------------------------
// Finale ("Chapter cleared") and previous / next cards
// ---------------------------------------------------------------------------
const ringSvg = (cls) =>
  `<svg class="ch-ring" viewBox="0 0 100 100" aria-hidden="true"><circle class="ch-ring-bg" cx="50" cy="50" r="44"/><circle class="ch-ring-fg ${cls}" cx="50" cy="50" r="44" pathLength="100"/></svg>`

const rankLine = () => `<p class="ch-finale-rank">Rank: ${esc(getRank().rank.name)} \u00b7 ${getXp()} / ${MAX_XP} XP</p>`
const sanctuaryBtn = '<a class="btn btn-ghost" href="/index.html">Return to the Sanctuary</a>'

function finaleInner(state, detail) {
  if (state === 'pending') {
    return `
      <h2 class="ch-finale-title" id="ch-fin-title">[ KEEP READING\u2026 ]</h2>
      <div class="ch-fin-ring">${ringSvg('ch-timer')}<div class="ch-fin-core"><span>\u2026</span></div></div>
      <p class="ch-finale-note">Stay on this chapter a little longer to clear it and earn +${XP_PER_POST} XP.</p>
      ${sanctuaryBtn}`
  }
  if (detail) {
    const ach = detail.newly.length
      ? `<ul class="ch-ach">${detail.newly.map((a) => `<li>\u2605 Achievement unlocked: ${esc(a.name)} <small>+${a.xp} XP</small></li>`).join('')}</ul>`
      : ''
    return `
      <h2 class="ch-finale-title" id="ch-fin-title">[ CHAPTER CLEARED ]</h2>
      <div class="ch-fin-ring">${ringSvg('ch-fill')}<div class="ch-fin-core"><strong class="ch-finale-xp">+<b data-count>0</b></strong><span>XP</span></div></div>
      ${ach}${rankLine()}${sanctuaryBtn}`
  }
  return `
    <h2 class="ch-finale-title" id="ch-fin-title">[ \u2714 CLEARED ]</h2>
    <div class="ch-fin-ring">${ringSvg('')}<div class="ch-fin-core"><strong class="ch-finale-xp">\u2714</strong><span>CLEARED</span></div></div>
    ${rankLine()}${sanctuaryBtn}`
}

function renderFinale(p) {
  const state = isRead(p.slug) ? 'cleared' : 'pending'
  return `
    <section class="ch-finale ch-glass" id="chapter-finale" data-state="${state}" data-rv aria-labelledby="ch-fin-title">
      <div class="ch-finale-in">${finaleInner(state)}</div>
      <p class="sr-only" role="status" aria-live="polite" data-live></p>
    </section>`
}

function pnCard(post, dir, fallback) {
  if (!post) {
    return `
      <article class="card ch-pn-card">
        <p class="card-kicker">${dir === 'prev' ? '\u25c4' : ''} RETURN ${dir === 'next' ? '\u25ba' : ''}</p>
        <h3><a href="${fallback.href}">${esc(fallback.title)}</a></h3>
        <p>${esc(fallback.text)}</p>
        <div class="card-foot"><span class="card-status">${esc(fallback.where)}</span><span class="card-cue" aria-hidden="true">Go back \u2192</span></div>
      </article>`
  }
  const done = isRead(post.slug)
  return `
    <article class="card ch-pn-card">
      <p class="card-kicker">${dir === 'prev' ? '\u25c4 PREVIOUS' : 'NEXT \u25ba'} \u00b7 ${esc(post.chapter)}</p>
      <h3><a href="${postUrl(post.slug)}">${esc(post.title)}</a></h3>
      <p>${esc(post.excerpt)}</p>
      <div class="card-foot">
        <span class="card-status${done ? ' is-done' : ''}">${done ? '\u2714 Cleared' : `+${XP_PER_POST} XP`}</span>
        <span class="card-cue" aria-hidden="true">${dir === 'prev' ? '\u2190 Read chapter' : 'Read chapter \u2192'}</span>
      </div>
    </article>`
}

const BACK_JOURNEY = { href: '/journey.html', title: 'Back to the Journey', text: 'See all four year chapters.', where: 'Journey' }
const BACK_SANCTUARY = { href: '/index.html', title: 'Back to the Sanctuary', text: 'Return to the hub and pick your next mission.', where: 'Sanctuary' }

// ---------------------------------------------------------------------------
// Reveal on scroll (the "seen" class stays; it also drives bars, rings and bullets)
// ---------------------------------------------------------------------------
function reveal(root) {
  const items = [...root.querySelectorAll('[data-rv]')]
  if (reduced() || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('ch-seen'))
    return
  }
  items.forEach((el, i) => {
    el.classList.add('ch-rv')
    el.style.setProperty('--i', String(i % 3))
  })
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        const el = entry.target
        io.unobserve(el)
        el.classList.add('ch-in', 'ch-seen')
        // Remove the helper classes afterwards so hover effects are not delayed.
        setTimeout(() => {
          el.classList.remove('ch-rv', 'ch-in')
          el.style.removeProperty('--i')
        }, 1200)
      }),
    { threshold: 0 }
  )
  items.forEach((el) => io.observe(el))
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------
export default function post(main) {
  const slug = new URLSearchParams(location.search).get('slug')
  const i = posts.findIndex((p) => p.slug === slug)

  if (i === -1) {
    main.innerHTML = `
      <section class="section post">
        <h1>Chapter not found</h1>
        <p>That chapter does not exist.</p>
        <a class="btn" href="/journey.html">Back to the journey</a>
      </section>`
    return
  }

  const p = posts[i]
  const prev = posts[i - 1]
  const next = posts[i + 1]

  document.title = `${p.title} | Project: Conquest`
  setActiveNav(p.category)

  const sections = buildSections(p)
  const navItems = sections.filter((s) => s.label)

  const railLinks = navItems.map((s) => `<li><a href="#${s.id}" data-sec="${s.id}">${esc(s.label)}</a></li>`).join('')
  const chipLinks = navItems.map((s) => `<li><a class="ch-chipbar-a" href="#${s.id}" data-sec="${s.id}">${esc(s.label)}</a></li>`).join('')

  main.innerHTML = `
    <article class="ch">
      <div class="ch-grid">
        <aside class="ch-rail">
          <div class="ch-rail-box ch-glass">
            <nav aria-label="Chapter sections">
              <p class="ch-rail-title">SECTIONS</p>
              <ol class="ch-rail-list">${railLinks}</ol>
            </nav>
            <div class="ch-rail-prog">
              <svg class="ch-ring" viewBox="0 0 100 100" aria-hidden="true"><circle class="ch-ring-bg" cx="50" cy="50" r="44"/><circle class="ch-ring-fg" cx="50" cy="50" r="44" pathLength="100" data-rail-ring/></svg>
              <span data-rail-pct>0% read</span>
            </div>
          </div>
        </aside>
        <div class="ch-main">
          ${renderHero(p, i)}
          <nav class="ch-chipbar" aria-label="Chapter sections"><ul class="ch-chipbar-scroll">${chipLinks}</ul></nav>
          ${renderGlance(p)}
          <div class="ch-body">${sections.map((s) => s.html).join('')}</div>
          ${renderFinale(p)}
          <nav class="ch-pn" aria-label="More chapters">
            ${pnCard(prev, 'prev', BACK_JOURNEY)}
            ${pnCard(next, 'next', BACK_SANCTUARY)}
          </nav>
        </div>
      </div>
    </article>`

  // Phone bar, sections sheet and back-to-top chip live outside <main> (they are fixed to the screen).
  const bar = document.createElement('div')
  bar.className = 'ch-bar'
  bar.setAttribute('role', 'group')
  bar.setAttribute('aria-label', 'Chapter controls')
  bar.innerHTML = `
    <a class="ch-bar-btn" href="${prev ? postUrl(prev.slug) : '/journey.html'}" aria-label="${prev ? `Previous chapter: ${esc(prev.title)}` : 'Back to the Journey'}"><span aria-hidden="true">\u25c4</span> ${prev ? 'Prev' : 'Journey'}</a>
    <button class="ch-bar-btn ch-bar-mid" type="button" aria-haspopup="dialog" aria-expanded="false" data-sheet-open><span aria-hidden="true">\u2630</span> Sections</button>
    <a class="ch-bar-btn" href="${next ? postUrl(next.slug) : '/index.html'}" aria-label="${next ? `Next chapter: ${esc(next.title)}` : 'Back to the Sanctuary'}">${next ? 'Next' : 'Sanctuary'} <span aria-hidden="true">\u25ba</span></a>`

  const sheetLinks = navItems.map((s) => `<li><a href="#${s.id}" data-sec="${s.id}">${esc(s.label)}</a></li>`).join('')
  const backdrop = document.createElement('div')
  backdrop.className = 'ch-sheet-bd'
  backdrop.hidden = true
  backdrop.innerHTML = `
    <div class="ch-sheet ch-glass" role="dialog" aria-modal="true" aria-label="Chapter sections">
      <div class="ch-sheet-head"><span class="ch-rail-title">SECTIONS</span><button class="ch-sheet-x" type="button" aria-label="Close sections">\u2715</button></div>
      <ol class="ch-sheet-list">${sheetLinks}</ol>
    </div>`

  const topBtn = document.createElement('button')
  topBtn.className = 'ch-top'
  topBtn.type = 'button'
  topBtn.setAttribute('aria-label', 'Back to top')
  topBtn.innerHTML = '<span aria-hidden="true">\u25b2</span> Top'

  document.body.append(bar, backdrop, topBtn)
  document.body.classList.add('ch-has-bar')

  const article = main.querySelector('.ch')
  const hero = main.querySelector('#chapter-hero')
  const finale = main.querySelector('#chapter-finale')
  const body = main.querySelector('.ch-body')

  // Hero: decode the title, then slide-in effects are CSS only.
  decode(main.querySelector('.ch-decode'), p.title)

  // Journey strip tooltip (one shared tooltip, kept inside the strip).
  const strip = main.querySelector('.ch-strip')
  const tip = strip.querySelector('.ch-tip')
  const showTip = (node) => {
    tip.textContent = node.dataset.tip
    tip.classList.add('on')
    const s = strip.getBoundingClientRect()
    const n = node.getBoundingClientRect()
    const w = tip.offsetWidth
    tip.style.left = `${clamp(n.left - s.left + n.width / 2, w / 2, s.width - w / 2)}px`
  }
  const hideTip = () => tip.classList.remove('on')
  strip.querySelectorAll('.ch-node').forEach((node) => {
    node.addEventListener('pointerenter', () => showTip(node))
    node.addEventListener('pointerleave', hideTip)
    node.addEventListener('focus', () => showTip(node))
    node.addEventListener('blur', hideTip)
  })

  // Panels fade in as they scroll into view.
  reveal(main)

  // ---- Section navigation: scroll-spy, spotlight, smooth scroll ----
  const panels = [...main.querySelectorAll('[data-panel]')]
  const order = panels.map((el) => el.id)
  const scroller = main.querySelector('.ch-chipbar-scroll')
  let activeId = null

  function setActive(id) {
    if (!id || id === activeId) return
    activeId = id
    document.querySelectorAll('[data-sec]').forEach((a) => {
      const on = a.dataset.sec === id
      a.classList.toggle('is-on', on)
      if (on) a.setAttribute('aria-current', 'true')
      else a.removeAttribute('aria-current')
    })
    panels.forEach((el) => el.classList.toggle('is-active', el.id === id))
    body.classList.add('is-spot')
    const chip = scroller.querySelector('.is-on')
    if (chip && scroller.clientWidth > 0) {
      scroller.scrollTo({ left: chip.offsetLeft - (scroller.clientWidth - chip.offsetWidth) / 2, behavior: reduced() ? 'auto' : 'smooth' })
    }
  }
  setActive(order[0])

  // After a click, the clicked section stays active until the scroll has settled
  // (a short section would otherwise hand the highlight to its neighbour).
  let lockUntil = 0

  if ('IntersectionObserver' in window) {
    const visible = new Set()
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => (e.isIntersecting ? visible.add(e.target.id) : visible.delete(e.target.id)))
        if (performance.now() < lockUntil) return
        setActive(order.filter((id) => visible.has(id)).pop())
      },
      { rootMargin: '-30% 0px -60% 0px' }
    )
    panels.forEach((el) => spy.observe(el))
  }

  function go(id) {
    const target = document.getElementById(id)
    if (!target) return
    lockUntil = performance.now() + 1200
    setActive(id)
    target.scrollIntoView({ behavior: reduced() ? 'auto' : 'smooth', block: 'start' })
    const h = target.querySelector('h2') || target
    h.focus({ preventScroll: true })
    if (!reduced()) {
      h.classList.remove('ch-flash')
      void h.offsetWidth
      h.classList.add('ch-flash')
      setTimeout(() => h.classList.remove('ch-flash'), 900)
    }
  }

  // ---- Bottom sheet (phones) ----
  const openBtn = bar.querySelector('[data-sheet-open]')
  const closeBtn = backdrop.querySelector('.ch-sheet-x')
  let sheetOpen = false

  function onSheetKey(e) {
    if (e.key === 'Escape') {
      e.preventDefault()
      closeSheet()
    } else if (e.key === 'Tab') {
      const items = [...backdrop.querySelectorAll('a, button')]
      const first = items[0]
      const last = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        last.focus()
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault()
        first.focus()
      }
    }
  }
  function openSheet() {
    sheetOpen = true
    backdrop.hidden = false
    openBtn.setAttribute('aria-expanded', 'true')
    document.body.classList.add('modal-open')
    document.addEventListener('keydown', onSheetKey, true)
    const cur = backdrop.querySelector('.is-on') || backdrop.querySelector('a')
    cur?.focus({ preventScroll: true })
  }
  function closeSheet(returnFocus = true) {
    if (!sheetOpen) return
    sheetOpen = false
    backdrop.hidden = true
    openBtn.setAttribute('aria-expanded', 'false')
    document.body.classList.remove('modal-open')
    document.removeEventListener('keydown', onSheetKey, true)
    if (returnFocus) openBtn.focus({ preventScroll: true })
  }
  openBtn.addEventListener('click', openSheet)
  closeBtn.addEventListener('click', () => closeSheet())
  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) closeSheet()
  })

  // One click handler for every section link (rail, chip bar, sheet).
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[data-sec]')
    if (!a) return
    e.preventDefault()
    const wasOpen = sheetOpen
    if (wasOpen) closeSheet(false)
    go(a.dataset.sec)
  })

  topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: reduced() ? 'auto' : 'smooth' }))

  // ---- One scroll handler: parallax, progress ring, back-to-top, phone bar ----
  const wm = main.querySelector('.ch-wm')
  const ringFg = main.querySelector('[data-rail-ring]')
  const railPct = main.querySelector('[data-rail-pct]')
  let ticking = false
  let lastY = window.scrollY

  function frame() {
    ticking = false
    const y = window.scrollY
    if (wm && !reduced()) wm.style.transform = `translate3d(0, ${Math.min(y, 1000) * 0.3}px, 0)`

    const rect = article.getBoundingClientRect()
    const total = rect.height - window.innerHeight
    const pct = total <= 0 ? 1 : clamp(-rect.top / total, 0, 1)
    ringFg.style.strokeDashoffset = String(100 - pct * 100)
    railPct.textContent = `${Math.round(pct * 100)}% read`

    topBtn.classList.toggle('on', hero.getBoundingClientRect().bottom < 0)

    const atEnd = y + window.innerHeight >= document.documentElement.scrollHeight - 4
    const dy = y - lastY
    if (Math.abs(dy) > 6 || atEnd || y < 120) {
      const hide = !sheetOpen && !atEnd && dy > 0 && y > 200
      bar.classList.toggle('is-hidden', hide)
      document.body.classList.toggle('ch-bar-off', hide)
      lastY = y
    }
  }
  const onScroll = () => {
    if (ticking) return
    ticking = true
    requestAnimationFrame(frame)
  }
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll)
  frame()

  // ---- Finale: reacts to the XP event sent by reading.js ----
  window.addEventListener('conquest:chapter-cleared', (e) => {
    const detail = e.detail
    if (!detail || detail.slug !== p.slug) return
    finale.dataset.state = 'cleared'
    finale.querySelector('.ch-finale-in').innerHTML = finaleInner('cleared', detail)
    const counter = finale.querySelector('[data-count]')
    if (counter) countTo(counter, XP_PER_POST)
    finale.querySelector('[data-live]').textContent = `Chapter cleared. +${detail.gained} XP.`

    const chip = main.querySelector('[data-xp-chip]')
    chip.textContent = xpChip(p.slug)
    chip.classList.add('is-done')
    const node = main.querySelector('.ch-node.is-current')
    node.classList.add('is-done')
    node.textContent = '\u2713'
    const aria = node.getAttribute('aria-label')
    if (!aria.endsWith('(cleared)')) node.setAttribute('aria-label', `${aria} (cleared)`)
  })

  trackReading(p, article, finale)
}
