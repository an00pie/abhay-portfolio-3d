import { useEffect } from 'react'
import { motion } from 'framer-motion'

const closed = 'polygon(100% 0,100% 0,100% 100%,100% 100%)'
const opened = 'polygon(0 0,100% 0,100% 100%,0 100%)'

export default function ProjectModal({ project, onClose }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    return () => window.removeEventListener('keydown', k)
  }, [onClose])

  const media = project.media.length ? project.media : [null, null, null]

  return (
    <motion.div
      className="modal"
      data-lenis-prevent
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
      initial={{ clipPath: closed }}
      animate={{ clipPath: opened }}
      exit={{ clipPath: closed }}
      transition={{ duration: 0.6, ease: [0.76, 0, 0.24, 1] }}
    >
      <button className="close" onClick={onClose}>Close ✕</button>
      <div className="modal-head">
        <small>{project.tag}</small>
        <h2>{project.title}</h2>
        <p>{project.blurb}</p>
        <dl>
          {project.info.map(([k, v]) => (
            <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
      </div>
      <div className="modal-media">
        {media.map((m, i) =>
          !m ? (
            <div className="slot" key={i}>Add media for this project in src/data.js</div>
          ) : m.type === 'video' ? (
            <video key={i} src={m.src} controls playsInline preload="metadata" />
          ) : (
            <img key={i} src={m.src} alt={`${project.title} ${i + 1}`} loading="lazy" />
          )
        )}
      </div>
    </motion.div>
  )
}
