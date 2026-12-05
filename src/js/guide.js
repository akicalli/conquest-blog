// Mission guide: which stations the visitor has opened and what to do next.
// Saved in the browser under its own key (conquest-guide-v1), separate from the XP save.
const KEY = 'conquest-guide-v1'

// The suggested order of the walkthrough
export const MISSIONS = ['archive', 'training', 'forge', 'throne', 'monument', 'gate']

const PAGES = { '/journey': 'archive', '/ojt': 'training', '/projects': 'forge', '/about': 'throne', '/contact': 'gate' }

// Which station a page belongs to (a chapter counts for the station that holds it).
export function stationIdFor(loc = window.location) {
  const path = loc.pathname.replace(/\.html$/, '')
  if (PAGES[path]) return PAGES[path]
  if (path === '/post') {
    const slug = new URLSearchParams(loc.search).get('slug') || ''
    if (slug === 'final-reflection') return 'monument'
    if (slug.startsWith('year-')) return 'archive'
    if (slug.startsWith('ojt-')) return 'training'
  }
  return null
}

// Keep only known station ids, once each. Protects against edited or broken saved data.
function sanitize(data) {
  const ok = (list) => (Array.isArray(list) ? [...new Set(list.filter((id) => MISSIONS.includes(id)))] : [])
  return { visited: ok(data?.visited), fresh: ok(data?.fresh), hidden: data?.hidden === true }
}

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    return sanitize(raw ? JSON.parse(raw) : null)
  } catch {
    return sanitize(null)
  }
}

let state = load()

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    // Storage blocked: the guide still works for this visit.
  }
  window.dispatchEvent(new CustomEvent('conquest:guide'))
}

export const isVisited = (id) => state.visited.includes(id)
export const nextMissionId = () => MISSIONS.find((id) => !state.visited.includes(id)) || null
export const progress = () => ({ done: state.visited.length, total: MISSIONS.length })
export const isGuideHidden = () => state.hidden

export function markVisited(id) {
  if (!id || !MISSIONS.includes(id) || isVisited(id)) return
  state = { ...state, visited: [...state.visited, id], fresh: [...state.fresh, id] }
  save()
}

// Runs on every page: opening a station's page completes its mission, even if you got there from the menu.
export function markVisitedFromLocation() {
  markVisited(stationIdFor())
}

// Missions completed since the hub was last shown (used for the "Mission complete" message).
export function takeFresh() {
  const list = state.fresh
  if (list.length) {
    state = { ...state, fresh: [] }
    save()
  }
  return list
}

export function setGuideHidden(hidden) {
  state = { ...state, hidden: !!hidden }
  save()
}

export function resetGuide() {
  state = { visited: [], fresh: [], hidden: false }
  save()
}
