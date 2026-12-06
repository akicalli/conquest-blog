// The About page.
import { site, skills } from '../../data/site.js'
import { esc } from '../utils.js'
import { heroHtml, headHtml, initPage } from '../holo.js'

import '../../styles/about.css'

const LEVELS = { beginner: 1, intermediate: 2, advanced: 3 }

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

  const cards = skills
    .map((s) => {
      const n = LEVELS[String(s.level).toLowerCase()] || 2
      const pips = [0, 1, 2].map((k) => `<i class="${k < n ? 'on' : ''}" style="--k:${k}"></i>`).join('')
      return `
      <li class="pg-skill">
        <span class="pg-skill-name">${esc(s.name)}</span>
        <span class="pg-pips" role="img" aria-label="${esc(s.level)}: ${n} of 3">${pips}</span>
        <span class="pg-skill-level">${esc(s.level)}</span>
      </li>`
    })
    .join('')

  main.innerHTML = `
    <div class="pg">
      ${heroHtml({ tag: '[ PROFILE ]', kicker: 'BS Computer Science \u00b7 2023\u20132026', title: 'Meet the Hunter', wm: 'DAVE' })}

      <section class="about-grid">
        <figure class="portrait pg-glass" data-mode="anime" data-rv>
          <div class="portrait-frame">
            <img class="portrait-img portrait-anime" src="/assets/about/dave-anime.webp" alt="Anime-style portrait of Dave" width="560" height="679" />
            <img class="portrait-img portrait-real" src="/assets/about/dave-real.webp" alt="Photo of Dave" width="560" height="679" loading="lazy" aria-hidden="true" />
          </div>
          <button class="btn btn-ghost portrait-toggle" type="button">Show real photo</button>
          <figcaption class="portrait-caption">Anime-style portrait made from my photo</figcaption>
        </figure>
        <div class="pg-panel pg-glass about-bio" data-rv>
          <span class="pg-sweep" aria-hidden="true"></span>
          ${headHtml('Hunter file', '\u25c8', '')}
          <p>I\u2019m <strong>${site.author}</strong>, 21, from Dasmari\u00f1as, Cavite, and a BS Computer Science student at AISAT College of Dasmari\u00f1as (2023\u20132026). I like coding because finishing a program gives me a real sense of accomplishment.</p>
          <p>Outside of school, I play basketball and online games (Mobile Legends, Call of Duty Mobile and Valorant), and I\u2019m into anime and manhwas.</p>
        </div>
      </section>

      <section class="pg-panel pg-glass pg-panel--quote" data-rv aria-label="Motto">
        <p>\u201c${site.motto}\u201d</p>
      </section>

      <section class="pg-panel pg-glass" data-rv aria-labelledby="ab-skills">
        <span class="pg-sweep" aria-hidden="true"></span>
        ${headHtml('Skill set', '\u25b2', 'Skills', 'ab-skills')}
        <ul class="pg-skills">${cards}</ul>
      </section>

      <section class="pg-panel pg-glass pg-panel--achievement" data-rv aria-labelledby="ab-ach">
        <span class="pg-sweep" aria-hidden="true"></span>
        ${headHtml('Achievement unlocked', '\u2605', 'Achievement', 'ab-ach')}
        <p>Dean\u2019s Lister from 1st year 2nd semester to 3rd year.</p>
      </section>
    </div>`

  initPage(main)
}
