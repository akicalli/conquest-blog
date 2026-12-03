import { defineConfig } from 'vite'
import { fileURLToPath } from 'node:url'

// Every HTML page must be listed here so it is built and deployed.
const page = (file) => fileURLToPath(new URL(file, import.meta.url))

export default defineConfig({
  devtools: {
    apply: 'serve',
  },
  build: {
    rollupOptions: {
      input: {
        main: page('index.html'),
        journey: page('journey.html'),
        ojt: page('ojt.html'),
        post: page('post.html'),
        projects: page('projects.html'),
        about: page('about.html'),
        contact: page('contact.html'),
        sanctuary: page('sanctuary.html'),
        notfound: page('404.html'),
      },
    },
  },
})
