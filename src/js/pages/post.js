// One template for every post: post.html?slug=year-1
import { posts } from '../../data/posts.js'
import { esc, readMins, postUrl, tagList } from '../utils.js'
import { setActiveNav } from '../layout.js'
import { trackReading } from '../reading.js'

function renderBlock(b) {
  const heading = b.h ? `<h2>${esc(b.h)}</h2>` : ''
  const paragraph = b.p ? `<p>${esc(b.p)}</p>` : ''
  const tag = b.ordered ? 'ol' : 'ul'
  const list = b.list ? `<${tag}>${b.list.map((li) => `<li>${esc(li)}</li>`).join('')}</${tag}>` : ''
  return heading + paragraph + list
}

export default function post(main) {
  const slug = new URLSearchParams(location.search).get('slug')
  const i = posts.findIndex((p) => p.slug === slug)

  if (i === -1) {
    main.innerHTML = `
      <section class="section post">
        <h1>Chapter not found</h1>
        <p>That chapter does not exist.</p>
        <a class="btn" href="/journey.html">Back to the journey</a>
      </section>`
    return
  }

  const p = posts[i]
  const prev = posts[i - 1]
  const next = posts[i + 1]

  document.title = `${p.title} | Project: Conquest`
  setActiveNav(p.category)

  main.innerHTML = `
    <article class="section post">
      <header class="post-head">
        <p class="card-kicker">${esc(p.chapter)} \u00b7 ${esc(p.period)}</p>
        <h1>${esc(p.title)}</h1>
        <p class="card-meta">${readMins(p)} min read</p>
        ${tagList(p.tags)}
      </header>
      ${p.body.map(renderBlock).join('')}
      <nav class="post-nav" aria-label="More chapters">
        ${prev ? `<a class="btn btn-ghost" href="${postUrl(prev.slug)}">\u2190 ${esc(prev.title)}</a>` : '<span></span>'}
        ${next ? `<a class="btn" href="${postUrl(next.slug)}">${esc(next.title)} \u2192</a>` : ''}
      </nav>
    </article>`

  trackReading(p, main.querySelector('.post'))
}
