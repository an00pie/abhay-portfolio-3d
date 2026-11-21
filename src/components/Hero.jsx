import { useEffect, useRef } from 'react'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import { gsap } from '../lib/smooth'
import Crown from './Crown'
import Character3D from './Character3D'
import { morph } from '../lib/progress'
import { profile } from '../data'

export default function Hero() {
  const root = useRef()
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 80, damping: 15 })
  const sy = useSpring(my, { stiffness: 80, damping: 15 })
  const rotateY = useTransform(sx, [-1, 1], [-6, 6])
  const rotateX = useTransform(sy, [-1, 1], [5, -5])
  const x = useTransform(sx, [-1, 1], [-14, 14])

  useEffect(() => {
    const ctx = gsap.context(() => {
      // comic → 3D: halftone dots in the illustration shrink away as you scroll
      const panel = root.current.querySelector('.hero-panel')
      gsap.to(morph, {
        v: 1, ease: 'none',
        scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom bottom', scrub: 0.6 },
        onUpdate: () => {
          const v = Math.min(1, morph.v / 0.8)
          panel.style.setProperty('--dot', `${(1 - v) * 6.6}px`)
          panel.style.setProperty('--on', morph.v > 0.8 ? 0 : 1)
        },
      })
      gsap.from('.hero h1 .line span', { yPercent: 110, duration: 1, stagger: 0.12, ease: 'power4.out', delay: 0.2 })
      gsap.from('.hero-panel', {
        clipPath: 'polygon(8% 0,8% 0,8% 94%,0 100%)',
        duration: 1.2,
        ease: 'power3.inOut',
      })
      gsap.from('.hero-sub > *', { opacity: 0, y: 20, stagger: 0.1, delay: 0.9, duration: 0.8 })
    }, root)
    return () => ctx.revert()
  }, [])

  const onMove = (e) => {
    mx.set((e.clientX / window.innerWidth) * 2 - 1)
    my.set((e.clientY / window.innerHeight) * 2 - 1)
  }

  return (
    <section className="hero-wrap" ref={root}>
    <div className="hero" onPointerMove={onMove}>
      <div className="hero-text">
        <h1>
          <span className="line"><span>Hey,</span></span>
          <span className="line"><span>I’m</span></span>
          <span className="line"><span>Abhay.</span></span>
        </h1>
        <div className="hero-sub">
          <p className="kicker">3D artist. Visual storyteller. Creative mind.</p>
          <p>I create immersive 3D visuals, cinematic animations and digital experiences.</p>
          <a className="btn" href="#work">Explore my work</a>
        </div>
      </div>
      <div className="hero-art">
        <div className="hero-panel">
          <Character3D className="char3d" />
          <motion.div className="hero-tilt" style={{ rotateX, rotateY, x, transformPerspective: 900 }}>
            <img src={profile.character} alt="Comic-style illustration of Abhay sitting on a concrete ledge" />
          </motion.div>
        </div>
        <Crown />
        <span className="hint">Scroll · comic → 3D</span>
      </div>
    </div>
    </section>
  )
}
