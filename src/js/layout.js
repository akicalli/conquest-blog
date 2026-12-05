// Builds the navbar and footer once so every page shares the same markup.
import { site, nav } from '../data/site.js'
import { initHud } from './hud.js'
import { markVisitedFromLocation } from './guide.js'

export function setActiveNav(key) {
  document.querySelectorAll('.nav-links a').forEach((a) => {
    if (a.dataset.nav === key) a.setAttribute('aria-current', 'page')
    else a.removeAttribute('aria-current')
  })
}

export function renderLayout() {
  const links = nav.map((item) => `<li><a href="${item.href}" data-nav="${item.key}">${item.label}</a></li>`).join('')

  const header = document.createElement('header')
  header.className = 'site-header'
  header.innerHTML = `
    <div class="container nav">
      <a class="brand" href="/index.html">Project<span>:</span> Conquest</a>
      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="nav-links" aria-label="Toggle menu">\u2630</button>
      <nav aria-label="Main"><ul class="nav-links" id="nav-links">${links}</ul></nav>
    </div>`

  const skip = document.createElement('a')
  skip.className = 'skip-link'
  skip.href = '#main'
  skip.textContent = 'Skip to content'

  const footer = document.createElement('footer')
  footer.className = 'site-footer'
  footer.innerHTML = `
    <div class="container">
      <div class="footer-links">
        <a href="${site.github}" target="_blank" rel="noopener">GitHub</a>
        <a href="${site.instagram}" target="_blank" rel="noopener">Instagram</a>
        <a href="${site.facebook}" target="_blank" rel="noopener">Facebook</a>
        <a href="mailto:${site.email}">Email</a>
      </div>
      <p>${site.motto} \u00b7 \u00a9 ${new Date().getFullYear()} ${site.author}</p>
    </div>`

  document.body.prepend(header)
  document.body.prepend(skip)
  document.body.append(footer)

  // Mobile menu toggle
  const toggle = header.querySelector('.nav-toggle')
  const list = header.querySelector('.nav-links')
  const closeMenu = () => {
    list.classList.remove('open')
    toggle.setAttribute('aria-expanded', 'false')
  }
  toggle.addEventListener('click', () => {
    const open = list.classList.toggle('open')
    toggle.setAttribute('aria-expanded', String(open))
    // Only one dropdown at a time: close the System Window when the menu opens.
    if (open) window.dispatchEvent(new CustomEvent('conquest:close-hud'))
  })
  // Close the mobile menu with Escape, by clicking elsewhere, or when the System Window button is used.
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeMenu()
  })
  document.addEventListener('click', (e) => {
    if (!header.contains(e.target) || e.target.closest('.hud-btn')) closeMenu()
  })

  initHud(header)
  setActiveNav(document.body.dataset.page)

  // Opening a station's page completes its mission, however you got there.
  markVisitedFromLocation()

  // Every page except the home page gets a way back to the Sanctuary.
  if (document.body.dataset.page !== 'hub') {
    const back = document.createElement('a')
    back.className = 'return-chip'
    back.href = '/index.html'
    back.innerHTML = '<span aria-hidden="true">\u25c4</span> Sanctuary'
    document.body.append(back)
  }
}
