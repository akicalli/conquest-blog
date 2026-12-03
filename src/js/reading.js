// Reading tracker for post pages: a progress bar, and XP once the reader
// reaches the end of the chapter AND has spent at least 10 seconds on it.
import { markRead, isRead } from './state.js'
import { showToast } from './hud.js'

const MIN_SECONDS = 10

export function trackReading(post, article) {
  const bar = document.createElement('div')
  bar.className = 'read-progress'
  bar.innerHTML = '<div></div>'
  document.body.append(bar)
  const fill = bar.firstElementChild

  const update = () => {
    const rect = article.getBoundingClientRect()
    const total = rect.height - window.innerHeight
    const done = total <= 0 ? 1 : Math.min(1, Math.max(0, -rect.top / total))
    fill.style.width = `${done * 100}%`
  }
  window.addEventListener('scroll', update, { passive: true })
  window.addEventListener('resize', update)
  update()

  // Already cleared: no tracking and no repeat XP.
  if (isRead(post.slug)) return

  let timeOk = false
  let endSeen = false
  let finished = false

  const tryFinish = () => {
    if (finished || !timeOk || !endSeen) return
    finished = true
    const result = markRead(post.slug)
    if (!result) return
    showToast([`Chapter cleared! +${result.gained} XP`, ...result.newly.map((a) => `Achievement unlocked: ${a.name}`)])
  }

  setTimeout(() => {
    timeOk = true
    tryFinish()
  }, MIN_SECONDS * 1000)

  const end = article.querySelector('.post-nav')
  if (end) {
    new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          endSeen = true
          tryFinish()
        }
      },
      { threshold: 0.6 }
    ).observe(end)
  }
}
