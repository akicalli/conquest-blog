import { site } from '../../data/site.js'

export default function contact(main) {
  main.innerHTML = `
    <section class="section">
      <h1>Send a Message</h1>
      <div class="contact-grid">
        <ul class="contact-list">
          <li><strong>Email:</strong> <a href="mailto:${site.email}">${site.email}</a></li>
          <li><strong>GitHub:</strong> <a href="${site.github}" target="_blank" rel="noopener">github.com/akicalli</a></li>
          <li><strong>Instagram:</strong> <a href="${site.instagram}" target="_blank" rel="noopener">@_dave.aki</a></li>
          <li><strong>Facebook:</strong> <a href="${site.facebook}" target="_blank" rel="noopener">Dave on Facebook</a></li>
        </ul>
        <form id="contact-form" novalidate>
          <label>Name <input name="name" type="text" autocomplete="name" required /></label>
          <label>Email <input name="email" type="email" autocomplete="email" required /></label>
          <label>Message <textarea name="message" required></textarea></label>
          <button class="btn" type="submit">Send message</button>
          <p class="form-status" id="form-status" role="status"></p>
        </form>
      </div>
    </section>`

  const form = main.querySelector('#contact-form')
  const status = main.querySelector('#form-status')

  form.addEventListener('submit', async (e) => {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(form))

    if (!data.name || !data.email || !data.message) {
      status.textContent = 'Please fill in your name, email and message.'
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
