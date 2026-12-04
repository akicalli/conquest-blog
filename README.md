# Project: Conquest

A personal blog about my journey as a Computer Science student, from 1st year to on-the-job training (OJT). The site is themed after a "System" window from a dark-fantasy anime: reading chapters earns XP, ranks and achievements.

**Live site:** https://conquest-blog.vercel.app/
**Repository:** https://github.com/akicalli/conquest-blog

Built for SE101 (Software Engineering 1) by Dave G. Lagradilla, BS Computer Science, AISAT College of Dasmariñas.

## Pages

| Page | What it has |
|---|---|
| Home | The Sanctuary: an isometric room with a walking character; every station links to a page |
| Journey | The four year posts (1st to 4th year) and a GWA-by-semester chart |
| OJT | OJT overview card and four OJT posts |
| Sanctuary | An illustrated, clickable map of the site that grows with your rank |
| Reflection | The final reflection post |
| Projects | Projects built during my studies and OJT |
| About | Short bio, skills and achievements |
| Contact | Contact links and a message form |

In total there are 9 posts: 4 year posts, 4 OJT posts and 1 final reflection.

## Extra features

- **XP, ranks and achievements:** each chapter gives XP the first time it is read to the end (at least 10 seconds on the page). Ranks run from E to S.
- **System window:** a quest log of every chapter and the achievement list.
- **Save, export, import and reset:** progress is stored in the browser (localStorage) and can be exported as a small JSON file.
- **Reading progress bar** on every chapter.
- **Isometric Sanctuary home:** walk a character around an animated room; shadow soldiers appear for every chapter you clear.
- **Sanctuary hub:** a clickable SVG scene where cleared chapters summon shadow soldiers.
- **About photo toggle:** switch between an anime-style portrait and a real photo.
- **Responsive navigation** with a mobile menu, a skip link and keyboard-friendly focus styles.

## Tech stack

- HTML, CSS and vanilla JavaScript (ES modules)
- [Vite](https://vite.dev/) for development and the production build
- Git and GitHub for version control
- Vercel for hosting
- Formspree for the contact form

No website builders, CMS platforms or templates are used.

## Folder structure

```
conquest-blog/
├─ index.html, journey.html, ojt.html, post.html,
│  projects.html, about.html, contact.html, sanctuary.html, 404.html
├─ public/                 favicon
└─ src/
   ├─ data/
   │  ├─ site.js           site info, navigation, skills, projects, GWA
   │  └─ posts.js          all 9 posts as data
   ├─ js/
   │  ├─ main.js           entry point for every page
   │  ├─ layout.js         shared navbar and footer
   │  ├─ state.js          XP, ranks, achievements and saving
   │  ├─ hud.js            System window and toast messages
   │  ├─ reading.js        reading progress and XP tracking
   │  ├─ utils.js          small shared helpers
   │  └─ pages/            one module per page
   └─ styles/
      ├─ variables.css     colors, fonts and spacing
      ├─ base.css          reset, typography and layout
      ├─ components.css    navbar, cards, tables, forms
      ├─ hud.css           System window, toast and progress bar
      ├─ about.css         About page photo toggle
      └─ sanctuary.css     Sanctuary scene
```

## How it works

Every HTML page is a small shell with a `data-page` attribute. `main.js` loads the styles, builds the shared navbar and footer through `layout.js`, and then runs the module for that page. All posts live in `posts.js` and are shown by one template (`post.html?slug=...`), so adding a post means adding one object of data.

## Run it locally

Requires Node.js 20 or newer.

```
npm install
npm run dev
```

Build and preview the production version:

```
npm run build
npm run preview
```

## Deployment

The repository is connected to Vercel. Every push to the `main` branch builds and deploys automatically (build command `npm run build`, output folder `dist`).

## Contact form setup

The form sends through Formspree. Put your form ID in `formspreeId` inside `src/data/site.js`. While it is empty, the form opens the visitor's email app instead.

## Author

Dave G. Lagradilla ([GitHub](https://github.com/akicalli))
