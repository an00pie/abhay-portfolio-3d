// ─────────────────────────────────────────────────────────────
//  EDIT YOUR CONTENT HERE. Everything on the site comes from this file.
//  Images live in /public/images (e.g. /images/work/car-1.jpg).
// ─────────────────────────────────────────────────────────────

export const profile = {
  name: 'Abhay',
  location: '', // City to display in the header.
  timeZone: '', // IANA time zone for this city. Blank uses the visitor's clock.
  email: 'hello@yourdomain.com', // TODO: your email
  character: '/images/character.png',
}

export const socials = [
  { label: 'Instagram', href: 'https://instagram.com/yourhandle' }, // TODO
  { label: 'Behance', href: 'https://behance.net/yourhandle' }, // TODO
  { label: 'YouTube', href: 'https://youtube.com/@yourhandle' }, // TODO
]

// cover: '' shows a placeholder panel. media: [] shows empty slots in the project page.
// media items: { type: 'image' | 'video', src: '/images/work/file.jpg' }
export const projects = [
  {
    id: 'spider-man',
    title: 'Spider-Man Animation',
    tag: 'Modelling · Texturing · Rigging · Animation',
    blurb: 'A character modelling, texturing, rigging and animation project inspired by the Spider-Verse aesthetic.',
    cover: '',
    info: [['Role', '—'], ['Software', 'Blender'], ['Year', '—']],
    media: [],
  },
  {
    id: 'perfume',
    title: 'Perfume Product Animation',
    tag: '3D Product Animation',
    blurb: 'A cinematic 3D product animation featuring a Davidoff perfume bottle.',
    cover: '',
    info: [['Role', '—'], ['Software', '—'], ['Year', '—']],
    media: [],
  },
  {
    id: 'cars',
    title: 'Car Renders',
    tag: 'Automotive',
    blurb: 'Realistic automotive renders and cinematic scenes.',
    cover: '',
    info: [['Role', '—'], ['Software', 'Blender'], ['Year', '—']],
    media: [],
  },
  {
    id: 'loops',
    title: 'Surreal 3D Loops',
    tag: 'Experimental',
    blurb: 'Experimental 3D animations exploring motion, composition and visual storytelling.',
    cover: '',
    info: [['Role', '—'], ['Software', 'Blender'], ['Year', '—']],
    media: [],
  },
  {
    id: 'product-viz',
    title: 'Product Visualization',
    tag: 'Concept Ads',
    blurb: 'Conceptual product advertisements and 3D product animations.',
    cover: '',
    info: [['Role', '—'], ['Software', '—'], ['Year', '—']],
    media: [],
  },
  {
    id: 'environments',
    title: 'Environment Design',
    tag: 'Environments',
    blurb: 'Detailed 3D environments and cinematic compositions.',
    cover: '',
    info: [['Role', '—'], ['Software', 'Blender'], ['Year', '—']],
    media: [],
  },
]

export const services = [
  { id: 'modelling', name: '3D Modelling' },
  { id: 'animation', name: '3D Animation' },
  { id: 'product', name: 'Product Visualization' },
  { id: 'motion', name: 'Motion Graphics' },
  { id: 'character', name: 'Character Animation' },
  { id: 'environment', name: 'Environment Design' },
  { id: 'video', name: 'Video Editing' },
]

export const tools = [
  { name: 'Blender', role: 'Modelling, rigging, animation, rendering', r: '-2.5deg' },
  { name: 'After Effects', role: 'Motion design and compositing', r: '1.8deg' },
  { name: 'DaVinci Resolve', role: 'Editing and colour', r: '-1deg' },
]
