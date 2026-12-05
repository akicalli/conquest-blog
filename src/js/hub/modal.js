// The holographic info window for a station. It opens when you click a station or walk up to it.
import { esc } from '../utils.js'

let current = null
export const isModalOpen = () => current !== null

export function openStationModal(s, { mission = false, visited = false, canWalk = true, onEnter, onWalk, onClose } = {}) {
  if (current) return
  const opener = document.activeElement
  const root = document.createElement('div')
  root.className = 'hm-backdrop'
  root.innerHTML = `
    <section class="hm" role="dialog" aria-modal="true" aria-labelledby="hm-title" aria-describedby="hm-desc">
      <button class="hm-x" type="button" data-act="close" aria-label="Close">\u2715</button>
      <p class="hm-kicker"><i aria-hidden="true"></i>[ SYSTEM ] Location detected${visited ? '<span class="hm-badge">Visited</span>' : ''}</p>
      <h2 id="hm-title">${esc(s.name)}</h2>
      <p class="hm-dest">Leads to: ${esc(s.goes)}</p>
      <p id="hm-desc" class="hm-desc">${esc(s.detail)}</p>
      <ul class="hm-facts">${s.facts.map((f) => `<li>${esc(f)}</li>`).join('')}</ul>
      ${mission ? `<p class="hm-mission"><strong>Current mission:</strong> ${esc(s.mission.title)}</p>` : ''}
      <div class="hm-actions">
        <a class="btn" href="${s.href}" data-act="enter">Enter</a>
        ${canWalk ? '<button class="btn btn-ghost" type="button" data-act="walk">Walk here</button>' : ''}
        <button class="btn btn-ghost" type="button" data-act="close">Close</button>
      </div>
    </section>`
  document.body.append(root)
  document.body.classList.add('modal-open')
  current = root

  // silent = leaving for another page or walking: no "dismissed" bookkeeping and no focus restore
  function close(silent) {
    document.removeEventListener('keydown', onKey, true)
    root.remove()
    document.body.classList.remove('modal-open')
    current = null
    if (!silent) {
      onClose?.()
      if (opener && opener.focus) opener.focus({ preventScroll: true })
    }
  }

  function onKey(e) {
    if (e.key === 'Escape') {
      e.preventDefault()
      close(false)
    } else if (e.key === 'Tab') {
      const items = [...root.querySelectorAll('button, a[href]')]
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
    if (act === 'enter') {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return
      e.preventDefault()
      close(true)
      return onEnter?.()
    }
    if (act === 'walk') {
      close(true)
      return onWalk?.()
    }
    if (act === 'close' || e.target === root) close(false)
  })

  document.addEventListener('keydown', onKey, true)
  root.querySelector('[data-act=enter]').focus()
}
