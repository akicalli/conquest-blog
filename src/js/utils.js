// Small helpers shared by the page modules.
import { isRead, XP_PER_POST } from './state.js'

// Turns text into safe HTML text.
export function esc(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
}

export function postUrl(slug) {
  return `/post.html?slug=${encodeURIComponent(slug)}`
}

// Estimated reading time (about 200 words per minute).
export function readMins(post) {
  const text = post.body.map((b) => [b.h || '', b.p || '', ...(b.list || [])].join(' ')).join(' ')
  return Math.max(1, Math.round(text.split(/\s+/).length / 200))
}

export function tagList(tags) {
  return `<div class="tags">${tags.map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div>`
}

// The card footer: whether the chapter is cleared, and a cue that the whole card opens it.
function cardFoot(post) {
  const done = isRead(post.slug)
  return `<div class="card-foot">
        <span class="card-status${done ? ' is-done' : ''}">${done ? '\u2714 Cleared' : `+${XP_PER_POST} XP`}</span>
        <span class="card-cue" aria-hidden="true">Read chapter \u2192</span>
      </div>`
}

// One post preview card, used on the Journey and OJT pages. The whole card is clickable.
export function postCard(post) {
  return `
    <article class="card">
      <p class="card-kicker">${esc(post.chapter)}</p>
      <h3><a href="${postUrl(post.slug)}">${esc(post.title)}</a></h3>
      <p>${esc(post.excerpt)}</p>
      ${tagList(post.tags)}
      <p class="card-meta">${esc(post.period)} \u00b7 ${readMins(post)} min read</p>
      ${cardFoot(post)}
    </article>`
}
