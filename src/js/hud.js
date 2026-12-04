// The "System" HUD: rank button in the navbar, a panel with the quest log and achievements,
// save export/import/reset, and the toast messages.
import { posts } from '../data/posts.js'
import { achievements, unlocked, isRead, getXp, getRank, MAX_XP, exportSave, importSave, resetSave } from './state.js'
import { esc, postUrl } from './utils.js'

let btn
let panel
let statusMsg = ''

export function showToast(lines) {
  const list = Array.isArray(lines) ? lines : [lines]
  let box = document.getElementById('toast')
  if (!box) {
    box = document.createElement('div')
    box.id = 'toast'
    box.className = 'toast'
    box.setAttribute('role', 'status')
    box.setAttribute('aria-live', 'polite')
    document.body.append(box)
  }
  box.innerHTML = list.map((l) => `<p>${esc(l)}</p>`).join('')
  box.classList.add('show')
  clearTimeout(showToast.timer)
  showToast.timer = setTimeout(() => box.classList.remove('show'), 4000)
}

function renderButton() {
  const xp = getXp()
  const { rank, next } = getRank(xp)
  const pct = next ? Math.round(((xp - rank.min) / (next.min - rank.min)) * 100) : 100
  btn.setAttribute('aria-label', `Open System Window: ${rank.name}, ${xp} XP`)
  btn.innerHTML = `
    <span class="hud-rank">${rank.name}</span>
    <span class="hud-bar" aria-hidden="true"><i style="width:${pct}%"></i></span>
    <span class="hud-xp">${xp} XP</span>`
}

function renderPanel() {
  const xp = getXp()
  const { rank, next } = getRank(xp)
  const got = new Set(unlocked().map((a) => a.id))

  const quests = posts
    .map((p) => {
      const done = isRead(p.slug)
      return `<li class="${done ? 'done' : ''}"><span aria-hidden="true">${done ? '\u2714' : '\u25cb'}</span><a href="${postUrl(p.slug)}">${esc(p.chapter)}: ${esc(p.title)}</a>${done ? '<span class="sr-only"> (cleared)</span>' : ''}</li>`
    })
    .join('')

  const awards = achievements
    .map((a) => {
      const done = got.has(a.id)
      return `<li class="${done ? 'done' : ''}"><span aria-hidden="true">${done ? '\u2605' : '\u2606'}</span><span><strong>${esc(a.name)}</strong> (+${a.xp} XP)${done ? '<span class="sr-only"> (unlocked)</span>' : ''}<br><small>${esc(a.desc)}</small></span></li>`
    })
    .join('')

  panel.innerHTML = `
    <div class="hud-head">
      <h2>System Window</h2>
      <button class="hud-close" type="button" aria-label="Close">\u2715</button>
    </div>
    <p><strong>${rank.name}</strong> \u00b7 ${xp} / ${MAX_XP} XP${next ? ` \u00b7 next: ${next.name} at ${next.min} XP` : ' \u00b7 max rank reached'}</p>
    <h3>Quest Log</h3>
    <ul class="hud-list">${quests}</ul>
    <h3>Achievements</h3>
    <ul class="hud-list">${awards}</ul>
    <div class="hud-actions">
      <button class="btn btn-ghost" type="button" data-act="export">Export save</button>
      <button class="btn btn-ghost" type="button" data-act="import">Import save</button>
      <button class="btn btn-ghost" type="button" data-act="replay">Replay intro</button>
      <button class="btn btn-ghost" type="button" data-act="reset">Reset</button>
      <input id="hud-file" type="file" accept=".json,application/json" hidden />
    </div>
    <p class="form-status" role="status">${esc(statusMsg)}</p>`
}

function setOpen(open) {
  panel.hidden = !open
  btn.setAttribute('aria-expanded', String(open))
}

function download() {
  const url = URL.createObjectURL(new Blob([exportSave()], { type: 'application/json' }))
  const a = document.createElement('a')
  a.href = url
  a.download = 'conquest-save.json'
  a.click()
  URL.revokeObjectURL(url)
}

export function initHud(header) {
  btn = document.createElement('button')
  btn.type = 'button'
  btn.className = 'hud-btn'
  btn.setAttribute('aria-expanded', 'false')
  btn.setAttribute('aria-controls', 'hud-panel')

  panel = document.createElement('section')
  panel.id = 'hud-panel'
  panel.className = 'hud-panel'
  panel.setAttribute('aria-label', 'System window')
  panel.hidden = true

  header.querySelector('.nav').insertBefore(btn, header.querySelector('.nav-toggle'))
  header.append(panel)

  renderButton()
  renderPanel()

  btn.addEventListener('click', () => setOpen(panel.hidden))

  panel.addEventListener('click', (e) => {
    if (e.target.closest('.hud-close')) return setOpen(false)
    const act = e.target.closest('[data-act]')?.dataset.act
    if (act === 'export') {
      download()
      statusMsg = 'Save exported.'
    } else if (act === 'import') {
      panel.querySelector('#hud-file').click()
      return
    } else if (act === 'replay') {
      setOpen(false)
      import('./intro.js').then((m) => m.playIntro())
      return
    } else if (act === 'reset') {
      if (!confirm('Reset all progress? This cannot be undone.')) return
      resetSave()
      statusMsg = 'Progress reset.'
    } else {
      return
    }
    renderPanel()
  })

  panel.addEventListener('change', async (e) => {
    if (e.target.id !== 'hud-file' || !e.target.files[0]) return
    const text = await e.target.files[0].text()
    statusMsg = importSave(text) ? 'Save imported.' : 'That file is not a valid save.'
    renderPanel()
  })

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !panel.hidden) {
      setOpen(false)
      btn.focus()
    }
  })

  document.addEventListener('click', (e) => {
    if (!panel.hidden && !panel.contains(e.target) && !btn.contains(e.target)) setOpen(false)
  })

  // The mobile menu asks the System Window to close when it opens.
  window.addEventListener('conquest:close-hud', () => setOpen(false))

  // Any change to the save (read a chapter, import, reset) refreshes the HUD.
  window.addEventListener('conquest:update', () => {
    renderButton()
    renderPanel()
  })
}
