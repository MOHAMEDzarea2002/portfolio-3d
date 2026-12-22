export const EMAIL = 'mohamedzarea84@gmail.com'
export const GITHUB = 'https://github.com/MOHAMEDzarea2002'

export type Project = {
  index: string
  name: string
  kind: string
  summary: string
  stack: string[]
  live?: string
  code: string
}

export const projects: Project[] = [
  {
    index: '01',
    name: 'Honey Store',
    kind: 'Full-stack e-commerce platform',
    summary:
      'A honey store with a customer storefront, an admin dashboard for products, categories and orders, and the REST API that serves both. Firebase authentication, dashboard statistics and a Telegram order service run behind it.',
    stack: ['React 19', 'Redux Toolkit', 'Node.js', 'Express 5', 'Firebase', 'Tailwind CSS'],
    live: 'https://honey-azure.vercel.app/',
    code: 'https://github.com/MOHAMEDzarea2002/honey-fullstack',
  },
  {
    index: '02',
    name: 'Zarea',
    kind: 'Fashion storefront',
    summary:
      'An online clothing store: product browsing, cart and checkout, cash on delivery and InstaPay payment, atomic stock reservation so two orders never take the same piece, and full right-to-left support.',
    stack: ['React', 'TypeScript', 'Redux Toolkit', 'Tailwind CSS'],
    live: 'https://zarea-iota.vercel.app/',
    code: 'https://github.com/MOHAMEDzarea2002/Zarea',
  },
  {
    index: '03',
    name: 'NEXORA',
    kind: 'Agency landing page',
    summary:
      'A single-page site for a creative agency: responsive layout, light and dark themes, scroll motion, and a contact form with toast feedback.',
    stack: ['React 19', 'TypeScript', 'Tailwind CSS 4', 'Motion', 'Vite'],
    live: 'https://nexora-lyart-phi.vercel.app/',
    code: 'https://github.com/MOHAMEDzarea2002/NEXORA',
  },
  {
    index: '04',
    name: 'Client CV',
    kind: 'Freelance client work',
    summary:
      'A one-page CV website built for a client: a single scrolling page with a short introduction, experience, skills and contact details, made to be sent as a link instead of a PDF.',
    stack: ['React', 'TypeScript', 'Vite'],
    live: 'https://ibn-hamdy.vercel.app/',
    code: 'https://github.com/MOHAMEDzarea2002/MOHAMED-HASAN',
  },
]

export const skills: { group: string; items: string[] }[] = [
  {
    group: 'Frontend',
    items: ['React', 'TypeScript', 'JavaScript', 'Redux Toolkit', 'Tailwind CSS', 'HTML & CSS'],
  },
  {
    group: 'Backend',
    items: ['Node.js', 'Express', 'REST APIs', 'Auth middleware', 'Firebase Admin'],
  },
  {
    group: 'Data',
    items: ['MongoDB', 'MongoDB Atlas', 'Firestore'],
  },
  {
    group: 'Tools',
    items: ['Git', 'GitHub', 'Postman', 'Vercel', 'Axios', 'Vite'],
  },
]
