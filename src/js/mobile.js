// Phone helper: tells the stylesheet when the visitor is scrolling down or has reached the end of the page,
// so the round "back to the Sanctuary" button can get out of the way. It does nothing on desktop (the CSS only
// reacts inside the phone media query).
export function initMobile() {
  let last = window.scrollY
  let ticking = false

  const frame = () => {
    ticking = false
    const y = window.scrollY
    const d = y - last
    if (Math.abs(d) > 6) {
      document.body.classList.toggle('m-down', d > 0 && y > 160)
      last = y
    }
    document.body.classList.toggle('m-end', y + window.innerHeight >= document.documentElement.scrollHeight - 80)
  }

  const schedule = () => {
    if (ticking) return
    ticking = true
    requestAnimationFrame(frame)
  }

  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule)
  // The page content is built after this runs, so re-check whenever the page height changes.
  if ('ResizeObserver' in window) new ResizeObserver(schedule).observe(document.body)
  frame()
}
