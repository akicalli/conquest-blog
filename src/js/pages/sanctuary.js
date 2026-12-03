// The Sanctuary: a clickable illustrated hub drawn as inline SVG.
// Every place links to a page. Cleared chapters summon shadow soldiers; rank makes the realm glow.
import '../../styles/sanctuary.css'
import { posts } from '../../data/posts.js'
import { RANKS, achievements, unlocked, getRank, getXp, isRead } from '../state.js'
import { esc } from '../utils.js'

// Each place is drawn around (0, 0) at ground level; shapes go upward (negative y).
const SPOTS = [
  {
    name: 'The Archive',
    x: 90,
    href: '/journey.html',
    goes: 'Journey',
    blurb: 'The four year chapters of my course, from 1st year to 4th year.',
    art: `<rect class="s-body" x="-28" y="-90" width="56" height="90"/>
          <polygon class="s-body" points="-36,-90 0,-124 36,-90"/>
          <rect class="s-glow" x="-6" y="-66" width="12" height="24" rx="6"/>
          <rect class="s-body" x="-8" y="-20" width="16" height="20"/>`,
  },
  {
    name: 'Training Yard',
    x: 220,
    href: '/ojt.html',
    goes: 'OJT',
    blurb: '500 hours of on-the-job training at Helpline Management Corp.',
    art: `<rect class="s-body" x="-3" y="-62" width="6" height="62"/>
          <rect class="s-body" x="-26" y="-52" width="52" height="7"/>
          <circle class="s-body" cx="0" cy="-70" r="10"/>
          <line class="s-line" x1="40" y1="0" x2="40" y2="-48"/>
          <line class="s-line" x1="30" y1="-38" x2="50" y2="-38"/>`,
  },
  {
    name: 'The Forge',
    x: 350,
    href: '/projects.html',
    goes: 'Projects',
    blurb: 'The systems and projects I built along the way.',
    art: `<rect class="s-body" x="-36" y="-52" width="72" height="52"/>
          <polygon class="s-body" points="-44,-52 0,-82 44,-52"/>
          <rect class="s-body" x="18" y="-92" width="13" height="30"/>
          <circle class="s-fire" cx="0" cy="-22" r="11"/>`,
  },
  {
    name: 'The Throne',
    x: 480,
    href: '/about.html',
    goes: 'About',
    blurb: 'Who I am, my skills and my achievements.',
    art: `<circle class="aura" cy="-48" r="56"/>
          <rect class="s-body" x="-36" y="-12" width="72" height="12"/>
          <rect class="s-body" x="-18" y="-80" width="36" height="68" rx="8"/>
          <rect class="s-body" x="-24" y="-34" width="48" height="22"/>
          <rect class="s-body" x="-30" y="-46" width="8" height="34"/>
          <rect class="s-body" x="22" y="-46" width="8" height="34"/>`,
  },
  {
    name: 'The Gate',
    x: 610,
    href: '/contact.html',
    goes: 'Contact',
    blurb: 'Send me a message or find me online.',
    art: `<ellipse class="s-portal" cx="0" cy="-42" rx="22" ry="44"/>
          <rect class="s-body" x="-36" y="-84" width="14" height="84"/>
          <rect class="s-body" x="22" y="-84" width="14" height="84"/>
          <path class="s-arch" d="M-29,-84 A29,29 0 0 1 29,-84"/>`,
  },
  {
    name: 'The Monument',
    x: 735,
    href: '/post.html?slug=final-reflection',
    goes: 'Final Reflection',
    blurb: 'A look back at everything I learned.',
    art: `<polygon class="s-body" points="-16,0 -11,-112 0,-130 11,-112 16,0"/>
          <line class="s-rune" x1="0" y1="-98" x2="0" y2="-34"/>`,
  },
]

function stars() {
  let out = ''
  for (let i = 0; i < 32; i++) {
    const x = (i * 97 + 23) % 800
    const y = ((i * 53) % 190) + 12
    const r = 1 + (i % 3) * 0.5
    out += `<circle class="star" cx="${x}" cy="${y}" r="${r}" style="animation-delay:${(i % 7) * 0.45}s"/>`
  }
  return out
}

function soldiers(count) {
  const n = posts.length
  const step = 640 / (n - 1)
  return posts
    .map((p, i) => {
      const x = Math.round(80 + i * step)
      if (!isRead(p.slug)) return `<ellipse class="slot" cx="${x}" cy="432" rx="15" ry="4"/>`
      return `<g transform="translate(${x},432)">
          <title>${esc(p.chapter)}: ${esc(p.title)}</title>
          <path class="soldier" d="M-11,0 L-9,-34 Q0,-41 9,-34 L11,0 Z"/>
          <circle class="soldier" cx="0" cy="-45" r="8"/>
          <circle class="soldier-eye" cx="-3" cy="-46" r="1.6"/>
          <circle class="soldier-eye" cx="3" cy="-46" r="1.6"/>
        </g>`
    })
    .join('')
}

function scene(rankIndex) {
  const aura = (0.12 + rankIndex * 0.16).toFixed(2)
  const places = SPOTS.map(
    (s) => `
      <a class="spot" href="${s.href}" aria-label="${esc(s.name)}: ${esc(s.blurb)}">
        <g transform="translate(${s.x},340)">
          ${s.art}
          <rect class="hit" x="-48" y="-136" width="96" height="176"/>
          <text class="spot-label" y="30" text-anchor="middle">${esc(s.name)}</text>
        </g>
      </a>`
  ).join('')

  return `
    <svg class="scene" viewBox="0 0 800 460" role="group" aria-label="The Sanctuary, an illustrated night scene. Each place is a link to a section of the site." style="--aura:${aura}">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#0a0a22"/>
          <stop offset="1" stop-color="#241552"/>
        </linearGradient>
      </defs>
      <rect width="800" height="460" fill="url(#sky)"/>
      ${stars()}
      <circle class="moon-glow" cx="690" cy="72" r="66"/>
      <circle cx="690" cy="72" r="30" fill="#e3e8ff"/>
      <polygon class="mountains" points="0,332 90,252 170,310 270,222 380,320 480,242 590,314 700,236 800,322 800,345 0,345"/>
      <rect class="ground" y="340" width="800" height="120"/>
      <line class="horizon" x1="0" y1="340" x2="800" y2="340"/>
      ${places}
      ${soldiers()}
    </svg>`
}

function live() {
  const { rank } = getRank()
  const cleared = posts.filter((p) => isRead(p.slug)).length
  return `
    <div class="scene-wrap">${scene(RANKS.indexOf(rank))}</div>
    <p class="scene-note">Clear chapters to summon shadow soldiers. Your rank makes the realm glow brighter.</p>
    <div class="stats" aria-label="Sanctuary status">
      <div class="stat"><strong>${rank.name}</strong><span>${getXp()} XP</span></div>
      <div class="stat"><strong>${cleared} / ${posts.length}</strong><span>Chapters cleared</span></div>
      <div class="stat"><strong>${unlocked().length} / ${achievements.length}</strong><span>Achievements</span></div>
    </div>`
}

export default function sanctuary(main) {
  const cards = SPOTS.map(
    (s) => `
      <article class="card">
        <h3><a href="${s.href}">${esc(s.name)}</a></h3>
        <p>${esc(s.blurb)}</p>
        <p class="card-meta">Leads to: ${esc(s.goes)}</p>
      </article>`
  ).join('')

  main.innerHTML = `
    <section class="section">
      <h1>The Sanctuary</h1>
      <p class="lead">My shadow realm. Every place here leads to a part of my journey.</p>
      <div id="sanctuary-live">${live()}</div>
    </section>
    <section class="section">
      <h2>Places</h2>
      <div class="grid">${cards}</div>
    </section>`

  // Refresh the scene when progress changes (read a chapter, import or reset a save).
  const root = main.querySelector('#sanctuary-live')
  window.addEventListener('conquest:update', () => {
    root.innerHTML = live()
  })
}
