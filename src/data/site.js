// Site-wide information. Edit the text here instead of inside the page code.
export const site = {
  title: 'Project: Conquest',
  tagline: 'Forged Through Challenges. Destined for Greatness.',
  author: 'Dave G. Lagradilla',
  motto: 'History is written by the victors.',
  email: 'davelagradilla@gmail.com',
  github: 'https://github.com/akicalli',
  instagram: 'https://www.instagram.com/_dave.aki',
  facebook: 'https://www.facebook.com/aintdeybb',
  // Paste your Formspree form ID here (example: 'xyzabcde').
  // While it is empty, the contact form opens the visitor's email app instead.
  formspreeId: '',
}

export const nav = [
  { key: 'home', label: 'Home', href: '/index.html' },
  { key: 'journey', label: 'Journey', href: '/journey.html' },
  { key: 'ojt', label: 'OJT', href: '/ojt.html' },
  { key: 'sanctuary', label: 'Sanctuary', href: '/sanctuary.html' },
  { key: 'reflection', label: 'Reflection', href: '/post.html?slug=final-reflection' },
  { key: 'projects', label: 'Projects', href: '/projects.html' },
  { key: 'about', label: 'About', href: '/about.html' },
  { key: 'contact', label: 'Contact', href: '/contact.html' },
]

export const stats = [
  { value: '4', label: 'Years of study' },
  { value: '5', label: 'Dean\u2019s lister semesters' },
  { value: '500', label: 'OJT hours' },
  { value: '5', label: 'Languages used' },
]

export const ojt = {
  Company: 'Helpline Management Corp.',
  Role: 'Trainee',
  Dates: 'August 4 \u2013 November 13, 2026',
  'Total hours': '500',
  Setup: 'Onsite',
  Supervisor: 'Angeline V. Sarceno',
}

export const skills = [
  { name: 'Laravel', level: 'Intermediate' },
  { name: 'PHP', level: 'Intermediate' },
  { name: 'HTML, CSS and JavaScript', level: 'Intermediate' },
  { name: 'Java', level: 'Intermediate' },
  { name: 'Python', level: 'Intermediate' },
  { name: 'Visual Basic', level: 'Intermediate' },
]

export const gwa = [
  { label: '1st Year, 1st Sem', value: 92.99 },
  { label: '1st Year, 2nd Sem', value: 95.06 },
  { label: '2nd Year, 1st Sem', value: 93.51 },
  { label: '2nd Year, 2nd Sem', value: 94.82 },
  { label: '3rd Year, 1st Sem', value: 94.74 },
  { label: '3rd Year, 2nd Sem', value: 94.6 },
]

export const projects = [
  {
    name: 'Financial Report (POS System)',
    summary:
      'A POS system with role-based access for a Liaison and an Admin. Sales, expenses and payables entered on the company website are pulled in, then checked step by step: audit, remit report, validation, bank deposit and bank verification.',
    tech: ['Laravel', 'PHP', 'HTML', 'CSS', 'JavaScript'],
    role: 'Developer (OJT trainee) at Helpline Management Corp.',
    status: 'About 80% complete, revisions pending. Private client system, so there is no public link.',
  },
  {
    name: 'PASIJODA Pickup Stop Optimization (Thesis)',
    summary:
      'Our thesis: Development and Evaluation of a Web-Based Passenger-Demand-Driven Pickup Stop Optimization System for PASIJODA Jeepneys.',
    tech: ['Web development'],
    role: 'Group leader',
    status: 'Research proposal stage (in progress).',
  },
  {
    name: 'Visual Basic Game',
    summary: 'A game I created in 2nd year using Visual Basic.',
    tech: ['Visual Basic'],
    role: 'Creator',
    status: 'Completed in 2nd year.',
  },
  {
    name: 'Motherboard Replica',
    summary: 'A replica of a motherboard that included all of its parts, made in 3rd year.',
    tech: ['Computer architecture'],
    role: 'Group member',
    status: 'Completed in 3rd year.',
  },
]
