// Entry point for every page: loads styles, builds the layout, then runs the page's own module.
import '../styles/variables.css'
import '../styles/base.css'
import '../styles/components.css'
import '../styles/hud.css'
import '../styles/holo.css'
import '../styles/hub-skin.css'
import '../styles/mobile.css'
import { renderLayout } from './layout.js'
import { enhancePage } from './cards.js'
import { playArrival } from './warp.js'
import { initMobile } from './mobile.js'

renderLayout()
initMobile()

playArrival() // soft light bloom when you arrive through a portal

// Vite bundles every file in ./pages; the <body data-page="..."> value picks which one runs.
const modules = import.meta.glob('./pages/*.js')
const page = document.body.dataset.page
const main = document.getElementById('main')

modules[`./pages/${page}.js`]?.().then((m) => {
  m.default(main)
  enhancePage(main) // clickable cards, scroll reveal, count-up numbers
})
