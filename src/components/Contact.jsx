import { profile, socials } from '../data'

export default function Contact() {
  return (
    <section id="contact" className="sec contact">
      <h2>Have an idea?<br />Let’s make it real.</h2>
      <a className="mail" href={`mailto:${profile.email}`}>{profile.email}</a>
      <div className="socials">
        {socials.map((s) => (
          <a key={s.label} href={s.href} target="_blank" rel="noreferrer">{s.label}</a>
        ))}
      </div>
    </section>
  )
}
