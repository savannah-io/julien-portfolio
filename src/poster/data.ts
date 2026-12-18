// Every line of copy on the site lives here. All of it is checkable: nothing is estimated or rounded up.
export const EMAIL = 'j.cmcclanahan1@gmail.com'
export const GITHUB = 'https://github.com/savannah-io'
export const REPO = 'https://github.com/savannah-io/julien-portfolio'
export const LIVE = 'https://www.taylorscollision.com'


// the hero line flips through these, after "I've made"
export const LINES = [
  'a booking site for a body shop',
  'content calendars for home builders',
  'n8n workflows with an approval step',
  'SEO pages for six cities',
  'articles, emails and captions',
  'weekly reports in plain English',
]

export type Offer = { id: string; q: string; a: string; gets: string[]; proof: string; img: string; alt: string; logos: string[] }
export const OFFERS: Offer[] = [
  { id: 'marketing', q: 'Need content?', a: 'I plan it, write it, post it and report on it.',
    gets: ['A monthly calendar that stays current', 'Articles and landing pages with on-page SEO', 'Email campaigns', 'Captions, short-form video, scheduling', 'A weekly summary of the numbers'],
    proof: 'Three years, three titles at one agency.', img: '/stock/home-build.webp', alt: 'A house under construction', logos: ['googleanalytics', 'hubspot', 'canva', 'wordpress'] },
  { id: 'web', q: 'Need a site?', a: 'I design it, code it, write it and keep it running.',
    gets: ['Design, build, copy and deploy', 'Booking and forms that save to a database', 'City pages and structured data for search', 'Maintenance after launch'],
    proof: 'Taylor’s Collision is live today.', img: '/work/tc-home-960.webp', alt: 'The Taylor’s Collision home page', logos: ['nextdotjs', 'react', 'typescript', 'supabase'] },
  { id: 'ai', q: 'Need automation?', a: 'I automate the repetitive parts and keep a person approving what goes out.',
    gets: ['n8n workflows that research, draft and report', 'An approval step before anything sends', 'Supabase and PostgreSQL behind them', 'Files you can import and run'],
    proof: 'Twenty workflows, 321 nodes, built as a demo.', img: '/work/wf-diagram-1100.webp', alt: 'An n8n workflow diagram', logos: ['n8n', 'supabase', 'postgresql', 'docker'] },
]

export type Block = { h: string; p: string; img?: string; alt?: string; phone?: string; wide?: boolean }
export type Case = {
  slug: string; kicker: string; title: string; line: string; tags: string[]
  img: string; video?: string; poster?: string; phone?: string
  facts: [string, string][]; intro: string; blocks: Block[]; logos: string[]; link?: [string, string]; note?: string
}
export const CASES: Case[] = [
  {
    slug: 'taylors', kicker: 'Client website · Duluth, Georgia', title: 'Taylor’s Collision',
    line: 'A body shop site that books the estimate.', tags: ['Design', 'Code', 'Copy', 'SEO'],
    img: '/work/tc-home-1920.webp', video: '/work/v-home.mp4', poster: '/work/v-home.jpg', phone: '/work/p-home-520.webp',
    facts: [['Role', 'Design, code, copy, SEO, hosting'], ['Client', 'Auto body shop, Duluth GA'], ['Through', 'Boro Websites'], ['Status', 'Live, and I maintain it']],
    intro: 'An auto body shop in Duluth, Georgia. I designed the site, coded it, wrote the copy, did the SEO, deployed it, and I maintain it.',
    blocks: [
      { h: 'Book in three steps', p: 'Day, time, details. The shop gets an email with a signed confirmation link. Confirming sends the customer a calendar invite.', img: '/work/g-book-1280.webp', alt: 'The booking screen', phone: '/work/long-book-m.webp' },
      { h: 'Forms that don’t lose leads', p: 'Contact, booking and careers forms save to Supabase. If the database write fails, the email to the shop still goes out.', img: '/work/g-contact-1280.webp', alt: 'The contact page' },
      { h: 'Six city pages', p: 'A landing page for each of six nearby cities, plus structured data for the business and its FAQs, and a sitemap.', img: '/work/g-johns-1280.webp', alt: 'The Johns Creek landing page', phone: '/work/p-johns-520.webp' },
      { h: 'A 3D car you can turn', p: 'A car model you drag to rotate. It loads after the text, so the page is readable first.', img: '/work/tc-home-1920.webp', alt: 'The home page with the 3D car', wide: true },
      { h: 'A plan for the owner', p: 'A written local SEO report covering the things a website can’t fix by itself: the business profile, directory listings and reviews.', img: '/work/g-services-1280.webp', alt: 'The services page' },
    ],
    logos: ['nextdotjs', 'typescript', 'tailwindcss', 'framer', 'threedotjs', 'supabase', 'vercel'], link: ['Visit the live site', LIVE],
  },
  {
    slug: 'automations', kicker: 'Demo system · n8n', title: 'Twenty workflows',
    line: 'Research, draft, report. A person approves.', tags: ['n8n', 'AI', 'Supabase'],
    img: '/work/wf-diagram-1100.webp',
    facts: [['Type', 'A demo, not client work'], ['Size', '20 workflows, 321 nodes'], ['Data', 'One shared set of tables'], ['Files', 'Every one downloads']],
    intro: 'Twenty n8n workflows that share one set of tables. Outreach and posts wait for approval before anything sends. I built it to show what I can wire up, and every file is on this site to import.',
    blocks: [
      { h: 'Find', p: 'Type a business type and a city. It pulls the mapped businesses of that type, skips the ones already saved and adds the rest.' },
      { h: 'Qualify', p: 'A form comes in. It is scored from 0 to 100, saved and answered. The strong ones raise an alert.' },
      { h: 'Write', p: 'It reads each lead’s website and drafts a first email that mentions something true about them. It waits for an Approve or Reject.' },
      { h: 'Report', p: 'A weekly digest of what ran and what came back.', img: '/work/wf-diagram-1100.webp', alt: 'One workflow drawn from its own file', wide: true },
    ],
    logos: ['n8n', 'supabase', 'postgresql', 'docker', 'cloudflare'], link: ['Trace a live one below', '#automations'],
    note: 'These need their shared sub-workflows and data tables to run after import.',
  },
  {
    slug: 'transcendrix', kicker: 'Remote agency · 2023 to 2026', title: 'Transcendrix Marketing',
    line: 'Hired as an assistant. Promoted twice.', tags: ['Content', 'SEO', 'Social', 'Email'],
    img: '/stock/home-build.webp',
    facts: [['Employer', 'Transcendrix Marketing, remote'], ['Clients', 'Custom home builders and remodelers'], ['Years', '2023 to 2026'], ['Titles', 'Three, with two promotions']],
    intro: 'A remote marketing agency for custom home builders and remodelers. I started on the content calendar and ended up running social day to day.',
    blocks: [
      { h: 'Content Marketing Assistant', p: 'Kept the content calendar current. Drafted and proofread articles and email. Pulled the weekly numbers so the team could see what was working.' },
      { h: 'Content Marketing Specialist', p: 'Owned pieces start to finish: keyword and topic research, articles and landing pages, on-page SEO, email campaigns. Reported monthly on traffic and leads.', img: '/stock/kitchen.webp', alt: 'A remodeled kitchen. Stock photo.' },
      { h: 'Social Media Coordinator', p: 'Ran social day to day: the monthly calendar, captions, short-form video, scheduled posts. Answered comments and messages. Sent a weekly results summary with what to change next.', img: '/stock/phone.webp', alt: 'A hand holding a phone. Stock photo.' },
    ],
    logos: ['googleanalytics', 'googletagmanager', 'hubspot', 'wordpress', 'canva', 'slack'],
    note: 'The photos are stock pictures, not client work. Agency samples belong to the agency and its clients, so ask me and I’ll walk you through what I did.',
  },
  {
    slug: 'portfolio', kicker: 'This site', title: 'The portfolio you are on',
    line: 'React, Three.js and a scan of my own head.', tags: ['React', 'Three.js', 'GLSL', 'GSAP'],
    img: '/work/self-hero.webp',
    facts: [['Stack', 'React, TypeScript, Vite'], ['3D', 'Three.js with GLSL shaders'], ['Motion', 'GSAP ScrollTrigger, Lenis'], ['Source', 'Public on GitHub']],
    intro: 'I built this site myself, so it doubles as a work sample. The head near the bottom is a 3D scan of my own, drawn as 105,000 points by a shader in your browser.',
    blocks: [
      { h: 'A head made of points', p: '105,000 points on desktop and 32,000 on phones, loaded after the text so the page never waits for it.' },
      { h: 'Workflows drawn from their files', p: 'The automation diagrams are drawn in the browser from the same files you can download, node by node.' },
      { h: 'Real screens', p: 'The client screens and recordings are captures of the live site, not mockups.' },
    ],
    logos: ['react', 'typescript', 'vite', 'threedotjs', 'greensock'], link: ['Read the source', REPO],
  },
]

export const STATS: { n: number; unit: string; l: string }[] = [
  { n: 3, unit: 'yrs', l: 'at one remote agency' },
  { n: 2, unit: '×', l: 'promoted there' },
  { n: 6, unit: '', l: 'city pages on the client site' },
  { n: 20, unit: '', l: 'n8n workflows in the demo' },
]

export const PATH: { y: string; t: string; d: string; tag?: string }[] = [
  { y: '2023', t: 'Content Marketing Assistant', d: 'Hired at Transcendrix Marketing. Calendar, drafts, weekly numbers.' },
  { y: '↑', t: 'Content Marketing Specialist', d: 'Research, articles, landing pages, SEO, email, monthly reports.', tag: 'Promoted' },
  { y: '↑', t: 'Social Media Coordinator', d: 'Social day to day, short-form video, weekly results.', tag: 'Promoted' },
  { y: '2025', t: 'Boro Websites', d: 'Independent client work: I design, build and maintain sites for small businesses.' },
  { y: 'Now', t: 'Open to full-time roles', d: 'Marketing, web, automation, or a job that needs all three.' },
]

export const TOOLS: { g: string; note: string; items: [string, string?][] }[] = [
  { g: 'Code', note: 'What I build with', items: [['nextdotjs', 'The client site runs on it'], ['react', 'This site'], ['typescript', 'Both sites'], ['tailwindcss', 'Client site styling'], ['threedotjs', 'The head and the 3D car'], ['greensock', 'Scroll motion here'], ['nodedotjs'], ['python'], ['javascript']] },
  { g: 'Data & hosting', note: 'Where it lives', items: [['supabase', 'Stores the bookings and forms'], ['postgresql', 'Behind the workflows'], ['vercel', 'Hosts the client site'], ['n8n', 'Twenty workflows'], ['cloudflare'], ['docker'], ['linux'], ['github', 'Source for this site']] },
  { g: 'Platforms', note: 'Marketing tools I work in', items: [['googleanalytics'], ['googletagmanager'], ['hubspot'], ['wordpress'], ['shopify'], ['canva'], ['slack']] },
]
export const SKILLS = ['SEO', 'Content calendars', 'Articles', 'Landing pages', 'Email', 'Social', 'Short-form video', 'Reporting']

export const STEPS: { h: string; p: string }[] = [
  { h: 'Listen', p: 'First I find out what’s being sold and who buys it.' },
  { h: 'Plan', p: 'A calendar, a keyword list or a spec, sized so a small team can keep up with it.' },
  { h: 'Make', p: 'I write it or build it, and publish on the day I said I would.' },
  { h: 'Report', p: 'What the numbers did and what I’d change next, in plain English.' },
]

// what the live site hands to search engines: an excerpt of its own structured data
export const LD = `{
  "@type": ["LocalBusiness", "AutoBodyShop"],
  "name": "Taylor's Collision",
  "address": {
    "streetAddress": "2785 Buford Hwy Ste 101-C",
    "addressLocality": "Duluth",
    "addressRegion": "GA",
    "postalCode": "30096"
  },
  "geo": {
    "latitude": 34.001847,
    "longitude": -84.144787
  },
  "foundingDate": "2010",
  "priceRange": "$$"
}`
