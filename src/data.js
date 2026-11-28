// ─────────────────────────────────────────────────────────────
//  PORTFOLIO DATA — ABHAY
//  Projects, media, services, and profile content.
// ─────────────────────────────────────────────────────────────

export const profile = {
  name: 'Abhay',
  phone: '+91 98958 83423',
  instagram: 'abhay.hq',
  location: '',
  timeZone: '',
  email: '',
  character: '/images/character.png',
}

export const socials = [
  { label: 'Instagram (@abhay.hq)', href: 'https://instagram.com/abhay.hq' },
  { label: 'WhatsApp', href: 'https://wa.me/919895883423' },
  { label: 'YouTube', href: 'https://youtube.com/@abhay.hq' },
]

export const projects = [
  {
    id: 'spider-man',
    title: 'Spider-Man Animation',
    tag: 'Modelling · Rigging · 3D Animation',
    blurb: 'A cinematic Spider-Man animation sequence inspired by the Spider-Verse visual language, featuring high-velocity skyscraper web-swinging, dynamic acrobatics, and full viewport breakdowns.',
    cover: '/images/work/spider-man-cover.jpg',
    info: [['Role', 'Modelling, Rigging & Animation'], ['Software', 'Blender, DaVinci Resolve'], ['Year', '2024']],
    media: [
      { type: 'video', src: '/media/work/spider-man-1.mp4', title: 'Spider-Man 3D Animation — Cut 01' },
      { type: 'video', src: '/media/work/spider-man-2.mp4', title: 'Spider-Man City Sequence — Cut 02' },
      { type: 'video', src: '/media/work/spider-man-viewport.mp4', title: 'Render vs. Viewport Breakdown' },
    ],
  },
  {
    id: 'dualsense',
    title: 'PS5 DualSense Controller',
    tag: '3D Product Animation · Commercial',
    blurb: 'Commercial 3D product animation showcasing the PlayStation 5 DualSense wireless controller, featuring cinematic studio lighting, dynamic camera motion, and a clay viewport breakdown.',
    cover: '/images/work/dualsense-cover.jpg',
    info: [['Role', 'Lighting, Shading & Animation'], ['Software', 'Blender, DaVinci Resolve'], ['Year', '2024']],
    media: [
      { type: 'video', src: '/media/work/dualsense-commercial.mp4', title: 'DualSense Commercial Animation' },
      { type: 'video', src: '/media/work/dualsense-viewport.mp4', title: 'Render vs. Viewport Comparison' },
    ],
  },
  {
    id: 'iron-giant',
    title: 'The Iron Giant',
    tag: '3D Modelling · Environment · Animation',
    blurb: 'Detailed 3D character model and animated scene of the legendary Iron Giant towering over an autumn pine forest under a dusky sky.',
    cover: '/images/work/iron-giant-cover.jpg',
    info: [['Role', 'Modelling, Environment & Animation'], ['Software', 'Blender'], ['Year', '2024']],
    media: [
      { type: 'video', src: '/media/work/iron-giant-anim.mp4', title: 'Iron Giant 3D Scene Animation' },
      { type: 'image', src: '/images/work/iron-giant-render.jpg', alt: 'Iron Giant 3D Model 4K Render', title: 'Iron Giant 3D Model Render' },
    ],
  },
  {
    id: 'destiny',
    title: 'Destiny — Lyrical Animation',
    tag: '3D Animation · Kinetic Typography',
    blurb: 'Moody and cinematic 3D lyrical animation featuring custom character modelling, rain simulation, dynamic neon backlighting, and synced kinetic typography.',
    cover: '/images/work/destiny-cover.jpg',
    info: [['Role', 'Direction, 3D Animation & Motion Design'], ['Software', 'Blender, After Effects'], ['Year', '2024']],
    media: [
      { type: 'video', src: '/media/work/destiny-anim.mp4', title: 'Destiny 3D Lyrical Animation' },
    ],
  },
  {
    id: 'stylized-character',
    title: 'Stylized Low-Poly Character',
    tag: 'Character Design · Rigging · Animation',
    blurb: 'Original stylized low-poly character concept modelled, textured, and rigged from scratch, animated to music with expressive motion design.',
    cover: '/images/work/stylized-char-cover.jpg',
    info: [['Role', 'Character Modelling, Rigging & Animation'], ['Software', 'Blender'], ['Year', '2024']],
    media: [
      { type: 'video', src: '/media/work/stylized-char-anim.mp4', title: 'Stylized Character 3D Animation' },
      { type: 'image', src: '/images/work/stylized-char.jpg', alt: '3D Low Poly Character Stylized', title: '3D Low Poly Character' },
      { type: 'image', src: '/images/work/stylized-char-duo.png', alt: '3D Characters Rigged & Modeled Duo Skyfall', title: 'Skyfall Character Duo' },
    ],
  },
  {
    id: 'skyfall-breakdown',
    title: 'Skyfall Animation Breakdown',
    tag: 'Character Animation · Multi-pass Breakdown',
    blurb: 'Multi-pass production breakdown showing Viewport wireframes, Material Preview, and Final Render of a dynamic free-fall character sequence.',
    cover: '/images/work/skyfall-cover.jpg',
    info: [['Role', 'Animation & Shading Breakdown'], ['Software', 'Blender, DaVinci Resolve'], ['Year', '2024']],
    media: [
      { type: 'video', src: '/media/work/skyfall-breakdown.mp4', title: 'Multi-pass Production Breakdown' },
    ],
  },
  {
    id: 'lego',
    title: 'LEGO Cinematic Render',
    tag: 'Lighting · Composition · Photorealistic Render',
    blurb: 'Photorealistic macro render of LEGO minifigures exploring miniature architecture, with cinematic depth-of-field, atmospheric dust, and anamorphic lens flares.',
    cover: '/images/work/lego-cover.jpg',
    info: [['Role', 'Lighting & Rendering'], ['Software', 'Blender Cycles'], ['Year', '2024']],
    media: [
      { type: 'image', src: '/images/work/lego-render.png', alt: 'LEGO Minifigures Cinematic 1080p Render', title: 'LEGO Cinematic Render' },
    ],
  },
  {
    id: 'motion-graphics',
    title: 'Motion Graphics & VFX',
    tag: 'Motion Graphics · Visual Effects · Compositing',
    blurb: 'High-energy motion design and compositing featuring thermal inverse effects, floating embers, and kinetic visual rhythm.',
    cover: '/images/work/motion-graphics-cover.jpg',
    info: [['Role', 'Motion Design & Visual Effects'], ['Software', 'After Effects'], ['Year', '2024']],
    media: [
      { type: 'video', src: '/media/work/motion-graphics.mp4', title: 'After Effects Motion Graphics Reel' },
    ],
  },
  {
    id: 'anime-2d',
    title: '2D Anime Action Animation',
    tag: '2D Animation · Hand-drawn · Character Action',
    blurb: 'Frame-by-frame 2D character action animation showcasing explosive energy, dynamic smear frames, and vibrant anime-style effects.',
    cover: '/images/work/2d-anim-cover.jpg',
    info: [['Role', '2D Animation & Effects'], ['Software', 'Blender, After Effects'], ['Year', '2024']],
    media: [
      { type: 'video', src: '/media/work/2d-action-anim.mp4', title: '2D Action Animation Clip' },
    ],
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
