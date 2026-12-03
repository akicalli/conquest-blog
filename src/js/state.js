// Reading progress, XP, ranks and achievements.
// Only the list of chapters you have read is stored; XP, rank and achievements are calculated from it.
import { posts } from '../data/posts.js'

const KEY = 'conquest-save-v1'
export const XP_PER_POST = 50

export const RANKS = [
  { name: 'E-Rank', min: 0 },
  { name: 'D-Rank', min: 100 },
  { name: 'C-Rank', min: 225 },
  { name: 'B-Rank', min: 350 },
  { name: 'A-Rank', min: 500 },
  { name: 'S-Rank', min: 675 },
]

const slugsOf = (category) => posts.filter((p) => p.category === category).map((p) => p.slug)
const hasAll = (read, slugs) => slugs.every((s) => read.includes(s))

export const achievements = [
  { id: 'first-blood', name: 'First Blood', desc: 'Clear your first chapter.', xp: 25, test: (r) => r.length >= 1 },
  { id: 'year-cleared', name: 'Year Cleared', desc: 'Read all four year chapters.', xp: 50, test: (r) => hasAll(r, slugsOf('journey')) },
  { id: 'worker-bee', name: 'Worker Bee', desc: 'Read all four OJT chapters.', xp: 50, test: (r) => hasAll(r, slugsOf('ojt')) },
  { id: 'conqueror', name: 'Conqueror', desc: 'Clear every chapter on the site.', xp: 100, test: (r) => hasAll(r, posts.map((p) => p.slug)) },
]

export const MAX_XP = posts.length * XP_PER_POST + achievements.reduce((n, a) => n + a.xp, 0)

// Keep only known chapters, once each. Protects against edited or broken save data.
function sanitize(data) {
  const valid = new Set(posts.map((p) => p.slug))
  const read = Array.isArray(data?.read) ? [...new Set(data.read.filter((s) => valid.has(s)))] : []
  return { read }
}

function load() {
  try {
    const raw = localStorage.getItem(KEY)
    return sanitize(raw ? JSON.parse(raw) : null)
  } catch {
    return { read: [] }
  }
}

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    // Storage can be blocked (private mode); the site still works without saving.
  }
}

function emit() {
  window.dispatchEvent(new CustomEvent('conquest:update'))
}

let state = load()

export const isRead = (slug) => state.read.includes(slug)
export const unlocked = (read = state.read) => achievements.filter((a) => a.test(read))
export const getXp = (read = state.read) => read.length * XP_PER_POST + unlocked(read).reduce((n, a) => n + a.xp, 0)

export function getRank(xp = getXp()) {
  let rank = RANKS[0]
  for (const r of RANKS) if (xp >= r.min) rank = r
  return { rank, next: RANKS[RANKS.indexOf(rank) + 1] }
}

// Returns null if the chapter was already cleared (no repeat XP), otherwise what was gained.
export function markRead(slug) {
  if (isRead(slug)) return null
  const beforeIds = unlocked().map((a) => a.id)
  const beforeXp = getXp()
  state = { read: [...state.read, slug] }
  save()
  emit()
  return { gained: getXp() - beforeXp, newly: unlocked().filter((a) => !beforeIds.includes(a.id)) }
}

export function exportSave() {
  return JSON.stringify({ game: 'project-conquest', version: 1, read: state.read }, null, 2)
}

export function importSave(text) {
  try {
    const data = JSON.parse(text)
    if (data?.game !== 'project-conquest') return false
    state = sanitize(data)
    save()
    emit()
    return true
  } catch {
    return false
  }
}

export function resetSave() {
  state = { read: [] }
  save()
  emit()
}
