import { profile } from '../data'

export default function About() {
  return (
    <section id="about" className="sec about">
      <div className="about-img" data-reveal>
        <img src={profile.character} alt="" loading="lazy" />
      </div>
      <div className="about-copy">
        <h2 className="sec-title">The artist<br />behind<br />the render</h2>
        <p className="caption" data-reveal>I’m a 3D artist and animator working mainly in Blender.</p>
        <p className="caption" data-reveal>
          Cinematic visuals, product ads, car renders, surreal loops, characters and environments, then cut together
          in After Effects and DaVinci Resolve.
        </p>
        <p className="caption" data-reveal>Always learning, always experimenting. Every project pushes the craft a little further.</p>
      </div>
    </section>
  )
}
