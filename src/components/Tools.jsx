import { tools } from '../data'

export default function Tools() {
  return (
    <section className="sec tools-sec">
      <h2 className="sec-title">Software<br />& tools</h2>
      <div className="tools">
        {tools.map((t) => (
          <article className="slate" style={{ '--r': t.r }} key={t.name} data-reveal>
            <h3>{t.name}</h3>
            <p>{t.role}</p>
          </article>
        ))}
      </div>
    </section>
  )
}
