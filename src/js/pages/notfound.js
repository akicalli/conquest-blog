// Shown by 404.html when a visitor opens a page that does not exist.
import { nav } from '../../data/site.js'
import { heroHtml, initPage } from '../holo.js'

export default function notFound(main) {
  const others = nav
    .filter((n) => n.key !== 'hub')
    .map((n) => `<a class="pg-chip" href="${n.href}">${n.label}</a>`)
    .join('')

  main.innerHTML = `
    <div class="pg">
      ${heroHtml({
        tag: '[ SYSTEM ]',
        kicker: 'Error 404',
        title: 'Gate Not Found',
        lead: 'The page you are looking for does not exist, or it has moved. Head back and continue the journey.',
        wm: '404',
        actions: '<a class="btn" href="/index.html">Return Home</a><a class="btn btn-ghost" href="/journey.html">Browse the Journey</a>',
      })}
      <div class="pg-log" aria-hidden="true">&gt; scanning route<br>&gt; <b>gate not found</b><br>&gt; fallback: <em>the Sanctuary</em><span class="pg-cursor"></span></div>
      <nav class="pg-chips" aria-label="Other gates">${others}</nav>
    </div>`

  initPage(main)
}
