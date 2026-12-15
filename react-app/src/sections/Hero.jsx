import { useEffect, useRef, useState } from 'react'
import { Bot, Braces, Cloud, Cpu } from 'lucide-react'
import { Link } from 'react-router-dom'
import Reveal from '../components/Reveal.jsx'
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion.js'

const specialties = [
  'INTELLIGENT SOFTWARE',
  'PRACTICAL AI SOLUTIONS',
  'DIGITAL PLATFORMS',
  'SCALABLE INFRASTRUCTURE',
]

export default function Hero() {
  const heroRef = useRef(null)
  const [specialtyIndex, setSpecialtyIndex] = useState(0)
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    if (reducedMotion) return undefined

    const timer = window.setInterval(() => {
      setSpecialtyIndex((index) => (index + 1) % specialties.length)
    }, 2800)
    return () => window.clearInterval(timer)
  }, [reducedMotion])

  const updateSpotlight = (event) => {
    if (event.pointerType !== 'mouse') return
    const bounds = heroRef.current.getBoundingClientRect()
    const x = ((event.clientX - bounds.left) / bounds.width) * 100
    const y = ((event.clientY - bounds.top) / bounds.height) * 100
    heroRef.current.style.setProperty('--spotlight-x', `${x.toFixed(2)}%`)
    heroRef.current.style.setProperty('--spotlight-y', `${y.toFixed(2)}%`)
  }

  const resetSpotlight = () => {
    heroRef.current?.style.removeProperty('--spotlight-x')
    heroRef.current?.style.removeProperty('--spotlight-y')
  }

  return (
    <section
      className="hero hero-immersive"
      id="home"
      ref={heroRef}
      onPointerMove={updateSpotlight}
      onPointerLeave={resetSpotlight}
    >
      <div className="hero-aurora" aria-hidden="true">
        <span className="hero-aurora-wave hero-aurora-wave-a" />
        <span className="hero-aurora-wave hero-aurora-wave-b" />
      </div>
      <div className="hero-grid" aria-hidden="true" />
      <div className="hero-spotlight" aria-hidden="true" />
      <div className="hero-glow" data-parallax="0.08" aria-hidden="true" />
      <div className="hero-orb hero-orb-a" data-parallax="0.12" aria-hidden="true" />
      <div className="hero-orb hero-orb-b" data-parallax="-0.1" aria-hidden="true" />
      <div className="hero-tech-floats" aria-hidden="true">
        <div className="hero-tech-chip hero-tech-chip-ai"><Bot size={17} /><span>AI</span></div>
        <div className="hero-tech-chip hero-tech-chip-code"><Braces size={17} /><span>CODE</span></div>
        <div className="hero-tech-chip hero-tech-chip-cloud"><Cloud size={17} /><span>CLOUD</span></div>
        <div className="hero-tech-chip hero-tech-chip-cpu"><Cpu size={17} /><span>SYSTEMS</span></div>
      </div>
      <Reveal className="hero-content">
        <p className="eyebrow">BRANDING &nbsp;·&nbsp; MARKETING &nbsp;·&nbsp; GROWING</p>
        <p className="hero-specialty" aria-hidden="true">
          <span className="hero-specialty-label">FOCUSED ON</span>
          <span key={specialtyIndex} className="hero-specialty-value">{specialties[specialtyIndex]}</span>
        </p>
        <h1 className="hero-title">
          <span className="hero-title-line">BUILDING INTELLIGENT</span>
          <span className="hero-title-line grad-text">DIGITAL EXPERIENCES.</span>
        </h1>
        <p className="hero-sub">
          We engineer powerful software, intelligent AI solutions, modern digital platforms and scalable technology infrastructure that move businesses forward.
        </p>
        <div className="hero-ctas">
          <Link to="/#services" className="btn btn-primary">Explore Our Services</Link>
          <Link to="/contact#contact-form" className="btn btn-ghost">Start Your Project</Link>
        </div>
        <p className="hero-trust-note">From first idea to reliable infrastructure.</p>
      </Reveal>
    </section>
  )
}
