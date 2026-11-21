import { useEffect, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import { gsap } from './lib/smooth'
import Hero from './components/Hero'
import About from './components/About'
import Work from './components/Work'
import ProjectModal from './components/ProjectModal'
import Services from './components/Services'
import Tools from './components/Tools'
import Contact from './components/Contact'

export default function App() {
  const [open, setOpen] = useState(null)

  // Wipe-in reveal for anything marked data-reveal
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.utils.toArray('[data-reveal]').forEach((el) =>
        gsap.fromTo(
          el,
          { clipPath: 'inset(0% 100% 0% 0%)' },
          {
            clipPath: 'inset(-30px -30px -30px -30px)',
            duration: 0.9,
            ease: 'power3.out',
            clearProps: 'clipPath',
            scrollTrigger: { trigger: el, start: 'top 88%' },
          }
        )
      )
    })
    return () => ctx.revert()
  }, [])

  return (
    <>
      <header className="nav">
        <a href="#top">ABHAY</a>
        <nav>
          <a href="#work">Work</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>
      <main id="top">
        <Hero />
        <About />
        <Work onOpen={setOpen} />
        <Services />
        <Tools />
        <Contact />
      </main>
      <AnimatePresence>
        {open && <ProjectModal key={open.id} project={open} onClose={() => setOpen(null)} />}
      </AnimatePresence>
    </>
  )
}
