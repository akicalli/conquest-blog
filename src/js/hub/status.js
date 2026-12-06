// The holographic "Status" window (inspired by the Solo Leveling system screen).
// It shows your level, bars and stats from real data, plus the current mission.
import '../../styles/status.css'
import { RANKS, getRank, getXp, MAX_XP, unlocked, isRead } from '../state.js'
import { posts } from '../../data/posts.js'
import { gwa, ojt, stats } from '../../data/site.js'
import { MISSIONS, progress } from '../guide.js'
import { esc } from '../utils.js'

const reduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

const svg = (d) => `<svg class="st-ico" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`
const ICON = {
  bolt: svg('<path d="M13 2 4 14h6l-1 8 9-12h-6z"/>'),
  flag: svg('<path d="M5 21V4m0 0h12l-2 4 2 4H5"/>'),
  book: svg('<path d="M4 5a2 2 0 0 1 2-2h12v16H6a2 2 0 0 0-2 2zM8 7h6"/>'),
  star: svg('<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>'),
  clock: svg('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  code: svg('<path d="m8 7-5 5 5 5M16 7l5 5-5 5"/>'),
  medal: svg('<circle cx="12" cy="9" r="5"/><path d="m8.5 13-2 8 5.5-3 5.5 3-2-8"/>'),
}

let current = null
export const isStatusOpen = () => current !== null

export function openStatus({ target = null, completed = [], onAccept, onClose } = {}) {
  if (current) return
  const opener = document.activeElement
  const { rank } = getRank()
  const level = RANKS.indexOf(rank) + 1
  const xp = getXp()
  const cleared = posts.filter((p) => isRead(p.slug)).length
  const { done, total } = progress()
  const title = unlocked().at(-1)?.name || 'None'
  const bestGwa = Math.max(...gwa.map((g) => g.value)).toFixed(2)
  const statValue = (word) => stats.find((s) => s.label.toLowerCase().includes(word))?.value ?? '-'

  const bar = (icon, label, value, max) =>
    `<div class="st-bar">${icon}<span class="st-lbl">${label}</span><span class="st-track"><i style="width:${Math.round((value / max) * 100)}%"></i></span><small>${value}/${max}</small></div>`
  const row = (icon, label, value) => `<div class="st-stat">${icon}<span>${label}:</span><strong>${esc(value)}</strong></div>`

  const mission = target
    ? `<p class="st-kicker">[ NEW MISSION ]</p>
       <p class="st-mtitle">${esc(target.mission.title)}</p>
       <p class="st-mgoal">${esc(target.mission.goal)}</p>
       <p class="st-mtarget">\u25b8 Target: ${esc(target.name)} (${esc(target.goes)})</p>`
    : `<p class="st-kicker">[ ALL MISSIONS COMPLETE ]</p><p class="st-mtitle">The Sanctuary is yours, Hunter.</p>`

  const root = document.createElement('div')
  root.className = 'st-backdrop'
  root.innerHTML = `
    <section class="st" role="dialog" aria-modal="true" aria-labelledby="st-title">
      <div class="st-light" aria-hidden="true"></div>
      <div class="st-panel">
        <div class="st-head"><h2 id="st-title">STATUS</h2></div>
        <div class="st-top">
          <div class="st-level"><strong>${level}</strong><span>LEVEL</span></div>
          <dl class="st-fields">
            <div><dt>JOB:</dt><dd>Computer Science Student</dd></div>
            <div><dt>TITLE:</dt><dd>${esc(title)}</dd></div>
            <div><dt>RANK:</dt><dd>${rank.name}</dd></div>
          </dl>
        </div>
        <div class="st-box st-bars">
          ${bar(ICON.bolt, 'XP', xp, MAX_XP)}
          ${bar(ICON.flag, 'MISSIONS', done, total)}
          ${bar(ICON.book, 'CHAPTERS', cleared, posts.length)}
        </div>
        <div class="st-box st-stats">
          ${row(ICON.star, 'BEST GWA', `${bestGwa}%`)}
          ${row(ICON.clock, 'OJT HOURS', ojt['Total hours'])}
          ${row(ICON.code, 'LANGUAGES', statValue('language'))}
          ${row(ICON.medal, 'DEAN\u2019S LISTER', `${statValue('dean')} sem`)}
        </div>
        <div class="st-box st-mission">
          ${completed.length ? `<p class="st-done">\u2714 MISSION COMPLETE: ${esc(completed.join(', '))}</p>` : ''}
          ${mission}
        </div>
        <div class="st-actions">
          <button class="btn" type="button" data-act="accept">${target ? 'Accept mission' : 'Continue'}</button>
          <button class="btn btn-ghost" type="button" data-act="close">Close</button>
        </div>
      </div>
    </section>`
  document.body.append(root)
  document.body.classList.add('modal-open')
  current = root
  const panel = root.querySelector('.st-panel')

  function close(accepted) {
    document.removeEventListener('keydown', onKey, true)
    root.remove()
    document.body.classList.remove('modal-open')
    current = null
    if (accepted) onAccept?.()
    onClose?.()
    if (opener && opener.focus) opener.focus({ preventScroll: true })
  }

  function onKey(e) {
    if (e.key === 'Escape') {
      e.preventDefault()
      close(false)
    } else if (e.key === 'Tab') {
      const items = [...root.querySelectorAll('button')]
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

  root.addEventListener('click', (e) => {
    const act = e.target.closest('[data-act]')?.dataset.act
    if (act === 'accept') close(true)
    else if (act === 'close' || e.target === root) close(false)
  })

  // The panel leans a little toward the pointer (mouse only, not for reduced motion).
  if (!reduced()) {
    root.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return
      const x = e.clientX / window.innerWidth - 0.5
      const y = e.clientY / window.innerHeight - 0.5
      panel.style.setProperty('--ry', `${(-14 + x * 8).toFixed(1)}deg`)
      panel.style.setProperty('--rx', `${(5 - y * 8).toFixed(1)}deg`)
    })
  }

  document.addEventListener('keydown', onKey, true)
  root.querySelector('[data-act=accept]').focus({ preventScroll: true })
}
