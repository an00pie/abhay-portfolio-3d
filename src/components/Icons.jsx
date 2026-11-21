// Hand-drawn style line icons, one per service id in data.js
const paths = {
  modelling: (<><path d="M24 5 41 14v20L24 43 7 34V14z" /><path d="M7 14l17 9 17-9M24 23v20" /></>),
  animation: (<><circle cx="36" cy="12" r="6" /><path d="M4 42C12 42 20 30 28 18M4 34c6 0 12-8 18-16" /></>),
  product: (<><path d="M19 4h10v7H19zM15 11h18v32H15z" /><path d="M21 22h6v10h-6z" /></>),
  motion: (<><path d="M14 8l26 16-26 16z" /><path d="M4 16h4M2 24h6M4 32h4" /></>),
  character: (<><circle cx="24" cy="9" r="4" /><path d="M24 13v16M10 20l14-3 14 3M24 29 14 43M24 29l10 14" /><circle cx="10" cy="20" r="2" /><circle cx="38" cy="20" r="2" /></>),
  environment: (<><path d="M3 40 17 16l8 12 6-8 14 20z" /><circle cx="36" cy="10" r="4" /></>),
  video: (<><path d="M4 10h40M4 22h18v8H4zM26 22h18v8H26zM4 38h40" /></>),
}

export default function Icon({ id }) {
  return <svg viewBox="0 0 48 48" aria-hidden="true" strokeWidth="2.5">{paths[id]}</svg>
}
