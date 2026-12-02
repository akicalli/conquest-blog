import { projects } from '../../data/site.js'
import { esc, tagList } from '../utils.js'

export default function projectsPage(main) {
  const cards = projects
    .map(
      (p) => `
      <article class="card">
        <h3>${esc(p.name)}</h3>
        <p>${esc(p.summary)}</p>
        ${tagList(p.tech)}
        <p class="card-meta"><strong>Role:</strong> ${esc(p.role)}</p>
        <p class="card-meta"><strong>Status:</strong> ${esc(p.status)}</p>
      </article>`
    )
    .join('')

  main.innerHTML = `
    <section class="section">
      <h1>Projects</h1>
      <p class="lead">Things I built along the way.</p>
      <div class="grid">${cards}</div>
    </section>`
}
