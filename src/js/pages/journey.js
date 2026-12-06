// The Journey page: one chapter for every year of the course.
import { posts } from '../../data/posts.js'
import { gwa, stats } from '../../data/site.js'
import { postCard, postUrl, esc } from '../utils.js'
import { isRead, getXp, getRank } from '../state.js'
import { heroHtml, headHtml, ringHtml, initPage } from '../holo.js'

export default function journey(main) {
  const years = posts.filter((p) => p.category === 'journey')
  const cleared = years.filter((p) => isRead(p.slug)).length
  const best = Math.max(...gwa.map((g) => g.value))

  const nodes = years
    .map(
      (p, i) =>
        `<li><a class="pg-node${isRead(p.slug) ? ' is-done' : ''}" href="${postUrl(p.slug)}" aria-label="${esc(`${p.chapter}: ${p.title}${isRead(p.slug) ? ' (cleared)' : ''}`)}" title="${esc(`${p.chapter}: ${p.title}`)}">${i + 1}</a></li>`
    )
    .join('')

  const cards = years
    .map((p, i) =>
      postCard(p).replace('<article class="card">', `<article class="card pg-chcard"><span class="pg-cwm" aria-hidden="true">${String(i + 1).padStart(2, '0')}</span>`)
    )
    .join('')

  const bars = gwa
    .map(
      (g, k) => `
      <div class="pg-bar" style="--v:${g.value};--k:${k}">
        <span>${esc(g.label)}${g.value === best ? ' <span class="pg-best">BEST</span>' : ''}</span>
        <span class="pg-track" role="img" aria-label="${esc(g.label)}: ${g.value}%"><i></i></span>
        <strong>${g.value}%</strong>
      </div>`
    )
    .join('')

  main.innerHTML = `
    <div class="pg">
      ${heroHtml({
        tag: '[ THE JOURNEY ]',
        kicker: '2023\u20132026 \u00b7 BS Computer Science',
        title: 'The Journey',
        lead: 'One chapter for every year of my BS Computer Science course at AISAT College of Dasmari\u00f1as.',
        wm: '2023',
      })}

      <div class="stats" aria-label="Quick stats">
        ${stats.map((s) => `<div class="stat"><strong>${s.value}</strong><span>${s.label}</span></div>`).join('')}
      </div>

      <section class="pg-panel pg-glass" data-rv aria-labelledby="jp-h">
        <span class="pg-sweep" aria-hidden="true"></span>
        ${headHtml('Your progress', '\u25c8', 'Chapters cleared', 'jp-h')}
        <div class="pg-overview">
          ${ringHtml((cleared / years.length) * 100, `<strong>${cleared}/${years.length}</strong><span>CLEARED</span>`)}
          <div>
            <p class="pg-count">Rank: ${esc(getRank().rank.name)} \u00b7 ${getXp()} XP</p>
            <nav class="pg-nodes" aria-label="Year chapters"><div class="pg-nodes-line" aria-hidden="true"></div><ol>${nodes}</ol></nav>
          </div>
        </div>
      </section>

      <section aria-labelledby="jc-h">
        <div class="pg-sechead">${headHtml('Chapters', '\u2630', 'The Four Years', 'jc-h')}</div>
        <div class="pg-grid" style="margin-top:1rem">${cards}</div>
      </section>

      <section class="pg-panel pg-glass" data-rv aria-labelledby="jg-h">
        <span class="pg-sweep" aria-hidden="true"></span>
        ${headHtml('Grades', '\u2605', 'GWA by Semester', 'jg-h')}
        <div class="pg-bars">${bars}</div>
      </section>
    </div>`

  initPage(main)
}
