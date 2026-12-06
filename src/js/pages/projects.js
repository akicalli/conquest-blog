// The Projects page.
import { projects } from '../../data/site.js'
import { esc, tagList } from '../utils.js'
import { heroHtml, headHtml, initPage } from '../holo.js'

const isDone = (p) => /^completed/i.test(p.status)

export default function projectsPage(main) {
  const done = projects.filter(isDone).length
  const live = projects.length - done

  const panels = projects
    .map((p, k) => {
      const finished = isDone(p)
      const pct = (p.status.match(/(\d{1,3})\s*%/) || [])[1]
      const meter = pct
        ? `<div class="pg-meter" style="--v:${Math.min(100, Number(pct))};--k:0"><div class="pg-bar"><span>Progress</span><strong>${pct}%</strong><span class="pg-track" role="img" aria-label="Progress: ${pct}%"><i></i></span></div></div>`
        : ''
      return `
      <article class="pg-proj pg-panel pg-glass ${finished ? 'pg-proj--done' : 'pg-proj--live'}" data-rv aria-labelledby="pj-${k}">
        <span class="pg-sweep" aria-hidden="true"></span>
        <span class="pg-state ${finished ? 'pg-state--done' : 'pg-state--live'}">${finished ? '\u2714 Completed' : '\u25d4 In progress'}</span>
        <h3 id="pj-${k}">${esc(p.name)}</h3>
        <p>${esc(p.summary)}</p>
        ${tagList(p.tech)}
        ${meter}
        <dl class="pg-meta">
          <div><dt>Role</dt><dd>${esc(p.role)}</dd></div>
          <div><dt>Status</dt><dd>${esc(p.status)}</dd></div>
        </dl>
      </article>`
    })
    .join('')

  main.innerHTML = `
    <div class="pg">
      ${heroHtml({
        tag: '[ PROJECTS ]',
        kicker: `${projects.length} built \u00b7 ${done} completed \u00b7 ${live} in progress`,
        title: 'Projects',
        lead: 'Things I built along the way.',
        wm: 'BUILD',
      })}
      <section aria-labelledby="pl-h">
        <div class="pg-sechead">${headHtml('Builds', '\u2692', 'All projects', 'pl-h')}</div>
        <div class="pg-proj-grid" style="margin-top:1rem">${panels}</div>
      </section>
    </div>`

  initPage(main)
}
