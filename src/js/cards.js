// Page micro-interactions: clickable cards tilt toward the pointer with a moving glare,
// cards and numbers appear as you scroll, and the stat numbers count up.
import '../styles/cards.css'

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

// A card that contains a link becomes fully clickable (the CSS stretches the link over the card).
// With a mouse it also tilts a little toward the pointer.
function linkCards(root) {
  root.querySelectorAll('.card').forEach((card) => {
    if (!card.querySelector('a')) return
    card.classList.add('is-link')
    if (reduced()) return
    card.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return
      const r = card.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width
      const y = (e.clientY - r.top) / r.height
      card.style.setProperty('--ry', `${((x - 0.5) * 8).toFixed(2)}deg`)
      card.style.setProperty('--rx', `${((0.5 - y) * 8).toFixed(2)}deg`)
      card.style.setProperty('--gx', `${(x * 100).toFixed(1)}%`)
      card.style.setProperty('--gy', `${(y * 100).toFixed(1)}%`)
    })
    card.addEventListener('pointerleave', () => {
      card.style.removeProperty('--rx')
      card.style.removeProperty('--ry')
    })
  })
}

// Cards, stats and headings fade up one after another when they scroll into view.
function reveal(root) {
  if (reduced() || !('IntersectionObserver' in window)) return
  const items = [...root.querySelectorAll('.card, .stat, .post-head, .section > h2')]
  items.forEach((el, i) => {
    el.classList.add('reveal')
    el.style.setProperty('--i', String(i % 6))
  })
  const done = (el) => {
    // Remove the helper classes afterwards so hover effects are not delayed.
    setTimeout(() => {
      el.classList.remove('reveal', 'in')
      el.style.removeProperty('--i')
    }, 1100)
  }
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return
        entry.target.classList.add('in')
        io.unobserve(entry.target)
        done(entry.target)
      }),
    { threshold: 0.12 }
  )
  items.forEach((el) => io.observe(el))
  // Safety net: never leave anything hidden.
  setTimeout(() => items.forEach((el) => el.classList.add('in')), 3500)
}

// Numbers such as "500" or "6 / 9" count up from zero when they scroll into view.
function countUp(root) {
  if (reduced() || !('IntersectionObserver' in window)) return
  root.querySelectorAll('.stat strong').forEach((el) => {
    const m = el.textContent.trim().match(/^(\d+)(.*)$/)
    if (!m || Number(m[1]) === 0) return
    const target = Number(m[1])
    const rest = m[2]
    el.textContent = `0${rest}`
    const io = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      io.disconnect()
      const t0 = performance.now()
      const tick = (now) => {
        const p = Math.min(1, (now - t0) / 900)
        el.textContent = `${Math.round(target * (1 - (1 - p) ** 3))}${rest}`
        if (p < 1) requestAnimationFrame(tick)
      }
      requestAnimationFrame(tick)
    })
    io.observe(el)
  })
}

export function enhancePage(root) {
  linkCards(root)
  reveal(root)
  countUp(root)
}
