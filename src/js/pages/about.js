import { site, skills } from '../../data/site.js'
import { esc } from '../utils.js'

import '../../styles/about.css'

export default function about(main) {
  // One click handler for the photo toggle (works after the page below is rendered).
  main.addEventListener('click', (e) => {
    const btn = e.target.closest('.portrait-toggle')
    if (!btn) return
    const fig = btn.closest('.portrait')
    const showReal = fig.dataset.mode === 'anime'
    fig.dataset.mode = showReal ? 'real' : 'anime'
    btn.textContent = showReal ? 'Show anime art' : 'Show real photo'
    fig.querySelector('.portrait-caption').textContent = showReal ? 'A photo of me' : 'Anime-style portrait made from my photo'
    fig.querySelector('.portrait-anime').setAttribute('aria-hidden', String(showReal))
    fig.querySelector('.portrait-real').setAttribute('aria-hidden', String(!showReal))
  })
  const rows = skills.map((s) => `<tr><th scope="row">${esc(s.name)}</th><td>${esc(s.level)}</td></tr>`).join('')

  main.innerHTML = `
    <section class="section">
      <h1>Meet the Hunter</h1>
      <div class="about-grid">
        <figure class="portrait" data-mode="anime">
          <div class="portrait-frame">
            <img class="portrait-img portrait-anime" src="/assets/about/dave-anime.webp" alt="Anime-style portrait of Dave" width="560" height="679" />
            <img class="portrait-img portrait-real" src="/assets/about/dave-real.webp" alt="Photo of Dave" width="560" height="679" loading="lazy" aria-hidden="true" />
          </div>
          <button class="btn btn-ghost portrait-toggle" type="button">Show real photo</button>
          <figcaption class="portrait-caption">Anime-style portrait made from my photo</figcaption>
        </figure>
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
