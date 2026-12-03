// Shown by 404.html when a visitor opens a page that does not exist.
export default function notFound(main) {
  main.innerHTML = `
    <section class="hero section">
      <p class="eyebrow">[ SYSTEM ] Error 404</p>
      <h1>Gate Not Found</h1>
      <p class="lead">The page you are looking for does not exist, or it has moved. Head back and continue the journey.</p>
      <div class="hero-actions">
        <a class="btn" href="/index.html">Return Home</a>
        <a class="btn btn-ghost" href="/journey.html">Browse the Journey</a>
      </div>
    </section>`
}
