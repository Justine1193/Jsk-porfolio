// ─────────────────────────────────────────────────────────────────────
// All the words and media on the notebook site live here.
// To add a project: add one object to PROJECTS. To add photos: drop files
// into src/assets/photos/ using the slot names below (jpg, png or webp).
// ─────────────────────────────────────────────────────────────────────
import portraitCutoutUrl from '../assets/portrait-cutout.webp'
import cursorZooVideo from '../assets/videos/cursor-zoo.mp4'
import cursorZooPoster from '../assets/videos/cursor-zoo-poster.jpg'
import offHoursVideo from '../assets/videos/off-hours.mp4'
import offHoursPoster from '../assets/videos/off-hours-poster.jpg'
import lmsFindsVideo from '../assets/videos/lms-finds.mp4'
import nameThatPartVideo from '../assets/videos/name-that-part.mp4'
import nameThatPartPoster from '../assets/videos/name-that-part-poster.jpg'
import lmsFindsPoster from '../assets/videos/lms-finds-poster.jpg'
import internQuestImage from '../assets/images/internquest-signin.jpg'
// The résumé lives in /resume at the repo root; the site always ships that same file
import resumePdf from '../../../resume/Justine-Rodriguez-Resume.pdf?url'

export const CONTACT_EMAIL = 'rodriguezjustined@gmail.com'

// Linked from the Hello page and the contact page
export const RESUME = {
  href: resumePdf,
  file: 'Justine-Rodriguez-Resume.pdf',
  label: 'my résumé (PDF)',
}

// Shown on the contact page and in the footer
export const SOCIALS = [
  { label: 'GitHub', handle: 'Justine1193', href: 'https://github.com/Justine1193' },
  { label: 'LinkedIn', handle: 'rodriguezjustined', href: 'https://www.linkedin.com/in/rodriguezjustined/' },
]

export const OWNER = {
  name: 'Justine Rodriguez',
  first: 'Justine',
  role: 'Full Stack Developer',
  place: 'Philippines',
  year: '2026',
  notebook: 'No. 01',
}

// ── Photos ───────────────────────────────────────────────────────────
// Any file in src/assets/photos/ whose name matches a slot is used
// automatically, e.g. photos/candid-1.jpg.
const found = import.meta.glob('../assets/photos/*.{jpg,jpeg,png,webp,avif,JPG,JPEG,PNG}', {
  eager: true,
  import: 'default',
})
const byName = Object.fromEntries(
  Object.entries(found).map(([path, url]) => [path.split('/').pop().replace(/\.[^.]+$/, ''), url])
)

export const PHOTO_SLOTS = {
  'portrait-main': {
    caption: 'me, mid-debug',
    placeholder: 'your main portrait goes here',
    // Until you add photos/portrait-main.*, the current cut-out portrait is used
    fallback: portraitCutoutUrl,
  },
  'candid-1': { caption: 'off the clock', placeholder: 'a candid photo goes here' },
  workspace: { caption: 'where it gets built', placeholder: 'your workspace photo goes here' },
  'candid-2': { caption: 'field trip', placeholder: 'another candid photo goes here' },
}

export function photo(slot) {
  const meta = PHOTO_SLOTS[slot] || {}
  return { src: byName[slot] || meta.fallback || null, ...meta }
}

// ── Hello spread ─────────────────────────────────────────────────────
export const HELLO = {
  greeting: 'hi, I’m Justine',
  intro:
    'I’m a full stack developer. I build web and mobile apps with React and Firebase, and interactive front ends with GSAP and three.js. I care as much about the parts you don’t see: how the data is structured, who can see and change what, and checking it all in a real browser before I call it done.',
  doing: [
    'Full stack web & mobile apps (React, Firebase)',
    'Interactive, motion-rich websites',
    'Data, sign-in and role-based access with Firebase',
  ],
  tools: ['React', 'Firebase', 'GSAP + ScrollTrigger', 'Claude & AI coding tools'],
  stamp: ['open for work', OWNER.year],
  // Education and experience, newest first (same as the résumé)
  background: [
    {
      what: 'Technical Support Intern',
      where: 'DENR',
      when: 'Dec 2025 – Feb 2026',
      note: 'Diagnosed and maintained around 40 computers, installed software and fixed network problems.',
    },
    { what: 'BS Information Technology', where: 'New Era University', when: '2021 – 2026' },
  ],
  // A "clipping" taped onto the Hello page: a quote card (tap for the next
  // quote). Keep quotes short and correctly attributed.
  quotes: {
    label: 'words to build by',
    caption: 'tap for another',
    items: [
      { text: 'The best way to predict the future is to invent it.', by: 'Alan Kay' },
      { text: 'Simplicity is prerequisite for reliability.', by: 'Edsger W. Dijkstra' },
      { text: 'Make it work, make it right, make it fast.', by: 'Kent Beck' },
      { text: 'Talk is cheap. Show me the code.', by: 'Linus Torvalds' },
    ],
  },
}

// ── Work ─────────────────────────────────────────────────────────────
// Real projects come first (sample: false). Anything with sample: true is a
// placeholder, not client work, and the site labels it as a sample.
export const WORK_NOTE =
  'These are sample projects, placeholders while I build my own. I didn’t make them for real clients, so I’m not going to pretend I did.'


// doodle: which hand-drawn wireframe sits beside the project ('zoo' | 'hoodie' | 'lookbook' | 'shelf' | 'portrait' | 'tag')
// Optional on real projects: inside (what's in it), built (how it's built), links { code, live, liveLabel }.
// No video yet? Leave video out and set image instead; it shows as a still print.
export const PROJECTS = [
  {
    id: 'name-that-part',
    title: 'Name That Part',
    sample: false,
    status: 'personal project',
    type: 'Learning site · full stack',
    video: nameThatPartVideo,
    poster: nameThatPartPoster,
    summary:
      'A site that teaches the name of every part of an app, from the button on the screen to the database behind it. Hover anything and it tells you what it’s called.',
    body: 'Each layer of an app is one live screen. The Frontend screen is Shopco, a working shop admin: the filters filter, search searches and the modal really adds a product. Hover, Tab to or tap any piece and an orange outline names it, with a plain-English definition and a ready-to-copy “Tell your agent” instruction.',
    inside: [
      'Frontend: Shopco, a working shop admin with 17 components, from tabs and sliders to modals and toasts',
      'API: send a request and switch between 201, 400, 401, 404 and 500 responses',
      'Backend, Database, Hosting & Tools: live panels to run, like the same SQL query with and without an index',
      'Every term: a definition, a “Tell your agent” instruction and a vague-vs-precise example',
      'Quiz: built from the same terms; scores stay in your browser',
      'Browser extension: the same hover labels on any website, in Chrome or Edge',
    ],
    built: [
      'React with Vite, Tailwind CSS and Framer Motion for the site.',
      'An Express API that only reads, with Helmet, CORS checks and rate limiting.',
      'PostgreSQL through Prisma: 202 terms on 39 boards, loaded from seed files that are checked first.',
      'Database on Supabase with Row Level Security; site and API hosted on Vercel.',
      'Every part on screen is tagged with its name, and naming works by mouse, keyboard and touch.',
    ],
    stack: ['React', 'Express', 'PostgreSQL', 'Prisma', 'Supabase', 'Tailwind CSS'],
    notes: ['hover anything → its name', 'copy the exact instruction'],
    doodle: 'tag',
    links: {
      code: 'https://github.com/Justine1193/Name-That-Part',
      live: 'https://namethatpart-amber.vercel.app/learn/frontend',
    },
  },
  {
    id: 'cursor-zoo',
    title: 'Cursor Zoo',
    sample: false,
    status: 'personal project',
    type: 'Interactive web toy',
    video: cursorZooVideo,
    poster: cursorZooPoster,
    summary: 'Six animals drawn in pencil and ink on notebook paper, and every one of them follows your cursor.',
    body: 'Each animal reacts to the cursor in its own way and has one small thing to do when you click. Switch between them with the bottom nav or the keys 1 to 6.',
    inside: [
      'Snake: slithers after the cursor in an S-curve, eats berries; click to strike',
      'Moths: circle the cursor like a lamp; click to light a candle',
      'Cat: treats the cursor as a laser dot; click to toss the yarn',
      'Jellyfish: pulses toward the cursor; click to send a shockwave',
      'Ducklings: follow the cursor’s path in a line; click to scatter crumbs',
      'Spider: places each of its eight legs; click to spin a web for the flies',
    ],
    built: [
      'three.js draws a flat, orthographic scene. Every material is flat, so it reads as cut paper and pencil, not glossy 3D.',
      'GSAP runs the motion: page-turn transitions between animals, the margin notes and the custom cursor.',
      'Vite for the dev server and build.',
      'Respects reduced-motion settings, and shows a message if WebGL isn’t available.',
      'Started as a Canvas 2D version, then rebuilt on three.js.',
    ],
    stack: ['three.js', 'WebGL', 'GSAP', 'Vite'],
    notes: ['each animal follows the cursor', 'click → its own trick'],
    doodle: 'zoo',
    links: {
      code: 'https://github.com/Justine1193/Cursor-Zoo',
      live: 'https://cursor-zoo.vercel.app/#1',
    },
  },
  {
    id: 'off-hours',
    title: 'Off Hours',
    sample: false,
    status: 'personal project',
    type: 'E-commerce demo store',
    video: offHoursVideo,
    poster: offHoursPoster,
    summary:
      'A streetwear “drop” store for hoodies, crewnecks, cargos and caps, styled like a photocopied zine, with a runway where each look walks toward you as you scroll.',
    body: 'Off Hours is a made-up brand and a showcase store. Browse the drop, tap a garment on the runway to shop it, pick a colour and size, and fill your bag. Checkout is a demo: there’s no payment step and nothing ships.',
    inside: [
      'Runway: four looks walk toward you as you scroll; tap the cap, top or bottom to open a quick view',
      'Tracklist: the drop is split like a record: A1 Hoodies, A2 Crewnecks, B1 Cargos, B2 Caps',
      'Catalogue: 16 products with colourways, size guides and prices in Philippine pesos',
      'Product pages: front and back gallery, colour and size pickers, a sticky add-to-bag bar',
      'Bag: a drawer that remembers your picks, then a demo checkout',
      'Zine look: photocopy grain, halftone, stickers, tape and price tags',
    ],
    built: [
      'React + Vite, with React Router for the shop pages.',
      'GSAP + ScrollTrigger and Lenis (driven by GSAP’s ticker) for the scroll story.',
      'The runway is an image sequence drawn on a canvas and scrubbed by scroll, so it plays smoothly forwards and backwards.',
      'Zustand holds the bag, saved in the browser so it survives a refresh.',
      'AI imagery, labelled on the site: 64 product photos (Google Flow, Nano Banana Pro) and the runway walks (Nano Banana Pro start frames animated with Veo).',
      'Reduced-motion mode swaps the runway for four still looks; the bag, quick view and size guide are accessible native dialogs.',
    ],
    stack: ['React', 'GSAP', 'Lenis', 'Canvas', 'Zustand', 'AI imagery'],
    notes: ['each look walks toward you', 'tap a garment → shop it'],
    doodle: 'hoodie',
    links: {
      code: 'https://github.com/Justine1193/Off-Hours-streetwear-clothing',
      live: 'https://offhoursclothing.vercel.app/',
    },
  },
  {
    id: 'lms-finds',
    title: 'LM’s Finds',
    sample: false,
    status: 'store project',
    type: 'Perfume store & inventory system',
    video: lmsFindsVideo,
    poster: lmsFindsPoster,
    summary:
      'An inventory and point-of-sale system for LM’s Finds, a perfume store, with a public catalogue page in front of it.',
    body: 'Customers browse the fragrances on the public page. Behind the sign-in, the team manages stock, rings up sales and tracks shipments.',
    inside: [
      'Catalogue: a public showcase of the fragrances, with quick views and ways to inquire',
      'Inventory: products, stock adjustments, low-stock flags and an audit history',
      'Barcode scanning: use the camera to look up a product',
      'Point of sale: a cart with held orders',
      'Shipments: courier and tracking records',
      'Reports and roles: analytics, with admin, manager and staff access',
      'Applications: an affiliate and reseller form that sends email receipts',
    ],
    built: [
      'React + Vite, styled with Tailwind CSS.',
      'Firebase: Cloud Firestore for the data, with a local cache in the browser.',
      'Google Apps Script for the Google Sheets side, including backups.',
      'GSAP and Lenis for motion on the public page.',
      'A serverless function with Resend for the application emails.',
    ],
    stack: ['React', 'Firebase', 'Tailwind CSS', 'Apps Script', 'GSAP'],
    notes: ['scan a barcode → find the bottle', 'sell it, stock updates'],
    doodle: 'shelf',
  },
  {
    id: 'internquest',
    title: 'InternQuest',
    sample: false,
    status: 'capstone project',
    type: 'Internship (OJT) platform · mobile & web',
    image: internQuestImage,
    imageAlt: 'The InternQuest management system sign-in page',
    summary:
      'A mobile app and a web system for internships (OJT) at New Era University: students follow their OJT on their phones, and the program is run from the web.',
    body: 'My capstone project for BS Information Technology. Students use the mobile app to track their on-the-job training, work through their requirements and send weekly reports. The companion web system is where internships, students and resources are managed. The web system is live, behind a sign-in.',
    inside: [
      'OJT tracker: students follow their internship from the mobile app',
      'Requirements checklist: what each student still has to hand in',
      'Weekly reports: written and sent from the app',
      'Signature upload: students add their signature in the app',
      'Web system: manage internships, students and resources',
    ],
    built: [
      'Mobile app: React Native with Expo, written in TypeScript.',
      'Web system: React.',
      'Firebase behind both the app and the web system.',
      'Web system deployed on Netlify.',
    ],
    stack: ['React Native', 'Expo', 'TypeScript', 'React', 'Firebase'],
    notes: ['the app: track your OJT', 'the web: run the program'],
    doodle: 'portrait',
    links: {
      live: 'https://internship-quest.netlify.app/',
      liveLabel: 'web system (sign-in) ↗',
    },
  },
]

// "Samples" until at least one real project is in the list
export const WORK_LABEL = PROJECTS.every((p) => p.sample) ? 'Samples' : 'Work'

// ── Page numbers & contents (derived from the list above) ─────────
// Page numbers: cover/contents = 1, hello = 2–3, each project = 2 pages, then process, contact
export const PAGE = {
  hello: 2,
  project: (i) => 4 + i * 2,
  process: 4 + PROJECTS.length * 2,
  contact: 6 + PROJECTS.length * 2,
}

export const TOC = [
  { id: 'hello', label: 'Hello', page: PAGE.hello },
  { id: PROJECTS[0]?.id || 'process', label: WORK_LABEL, page: PAGE.project(0) },
  { id: 'process', label: 'Process', page: PAGE.process },
  { id: 'contact', label: 'Contact', page: PAGE.contact },
]

// ── Process ──────────────────────────────────────────────────────────
export const PROCESS = [
  { title: 'Plan', text: 'What it should do, who it’s for, and how the data fits together.', doodle: 'pencil' },
  { title: 'Build', text: 'I design the data, the sign-in and who can do what, then build it feature by feature.', doodle: 'gears' },
  { title: 'Test & own it', text: 'I check it in a real browser, fix what’s off, and take responsibility for the result.', doodle: 'rocket' },
]

// Shown on the process page. The one place the site talks about building with AI.
export const HONEST_NOTE =
  'I build with AI. Claude is my pair programmer and writes a lot of the code with me, this site included. The ideas, the data design, the reviewing and the testing are mine, and so is the responsibility for what ships.'

// ── Contact ──────────────────────────────────────────────────────────
export const CONTACT = {
  heading: 'let’s make something',
  note: 'Got a project, an idea, or a half-finished sketch? Write to me.',
}
