import { posts } from '../../data/posts.js'
import { gwa } from '../../data/site.js'
import { postCard, esc } from '../utils.js'

export default function journey(main) {
  const bars = gwa
    .map(
      (g) => `
      <div class="bar-row">
        <span>${esc(g.label)}</span>
        <div class="bar-track" role="img" aria-label="${esc(g.label)}: ${g.value}%"><div class="bar-fill" style="width:${g.value}%"></div></div>
        <strong>${g.value}%</strong>
      </div>`
    )
    .join('')

  main.innerHTML = `
    <section class="section">
      <h1>The Journey</h1>
      <p class="lead">One chapter for every year of my BS Computer Science course at AISAT College of Dasmari\u00f1as.</p>
      <div class="grid">${posts.filter((p) => p.category === 'journey').map(postCard).join('')}</div>
    </section>

    <section class="section">
      <h2>GWA by Semester</h2>
      <div class="bars">${bars}</div>
    </section>`
}
