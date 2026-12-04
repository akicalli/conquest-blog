import { site, stats } from '../../data/site.js'
import { posts } from '../../data/posts.js'
import { postCard } from '../utils.js'
import { maybeStartIntro, playIntro } from '../intro.js'

export default function home(main) {
  const cards = (category) =>
    posts
      .filter((p) => p.category === category)
      .map(postCard)
      .join('')

  main.innerHTML = `
    <section class="hero section">
      <p class="eyebrow">[ SYSTEM ] A new chapter has begun</p>
      <h1>${site.title}</h1>
      <p class="lead">Hi, I\u2019m Dave. This is the story of how I went from my first line of Java to 500 hours of real-world OJT, one chapter at a time.</p>
      <p class="tagline">${site.tagline}</p>
      <div class="hero-actions">
        <a class="btn" href="/post.html?slug=year-1">Begin the Journey</a>
        <a class="btn btn-ghost" href="/about.html">Meet the Hunter</a>
        <a class="btn btn-ghost" href="/sanctuary.html">Enter the Sanctuary</a>
      </div>
      <p class="replay"><button class="link-btn" type="button" id="replay-intro">Replay intro</button></p>
    </section>

    <section class="stats" aria-label="Quick stats">
      ${stats.map((s) => `<div class="stat"><strong>${s.value}</strong><span>${s.label}</span></div>`).join('')}
    </section>

    <section class="section">
      <h2>The Chapters</h2>
      <div class="grid">${cards('journey')}</div>
    </section>

    <section class="section">
      <h2>On the Job</h2>
      <div class="grid">${cards('ojt')}</div>
    </section>`

  main.querySelector('#replay-intro').addEventListener('click', playIntro)
  maybeStartIntro() // plays only on a visitor's first visit
}
