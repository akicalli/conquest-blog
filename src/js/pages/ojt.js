// The On-the-Job Training page.
import { posts } from '../../data/posts.js'
import { ojt } from '../../data/site.js'
import { postCard, esc } from '../utils.js'
import { isRead } from '../state.js'
import { heroHtml, headHtml, ringHtml, initPage } from '../holo.js'

export default function ojtPage(main) {
  const chapters = posts.filter((p) => p.category === 'ojt')
  const cleared = chapters.filter((p) => isRead(p.slug)).length
  const hours = Number(ojt['Total hours']) || 0

  const rows = Object.entries(ojt)
    .filter(([k]) => k !== 'Total hours')
    .map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`)
    .join('')

  const steps = chapters
    .map(
      (p, i) => `
      <li class="pg-tl-item${isRead(p.slug) ? ' is-done' : ''}">
        <span class="pg-tl-node" aria-hidden="true">${i + 1}</span>
        ${postCard(p)}
      </li>`
    )
    .join('')

  main.innerHTML = `
    <div class="pg">
      ${heroHtml({
        tag: '[ ON-THE-JOB TRAINING ]',
        kicker: `${ojt.Company} \u00b7 ${ojt.Setup}`,
        title: 'On-the-Job Training',
        lead: '500 hours of real work, from my first day to my last.',
        wm: 'OJT',
      })}

      <section class="pg-panel pg-glass" data-rv aria-labelledby="oo-h">
        <span class="pg-sweep" aria-hidden="true"></span>
        ${headHtml('At a glance', '\u25c8', 'Training overview', 'oo-h')}
        <div class="pg-overview">
          <div role="img" aria-label="${hours} OJT hours completed">${ringHtml(100, `<strong>${esc(hours)}</strong><span>HOURS</span>`)}</div>
          <dl class="pg-dl">${rows}</dl>
        </div>
      </section>

      <section aria-labelledby="oc-h">
        <div class="pg-sechead">
          ${headHtml('Chapters', '\u2630', 'OJT Chapters', 'oc-h')}
          <p class="pg-count">${cleared} / ${chapters.length} cleared</p>
        </div>
        <ol class="pg-tl" style="margin-top:1rem">${steps}</ol>
      </section>
    </div>`

  initPage(main)
}
