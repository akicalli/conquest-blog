// Shared helpers for the holographic pages (Journey, OJT, Projects, About, Contact, 404).
// The look lives in styles/holo-page.css; the chapter pages keep their own post.js / post.css.
import '../styles/holo-page.css'
import { esc } from './utils.js'

export const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// Decode effect for the title: the real text is always in the DOM (a screen-reader copy sits next
// to it); this only animates the visible copy.
export function decode(el, text) {
  if (!el || reduced()) return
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

// Elements marked data-rv fade up when they scroll into view. The "pg-seen" class stays on
// (it also starts the bars, rings and pips); the helper classes are removed afterwards.
export function reveal(root) {
  const items = [...root.querySelectorAll('[data-rv]')]
  if (reduced() || !('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('pg-seen'))
    return
  }
  items.forEach((el, i) => {
    el.classList.add('pg-rv')
    el.style.setProperty('--i', String(i % 3))
  })
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        const el = entry.target
        io.unobserve(el)
        el.classList.add('pg-in', 'pg-seen')
        setTimeout(() => {
          el.classList.remove('pg-rv', 'pg-in')
          el.style.removeProperty('--i')
        }, 1200)
      }),
    { threshold: 0 }
  )
  items.forEach((el) => io.observe(el))
}

// Call once after the page markup is in place.
export function initPage(main) {
  const t = main.querySelector('.pg-decode')
  if (t) decode(t, t.textContent)
  reveal(main)
}

// The big glass header used at the top of every page.
//   tag: "[ THE JOURNEY ]"   kicker: small line next to it   wm: giant faint watermark text
export function heroHtml({ tag, kicker = '', title, lead = '', wm = '', chips = '', actions = '', id = 'page-hero' }) {
  return `
    <header class="pg-hero pg-glass" id="${id}">
      ${wm ? `<div class="pg-wm" aria-hidden="true">${esc(wm)}</div>` : ''}
      <p class="pg-kicker"><span class="pg-ktag">${esc(tag)}</span>${kicker ? ` <span>${esc(kicker)}</span>` : ''}</p>
      <h1 class="pg-title"><span class="sr-only">${esc(title)}</span><span class="pg-decode" aria-hidden="true">${esc(title)}</span></h1>
      ${lead ? `<p class="pg-lead">${esc(lead)}</p>` : ''}
      ${chips ? `<div class="pg-chips">${chips}</div>` : ''}
      ${actions ? `<div class="pg-actions">${actions}</div>` : ''}
    </header>`
}

// Panel header: a small badge above the heading.
export function headHtml(badge, glyph, heading, id = '') {
  return `<header class="pg-head"><span class="pg-badge"><span aria-hidden="true">${glyph}</span> ${esc(badge)}</span>${
    heading ? `<h2${id ? ` id="${id}"` : ''}>${esc(heading)}</h2>` : ''
  }</header>`
}

// A progress ring (0 to 100). It fills when its panel scrolls into view.
export function ringHtml(percent, core) {
  return `
    <div class="pg-ringbox" style="--p:${Math.max(0, Math.min(100, percent))}">
      <svg class="pg-ring" viewBox="0 0 100 100" aria-hidden="true"><circle class="pg-ring-bg" cx="50" cy="50" r="44"/><circle class="pg-ring-fg" cx="50" cy="50" r="44" pathLength="100"/></svg>
      <div class="pg-ring-core">${core}</div>
    </div>`
}
