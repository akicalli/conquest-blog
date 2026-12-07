// The Contact page: four ways to reach me, and a message form.
import { site } from '../../data/site.js'
import { esc } from '../utils.js'
import { heroHtml, headHtml, initPage } from '../holo.js'

const FIELDS = ['name', 'email', 'message']
const MISSING = { name: 'Please enter your name.', email: 'Please enter your email.', message: 'Please write a message.' }

export default function contact(main) {
  const links = [
    { name: 'Email', href: `mailto:${site.email}`, text: site.email, ext: false },
    { name: 'GitHub', href: site.github, text: 'github.com/akicalli', ext: true },
    { name: 'Instagram', href: site.instagram, text: '@_dave.aki', ext: true },
    { name: 'Facebook', href: site.facebook, text: 'Dave on Facebook', ext: true },
  ]
  const cards = links
    .map(
      (l) => `
      <article class="card pg-link-card">
        <p class="card-kicker">${l.ext ? 'OPENS IN A NEW TAB' : 'SEND AN EMAIL'}</p>
        <h3><a href="${esc(l.href)}"${l.ext ? ' target="_blank" rel="noopener"' : ''} aria-label="${esc(`${l.name}: ${l.text}`)}">${esc(l.name)}</a></h3>
        <p>${esc(l.text)}</p>
      </article>`
    )
    .join('')

  const field = (id, label, control) => `
        <div class="pg-field" data-field="${id}">
          <label for="cf-${id}">${label}</label>
          ${control}
          <p class="pg-err" id="err-${id}" hidden>${MISSING[id]}</p>
        </div>`

  main.innerHTML = `
    <div class="pg">
      ${heroHtml({ tag: '[ CONTACT ]', kicker: 'Open channel', title: 'Send a Message', wm: 'HELLO' })}

      <div class="pg-links" aria-label="Contact links">${cards}</div>

      <section class="pg-panel pg-glass" id="contact-panel" data-rv aria-labelledby="ct-h">
        <span class="pg-sweep" aria-hidden="true"></span>
        ${headHtml('Transmit', '\u2709', 'Send a message', 'ct-h')}
        <form id="contact-form" class="pg-form" novalidate>
          ${field('name', 'Name', '<input id="cf-name" name="name" type="text" autocomplete="name" required aria-describedby="err-name" />')}
          ${field('email', 'Email', '<input id="cf-email" name="email" type="email" autocomplete="email" required aria-describedby="err-email" />')}
          ${field('message', 'Message', '<textarea id="cf-message" name="message" required aria-describedby="err-message"></textarea>')}
          <div><button class="btn" type="submit">Send message</button></div>
          <p class="form-status" id="form-status" role="status"></p>
        </form>
      </section>
    </div>`

  initPage(main)

  const form = main.querySelector('#contact-form')
  const status = main.querySelector('#form-status')
  const panel = main.querySelector('#contact-panel')

  const setInvalid = (id, bad) => {
    const wrap = form.querySelector(`[data-field="${id}"]`)
    const input = form.elements[id]
    if (bad) {
      wrap.setAttribute('data-invalid', '')
      input.setAttribute('aria-invalid', 'true')
    } else {
      wrap.removeAttribute('data-invalid')
      input.removeAttribute('aria-invalid')
    }
    wrap.querySelector('.pg-err').hidden = !bad
  }
  FIELDS.forEach((id) => form.elements[id].addEventListener('input', () => form.elements[id].value.trim() && setInvalid(id, false)))

  form.addEventListener('submit', async (e) => {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(form))
    status.classList.remove('is-ok')

    const missing = FIELDS.filter((id) => !String(data[id] || '').trim())
    FIELDS.forEach((id) => setInvalid(id, missing.includes(id)))
    if (missing.length) {
      status.textContent = 'Please fill in your name, email and message.'
      const first = form.elements[missing[0]]
      first.focus({ preventScroll: true })
      first.scrollIntoView({ block: 'center' }) // keeps the field visible above a phone keyboard
      return
    }

    // With a Formspree ID the message is sent directly; without one, the email app opens.
    if (site.formspreeId) {
      try {
        const res = await fetch(`https://formspree.io/f/${site.formspreeId}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify(data),
        })
        if (!res.ok) throw new Error('Request failed')
        form.reset()
        status.textContent = 'Message sent. Thank you!'
        status.classList.add('is-ok')
        panel.classList.add('pg-panel--sent')
      } catch {
        status.textContent = 'Something went wrong. Please email me directly instead.'
      }
    } else {
      const subject = encodeURIComponent(`Message from ${data.name}`)
      const body = encodeURIComponent(`${data.message}\n\nFrom: ${data.name} (${data.email})`)
      status.textContent = 'Opening your email app\u2026'
      location.href = `mailto:${site.email}?subject=${subject}&body=${body}`
    }
  })
}
