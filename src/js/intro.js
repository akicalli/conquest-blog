// Cinematic intro: a full-screen overlay that tells the journey in a few short scenes.
// It plays once on a visitor's first visit to Home. Skip, Replay, keyboard and reduced-motion are supported.
import '../styles/intro.css'
import { site, gwa, ojt } from '../data/site.js'
import { posts } from '../data/posts.js'
import { esc } from './utils.js'

const KEY = 'conquest-intro-v1' // separate from the XP save (conquest-save-v1)
const SCENE_MS = 3200

const prefersReducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

function hasSeen() {
  try {
    return localStorage.getItem(KEY) === '1'
  } catch {
    return false
  }
}

function markSeen() {
  try {
    localStorage.setItem(KEY, '1')
  } catch {
    // Storage blocked: the intro will simply play again on the next visit.
  }
}

// Every line comes from the site's own data, so the intro always matches the real content.
function buildScenes() {
  const years = [1, 2, 3, 4].map((n) => {
    const post = posts.find((p) => p.slug === `year-${n}`)
    const topics = post.tags.slice(1, 4).join(' · ')
    const marks =
      n < 4 ? `GWA ${gwa[(n - 1) * 2].value.toFixed(2)}% / ${gwa[(n - 1) * 2 + 1].value.toFixed(2)}%` : 'Thesis leader · in progress'
    return { type: 'text', kicker: post.chapter, title: post.tags[0], lines: [topics, marks] }
  })

  return [
    { type: 'text', kicker: '[ SYSTEM ]', title: 'A new Hunter has been detected.' },
    { type: 'hero', ms: 5600, kicker: 'Hunter identified', title: site.author, lines: ['BS Computer Science', 'AISAT College of Dasmariñas'] },
    ...years,
    { type: 'text', kicker: 'OJT', title: `${ojt['Total hours']} hours`, lines: [ojt.Company, ojt.Dates] },
    { type: 'final', kicker: 'Chapter unlocked', title: site.title, lines: [site.tagline] },
  ]
}

function sceneHtml(scene) {
  const image =
    scene.type === 'hero'
      ? `<div class="flip" role="img" aria-label="A card that flips from an anime-style portrait to a real photo of Dave">
           <div class="flip-inner">
             <img class="flip-face flip-front" src="/assets/about/dave-anime.webp" alt="" width="560" height="679" />
             <img class="flip-face flip-back" src="/assets/about/dave-real.webp" alt="" width="560" height="679" />
           </div>
         </div>`
      : ''
  const lines = (scene.lines || []).map((l) => `<p class="intro-line">${esc(l)}</p>`).join('')
  const actions =
    scene.type === 'final'
      ? `<div class="intro-actions">
           <a class="btn" href="/index.html">Enter the Sanctuary</a>
           <a class="btn btn-ghost" href="/post.html?slug=year-1">Read the Journey</a>
           
         </div>`
      : ''
  return `
    <div class="intro-scene intro-${scene.type}">
      ${image}
      <p class="intro-kicker">${esc(scene.kicker)}</p>
      <h2 class="intro-title">${esc(scene.title)}</h2>
      ${lines}
      ${actions}
    </div>`
}

let active = null

export function playIntro() {
  if (active) return
  const scenes = buildScenes()
  const opener = document.activeElement
  let index = 0
  let timer = null
  let flipTimer = null

  const root = document.createElement('div')
  root.className = 'intro'
  root.setAttribute('role', 'dialog')
  root.setAttribute('aria-modal', 'true')
  root.setAttribute('aria-label', 'Project: Conquest introduction')
  root.innerHTML = `
    <div class="intro-scan" aria-hidden="true"></div>
    <button class="intro-skip" type="button" data-act="skip">Skip intro</button>
    <div class="intro-stage" aria-live="polite"></div>
    <div class="intro-bar">
      <button class="btn btn-ghost intro-back" type="button" data-act="back">Back</button>
      <span class="intro-dots" aria-hidden="true">${scenes.map(() => '<i></i>').join('')}</span>
      <button class="btn intro-next" type="button" data-act="next">Next</button>
    </div>`
  document.body.append(root)
  document.body.classList.add('intro-open')
  active = root

  const stage = root.querySelector('.intro-stage')
  const dots = [...root.querySelectorAll('.intro-dots i')]
  const back = root.querySelector('.intro-back')
  const next = root.querySelector('.intro-next')
  const last = scenes.length - 1

  function schedule() {
    clearTimeout(timer)
    // No auto-advance for reduced motion, or on the final scene (it holds the buttons).
    if (prefersReducedMotion() || index === last) return
    timer = setTimeout(() => show(index + 1), scenes[index].ms || SCENE_MS)
  }

  function show(n) {
    index = Math.max(0, Math.min(last, n))
    stage.innerHTML = sceneHtml(scenes[index])
    clearTimeout(flipTimer)
    // The hero scene flips the anime portrait over to the real photo after a moment.
    if (scenes[index].type === 'hero') flipTimer = setTimeout(flipCard, 1500)
    dots.forEach((d, k) => d.classList.toggle('on', k <= index))
    back.disabled = index === 0
    next.hidden = index === last
    if (index === last) root.querySelector('.intro-actions .btn')?.focus()
    schedule()
  }

  function flipCard() {
    const card = stage.querySelector('.flip')
    if (!card) return
    card.classList.add('flipped')
    const kicker = stage.querySelector('.intro-kicker')
    if (kicker) {
      kicker.textContent = 'Identity verified'
      kicker.classList.add('verified')
    }
  }

  function close() {
    clearTimeout(timer)
    clearTimeout(flipTimer)
    markSeen()
    document.removeEventListener('keydown', onKey, true)
    root.remove()
    document.body.classList.remove('intro-open')
    active = null
    window.dispatchEvent(new CustomEvent('conquest:intro-closed'))
    if (opener && opener.focus) opener.focus()
  }

  function onKey(e) {
    if (e.key === 'Escape') {
      e.preventDefault()
      close()
    } else if (e.key === 'ArrowRight') {
      show(index + 1)
    } else if (e.key === 'ArrowLeft') {
      show(index - 1)
    } else if (e.key === 'Tab') {
      // Keep keyboard focus inside the overlay.
      const items = [...root.querySelectorAll('button:not(:disabled):not([hidden]), a[href]')]
      if (!items.length) return
      const first = items[0]
      const end = items[items.length - 1]
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault()
        end.focus()
      } else if (!e.shiftKey && document.activeElement === end) {
        e.preventDefault()
        first.focus()
      }
    }
  }

  root.addEventListener('click', (e) => {
    const act = e.target.closest('[data-act]')?.dataset.act
    if (act === 'skip' || act === 'close') return close()
    if (act === 'next') return show(index + 1)
    if (act === 'back') return show(index - 1)
    const card = e.target.closest('.flip')
    if (card) return card.classList.toggle('flipped') // tap the card to flip it by hand
    const link = e.target.closest('a')
    if (link) {
      markSeen()
      // On the home page the hub is already behind the intro, so just close it.
      if (link.getAttribute('href') === '/index.html' && document.body.dataset.page === 'hub') {
        e.preventDefault()
        close()
      }
      return
    }
    if (e.target.closest('.intro-stage') && index < last) show(index + 1) // tap a scene to advance
  })

  document.addEventListener('keydown', onKey, true)
  show(0)
  next.focus()
}

// Plays only if the visitor has not seen it before.
export function maybeStartIntro() {
  if (!hasSeen()) playIntro()
}
