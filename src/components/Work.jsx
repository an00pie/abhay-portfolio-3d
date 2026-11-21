import { projects } from '../data'

export default function Work({ onOpen }) {
  return (
    <section id="work" className="sec work">
      <h2 className="sec-title">Selected<br />work</h2>
      <div className="work-grid">
        {projects.map((p, i) => (
          <div key={p.id} className={`cell p${i + 1}`} data-reveal>
            <button className="panel" onClick={() => onOpen(p)} aria-label={`Open ${p.title}`}>
              {p.cover ? <img src={p.cover} alt={p.title} loading="lazy" /> : <div className="ph" />}
              <span className="label">
                <small>{p.tag}</small>
                <b>{p.title}</b>
              </span>
            </button>
          </div>
        ))}
      </div>
    </section>
  )
}
