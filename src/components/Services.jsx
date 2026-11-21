import { services } from '../data'
import Icon from './Icons'

export default function Services() {
  return (
    <section className="sec">
      <h2 className="sec-title">What I do</h2>
      <ul className="svc-list">
        {services.map((s) => (
          <li className="svc" key={s.id} data-reveal>
            <Icon id={s.id} />
            {s.name}
          </li>
        ))}
      </ul>
    </section>
  )
}
