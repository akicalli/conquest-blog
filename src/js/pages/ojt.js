import { posts } from '../../data/posts.js'
import { ojt } from '../../data/site.js'
import { postCard, esc } from '../utils.js'

export default function ojtPage(main) {
  const rows = Object.entries(ojt)
    .map(([k, v]) => `<tr><th scope="row">${esc(k)}</th><td>${esc(v)}</td></tr>`)
    .join('')

  main.innerHTML = `
    <section class="section">
      <h1>On-the-Job Training</h1>
      <p class="lead">500 hours of real work, from my first day to my last.</p>
      <div class="card table-wrap"><table><tbody>${rows}</tbody></table></div>
    </section>

    <section class="section">
      <h2>OJT Chapters</h2>
      <div class="grid">${posts.filter((p) => p.category === 'ojt').map(postCard).join('')}</div>
    </section>`
}
