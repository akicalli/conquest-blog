// Draws the isometric room: walls, floor, window, banner, and the six stations.
import { N, TW, TH, OX, OY, WALL_H, toScreen, P, cuboid, quadL, quadR, flat } from './iso.js'
import { esc } from '../utils.js'

// ---- Station artwork (drawn around the cell centre, floor level = 0) ----
const throne = () => `
  <ellipse class="aura" cx="0" cy="-72" rx="64" ry="74"/>
  ${cuboid({ w: 1.7, d: 1.7, h: 10, c: '#254f69' })}
  ${cuboid({ w: 0.8, d: 0.18, h: 76, y: -0.31, z: 10, c: '#3889d8' })}
  ${cuboid({ w: 0.8, d: 0.8, h: 24, z: 10, c: '#3889d8' })}
  ${cuboid({ w: 0.14, d: 0.7, h: 20, x: -0.45, z: 34, c: '#2d72b3' })}
  ${cuboid({ w: 0.14, d: 0.7, h: 20, x: 0.45, z: 34, c: '#2d72b3' })}
  <polygon class="gem" points="${P(0, -0.2, 100)} ${P(0.12, -0.2, 88)} ${P(0, -0.2, 78)} ${P(-0.12, -0.2, 88)}"/>`

const archive = () => {
  const books = [0, 1, 2]
    .map((r) =>
      [0, 1, 2, 3, 4, 5]
        .map((k) => quadL(-0.5 + k * 0.165, -0.5 + k * 0.165 + 0.125, 0.3, 12 + r * 30, 12 + r * 30 + 22, `book b${(r + k) % 4}`))
        .join('')
    )
    .join('')
  return `
  ${cuboid({ w: 1.15, d: 0.6, h: 108, c: '#29557c' })}
  ${books}
  ${quadR(0.575, -0.22, 0.22, 20, 60, 'lamp')}
  <circle class="orb" cx="${P(0, 0, 124).split(',')[0]}" cy="${P(0, 0, 124).split(',')[1]}" r="9"/>`
}

const training = () => `
  ${flat(-0.95, -0.95, 0.95, 0.95, 0, 'mat')}
  ${cuboid({ w: 0.16, d: 0.16, h: 66, c: '#6b4a2e' })}
  ${cuboid({ w: 0.8, d: 0.12, h: 8, z: 44, c: '#8a5d38' })}
  <circle class="dummy-head" cx="0" cy="-78" r="11"/>
  ${cuboid({ w: 0.6, d: 0.14, h: 34, x: 0.62, y: 0.5, c: '#4a3a2e' })}
  <polygon class="blade" points="${P(0.62, 0.58, 34)} ${P(0.62, 0.58, 74)} ${P(0.62, 0.52, 34)}"/>`

const forge = () => `
  ${cuboid({ w: 0.3, d: 0.3, h: 44, z: 58, x: -0.24, y: -0.16, c: '#263141' })}
  ${cuboid({ w: 1, d: 0.85, h: 58, y: -0.05, c: '#343c50' })}
  ${quadL(-0.32, 0.32, 0.375, 6, 36, 'mouth')}
  <polygon class="flame" points="${P(-0.2, 0.38, 8)} ${P(-0.08, 0.38, 36)} ${P(0, 0.38, 20)} ${P(0.1, 0.38, 42)} ${P(0.2, 0.38, 8)}"/>
  ${cuboid({ w: 0.55, d: 0.32, h: 22, x: 0.1, y: 0.78, c: '#4f5e6c' })}
  ${cuboid({ w: 0.34, d: 0.18, h: 8, z: 22, x: 0.18, y: 0.78, c: '#637787' })}
  <circle class="ember e1" cx="-4" cy="-30" r="2.4"/><circle class="ember e2" cx="8" cy="-34" r="2"/>
  <circle class="ember e3" cx="-12" cy="-28" r="1.8"/><circle class="ember e4" cx="14" cy="-30" r="2.2"/>
  <circle class="ember e5" cx="2" cy="-36" r="1.6"/>`

const gate = () => `
  ${cuboid({ w: 0.3, d: 0.3, h: 106, y: -0.62, c: '#315c79' })}
  ${quadR(0.17, -0.46, 0.46, 0, 100, 'portal')}
  <polygon class="portal-ring r1" points="${P(0.17, -0.34, 12)} ${P(0.17, 0.34, 12)} ${P(0.17, 0.34, 88)} ${P(0.17, -0.34, 88)}"/>
  <polygon class="portal-ring r2" points="${P(0.17, -0.22, 26)} ${P(0.17, 0.22, 26)} ${P(0.17, 0.22, 72)} ${P(0.17, -0.22, 72)}"/>
  ${cuboid({ w: 0.3, d: 0.3, h: 106, y: 0.62, c: '#315c79' })}
  ${cuboid({ w: 0.3, d: 1.54, h: 20, z: 106, c: '#3a79a5' })}`

const monument = () => `
  <ellipse class="aura" cx="0" cy="-84" rx="40" ry="94"/>
  ${cuboid({ w: 0.95, d: 0.95, h: 12, c: '#254f69' })}
  ${cuboid({ w: 0.44, d: 0.44, h: 112, z: 12, c: '#366d8c' })}
  <polygon class="tip-l" points="${P(-0.22, 0.22, 124)} ${P(0.22, 0.22, 124)} ${P(0, 0, 160)}"/>
  <polygon class="tip-r" points="${P(0.22, 0.22, 124)} ${P(0.22, -0.22, 124)} ${P(0, 0, 160)}"/>
  ${quadR(0.222, -0.06, 0.06, 28, 104, 'rune')}
  ${quadL(-0.06, 0.06, 0.222, 40, 98, 'rune')}`

export const STATIONS = [
  { id: 'throne', name: 'The Throne', href: '/about.html', goes: 'About', blurb: 'Who I am, my skills and my achievements.', gx: 1, gy: 1, stand: { x: 2, y: 2 }, label: { dx: 0, dy: 66 }, top: -148, mission: { title: 'Approach the Throne', goal: 'Meet the Hunter behind the blog.' }, detail: 'Meet the Hunter behind the blog: who I am, where I study, my skills and my achievements. You can also flip between my anime-style portrait and a real photo.', facts: ['BS Computer Science at AISAT College of Dasmariñas', 'Skills: Laravel, PHP, JavaScript, Java, Python, Visual Basic', 'Dean’s Lister from 1st year 2nd semester to 3rd year'], art: throne },
  { id: 'archive', name: 'The Archive', href: '/journey.html', goes: 'Journey', blurb: 'The four year chapters of my course, from 1st year to 4th year.', gx: 1, gy: 4, stand: { x: 2, y: 4 }, label: { dx: 0, dy: 46 }, top: -136, mission: { title: 'Visit the Archive', goal: 'Read how the four years went.' }, detail: 'Four chapters, one for every year of my course, from 1st year to 4th year, plus my GWA for each semester.', facts: ['Chapter 1: The Awakening', 'Chapter 2: Mastering Time', 'Chapter 3: Holding the Line', 'Chapter 4: The Final Gate'], art: archive },
  { id: 'monument', name: 'The Monument', href: '/post.html?slug=final-reflection', goes: 'Final Reflection', blurb: 'A look back at everything I learned.', gx: 1, gy: 7, stand: { x: 2, y: 7 }, label: { dx: 0, dy: 46 }, top: -196, mission: { title: 'Read the Monument', goal: 'Take in the final reflection.' }, detail: 'My final reflection: how I changed from 1st year to OJT, the three lessons I am taking with me, and a message for you.', facts: ['Do it, even while scared', 'Ready is a decision', 'Everything starts with small things'], art: monument },
  { id: 'training', name: 'Training Yard', href: '/ojt.html', goes: 'OJT', blurb: '500 hours of on-the-job training at Helpline Management Corp.', gx: 4, gy: 1, stand: { x: 4, y: 2 }, label: { dx: -78, dy: 52 }, top: -130, mission: { title: 'Train at the Training Yard', goal: 'See what 500 hours of OJT taught me.' }, detail: '500 hours of on-the-job training at Helpline Management Corp., told in four chapters.', facts: ['Day one and learning Laravel', 'Building the Financial Report system', 'Mistakes, feedback and growth', 'What I took away from 500 hours'], art: training },
  { id: 'forge', name: 'The Forge', href: '/projects.html', goes: 'Projects', blurb: 'The systems and projects I built along the way.', gx: 7, gy: 1, stand: { x: 7, y: 2 }, label: { dx: 0, dy: 62 }, top: -138, mission: { title: 'Inspect the Forge', goal: 'See the systems I built.' }, detail: 'The systems and projects I built along the way, with the tech I used and my role in each.', facts: ['Financial Report (POS system)', 'PASIJODA pickup stop optimization thesis', 'Visual Basic game', 'Motherboard replica'], art: forge },
  { id: 'gate', name: 'The Gate', href: '/contact.html', goes: 'Contact', blurb: 'Send me a message or find me online.', gx: 7, gy: 4, stand: { x: 6, y: 4 }, label: { dx: 0, dy: 46 }, top: -160, mission: { title: 'Open the Gate', goal: 'Send me a message.' }, detail: 'Get in touch: my email and social links, plus a message form.', facts: ['Email', 'GitHub', 'Instagram and Facebook', 'A message form'], art: gate },
]

function stationMarkup(s) {
  const c = toScreen(s.gx + 0.5, s.gy + 0.5)
  return `
    <a class="station" data-id="${s.id}" href="${s.href}" transform="translate(${c.x},${c.y})" aria-label="${esc(s.name)}: ${esc(s.blurb)}">
      <ellipse class="hit" cx="0" cy="-26" rx="58" ry="46"/>
      <g class="lift">
        ${s.art()}
      </g>
    </a>`
}

// Name plates sit in their own layer above everything, so no object can hide them.
function labelsMarkup() {
  return STATIONS.map((s) => {
    const c = toScreen(s.gx + 0.5, s.gy + 0.5)
    const w = Math.round(s.name.length * 8.2 + 24)
    return `<g class="label" data-for="${s.id}" transform="translate(${c.x + s.label.dx},${c.y + s.label.dy})">
      <rect x="${-w / 2}" y="-14" width="${w}" height="23" rx="11.5"/>
      <text y="2" text-anchor="middle">${esc(s.name)}</text>
      <g class="vcheck" transform="translate(${w / 2 + 12},-2)"><circle r="8"/><path d="M-3.6,0 l2.6,2.8 l4.8,-5.4"/></g>
    </g>`
  }).join('')
}

// ---- Floor ----
function floorMarkup() {
  let tiles = ''
  for (let i = 0; i < N; i++) {
    for (let j = 0; j < N; j++) {
      const a = toScreen(i, j)
      const b = toScreen(i + 1, j)
      const c = toScreen(i + 1, j + 1)
      const d = toScreen(i, j + 1)
      const edge = i === 0 || j === 0 || i === N - 1 || j === N - 1
      tiles += `<polygon class="tile t${(i + j) % 2}${edge ? ' edge' : ''}" points="${a.x},${a.y} ${b.x},${b.y} ${c.x},${c.y} ${d.x},${d.y}"/>`
    }
  }
  const L = toScreen(0, N)
  const B = toScreen(N, N)
  const R = toScreen(N, 0)
  const T = toScreen(0, 0)
  return `
    <polygon class="slab-l" points="${L.x},${L.y} ${B.x},${B.y} ${B.x},${B.y + 20} ${L.x},${L.y + 20}"/>
    <polygon class="slab-r" points="${B.x},${B.y} ${R.x},${R.y} ${R.x},${R.y + 20} ${B.x},${B.y + 20}"/>
    ${tiles}
    <ellipse class="rune-ring" cx="${OX}" cy="${OY + (N * TH) / 2}" rx="176" ry="88"/>
    <ellipse class="rune-ring inner" cx="${OX}" cy="${OY + (N * TH) / 2}" rx="118" ry="59"/>
    <polygon class="floor-edge" points="${T.x},${T.y} ${R.x},${R.y} ${B.x},${B.y} ${L.x},${L.y}"/>`
}

// ---- Walls (drawn in wall-local coordinates, then skewed onto the wall plane) ----
function wallsMarkup() {
  const half = (N * TW) / 2
  const T = toScreen(0, 0)
  const L = toScreen(0, N)
  return `
    <g transform="matrix(1 0.5 0 1 ${T.x} ${T.y})">
      <rect class="wall wall-r" x="0" y="${-WALL_H}" width="${half}" height="${WALL_H}"/>
      <rect class="trim" x="0" y="-14" width="${half}" height="14"/>
      <rect class="trim top" x="0" y="${-WALL_H}" width="${half}" height="8"/>
      <rect class="window-sky" x="176" y="-132" width="124" height="84" rx="6"/>
      <circle class="moon" cx="262" cy="-100" r="15"/>
      <circle class="star s1" cx="196" cy="-116" r="1.8"/><circle class="star s2" cx="222" cy="-90" r="1.4"/>
      <circle class="star s3" cx="244" cy="-122" r="1.6"/><circle class="star s4" cx="205" cy="-70" r="1.5"/>
      <circle class="star s5" cx="284" cy="-66" r="1.4"/>
      <rect class="window-frame" x="176" y="-132" width="124" height="84" rx="6"/>
      <line class="window-bar" x1="238" y1="-132" x2="238" y2="-48"/><line class="window-bar" x1="176" y1="-90" x2="300" y2="-90"/>
      <rect class="sill" x="170" y="-48" width="136" height="8" rx="3"/>
      <path class="torch-bracket" d="M70,-70 h12 v14 h-12 z"/><ellipse class="torch-flame" cx="76" cy="-82" rx="6" ry="11"/>
      <path class="torch-bracket" d="M366,-70 h12 v14 h-12 z"/><ellipse class="torch-flame f2" cx="372" cy="-82" rx="6" ry="11"/>
    </g>
    <g transform="matrix(1 -0.5 0 1 ${L.x} ${L.y})">
      <rect class="wall wall-l" x="0" y="${-WALL_H}" width="${half}" height="${WALL_H}"/>
      <rect class="trim" x="0" y="-14" width="${half}" height="14"/>
      <rect class="trim top" x="0" y="${-WALL_H}" width="${half}" height="8"/>
      <rect class="banner" x="284" y="-146" width="112" height="92" rx="4"/>
      <path class="banner-tail" d="M284,-54 h112 l-56,22 z"/>
      <text class="banner-text" x="340" y="-116" text-anchor="middle">PROJECT</text>
      <text class="banner-text big" x="340" y="-92" text-anchor="middle">CONQUEST</text>
      <rect class="banner-rule" x="304" y="-78" width="72" height="2"/>
      <path class="torch-bracket" d="M60,-70 h12 v14 h-12 z"/><ellipse class="torch-flame f3" cx="66" cy="-82" rx="6" ry="11"/>
      <path class="torch-bracket" d="M196,-70 h12 v14 h-12 z"/><ellipse class="torch-flame f4" cx="202" cy="-82" rx="6" ry="11"/>
    </g>`
}

// ---- Light beam from the window with drifting dust ----
function beamMarkup() {
  const a = toScreen(3.6, 0)
  const b = toScreen(6.1, 0)
  const c = toScreen(7.6, 5.2)
  const d = toScreen(5.1, 5.2)
  let motes = ''
  for (let i = 0; i < 9; i++) {
    const p = toScreen(4.4 + (i % 3) * 0.9 + i * 0.12, 0.8 + (i % 4) * 1.1)
    motes += `<circle class="mote m${i % 3}" cx="${p.x}" cy="${p.y - 30 - (i % 3) * 16}" r="${1.4 + (i % 2) * 0.6}"/>`
  }
  return `<polygon class="beam" points="${a.x},${a.y - 30} ${b.x},${b.y - 30} ${c.x},${c.y} ${d.x},${d.y}"/><g class="dust" id="hub-dust">${motes}</g>`
}

export function sceneMarkup() {
  return `
    <defs>
      <linearGradient id="g-wall-r" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#143549"/><stop offset="1" stop-color="#1a435f"/></linearGradient>
      <linearGradient id="g-wall-l" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#102b3c"/><stop offset="1" stop-color="#153b53"/></linearGradient>
      <linearGradient id="g-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#091b23"/><stop offset="1" stop-color="#163d67"/></linearGradient>
      <linearGradient id="g-beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fd3ff" stop-opacity="0.2"/><stop offset="1" stop-color="#8fd3ff" stop-opacity="0"/></linearGradient>
      <linearGradient id="g-portal" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5ee7ff"/><stop offset="1" stop-color="#2d8cff"/></linearGradient>
    </defs>
    <g class="wall-layer">${wallsMarkup()}</g>
    <g class="floor-layer">${floorMarkup()}</g>
    <polygon class="floor-hit" id="hub-hit" points="${toScreen(0, 0).x},${toScreen(0, 0).y} ${toScreen(N, 0).x},${toScreen(N, 0).y} ${toScreen(N, N).x},${toScreen(N, N).y} ${toScreen(0, N).x},${toScreen(0, N).y}"/>
    <polygon class="tile-hover" id="hub-hover" points="0,0" hidden/>
    <g class="beam-layer">${beamMarkup()}</g>
    <g id="hub-trail"></g>
    <g id="hub-fx-floor"></g>
    <g id="hub-ents">${[...STATIONS].sort((a, b) => a.gx + a.gy - (b.gx + b.gy)).map(stationMarkup).join('')}</g>
    <g id="hub-labels">${labelsMarkup()}</g>
    <g id="hub-guide"></g>
    <g id="hub-fx-top"></g>`
}
