import { projects } from '../data'

export const count = projects.length
export const wrap = n => ((n % count) + count) % count
export const number = n => String(n + 1).padStart(3, '0')
export const colors = [
  '#d37874', '#b3b890', '#8fa4b2', '#b6a4d3', '#e4ac78', '#9cb8ab',
  '#cf7b95', '#7ba7cf', '#d49b6a', '#79bfa8', '#a88bc7', '#bda57b'
]
export function readLocation() {
  const path = window.location.pathname.replace(/\/$/, '')
  const hash = window.location.hash.slice(1)
  const index = projects.findIndex(p => path === `/work/${p.id}`)
  if (index >= 0) return { work: true, panel: 'project', index }
  const saved = history.state?.portfolio
  const panel = ['about', 'selected', 'contact'].includes(hash) ? hash : ''
  return { work: hash === 'work' || Boolean(panel && saved?.work), panel, index: saved?.index ?? 0 }
}
