import { site, skills } from '../../data/site.js'
import { esc } from '../utils.js'

export default function about(main) {
  const rows = skills.map((s) => `<tr><th scope="row">${esc(s.name)}</th><td>${esc(s.level)}</td></tr>`).join('')

  main.innerHTML = `
    <section class="section">
      <h1>Meet the Hunter</h1>
      <div class="about-grid">
        <div class="avatar" aria-hidden="true">DL</div>
        <div>
          <p>I\u2019m <strong>${site.author}</strong>, 21, from Dasmari\u00f1as, Cavite, and a BS Computer Science student at AISAT College of Dasmari\u00f1as (2023\u20132026). I like coding because finishing a program gives me a real sense of accomplishment.</p>
          <p>Outside of school, I play basketball and online games (Mobile Legends, Call of Duty Mobile and Valorant), and I\u2019m into anime and manhwas.</p>
          <p class="quote">\u201c${site.motto}\u201d</p>
        </div>
      </div>
    </section>

    <section class="section">
      <h2>Skills</h2>
      <div class="card table-wrap"><table><tbody>${rows}</tbody></table></div>
    </section>

    <section class="section">
      <h2>Achievement</h2>
      <p>Dean\u2019s Lister from 1st year 2nd semester to 3rd year.</p>
    </section>`
}
