import { createElement, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowDown, Bot, Cloud, Eye, Gem, Layers, ServerCog, Sparkles, Target } from 'lucide-react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Reveal from '../components/Reveal.jsx'
import TiltCard from '../components/TiltCard.jsx'
import Founders from '../sections/Founders.jsx'
import usePageMeta from '../hooks/usePageMeta.js'
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion.js'
import '../styles/about.css'

gsap.registerPlugin(ScrollTrigger)

const aboutCards = [
  {
    title: 'Our Mission',
    description: 'To empower businesses through innovative technology, creative digital solutions, and reliable infrastructure.',
    Icon: Target,
  },
  {
    title: 'Our Vision',
    description: 'To become a trusted technology partner for businesses by making digital transformation accessible, scalable, and impactful.',
    Icon: Eye,
  },
  {
    title: 'Our Values',
    description: 'Accountability, craftsmanship, and growth — for our clients and for our team, in equal measure.',
    Icon: Gem,
  },
  {
    title: 'What Makes Us Different',
    description: 'Software, web, infrastructure, creative and marketing under one accountable roof — no handoffs, no guesswork.',
    Icon: Sparkles,
  },
]

const capabilities = [
  { label: 'Software Development', Icon: Layers, position: 'software' },
  { label: 'AI Solutions', Icon: Bot, position: 'ai' },
  { label: 'Digital Platforms', Icon: Cloud, position: 'platforms' },
  { label: 'Scalable Infrastructure', Icon: ServerCog, position: 'infrastructure' },
]

export default function About() {
  const pageRef = useRef(null)
  const reducedMotion = usePrefersReducedMotion()
  usePageMeta(
    'About LexionTech Solution | IT & Software Company in Pollachi & Coimbatore',
    'Learn about LexionTech Solution, a technology and software solutions company based in Pollachi serving Coimbatore — our mission, vision, values, and founders.',
  )

  useEffect(() => {
    if (reducedMotion) return undefined

    const context = gsap.context(() => {
      gsap.fromTo('.about-story-art-frame', {
        y: 28,
        scale: 0.94,
      }, {
        y: 0,
        scale: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: '#about-story',
          start: 'top 88%',
          end: 'center 45%',
          scrub: 0.7,
        },
      })
      gsap.fromTo('.about-portal-art', {
        scale: 0.88,
        opacity: 0.58,
      }, {
        scale: 1,
        opacity: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: '.about-closing-cta',
          start: 'top 92%',
          end: 'center 55%',
          scrub: 0.8,
        },
      })
    }, pageRef)

    return () => context.revert()
  }, [reducedMotion])

  return (
    <div className="page active about-page" id="route-about" ref={pageRef}>
      <section className="about-hero" id="about-hero">
        <div className="about-hero-atmosphere" aria-hidden="true" />
        <div className="about-hero-particles" aria-hidden="true" />
        <div className="container about-hero-layout">
          <Reveal className="about-hero-copy">
            <p className="about-eyebrow"><span />ABOUT LEXIONTECH</p>
            <h1 className="about-hero-title">
              <span>WE ARE</span>
              <span className="grad-text">LEXIONTECH.</span>
            </h1>
            <p className="about-hero-description">
              We bring technology, creativity and intelligent solutions together to help businesses build, transform and grow.
            </p>
            <div className="about-hero-actions">
              <Link to="/about#about-story" className="btn btn-primary">
                Explore Our Journey <span aria-hidden="true">→</span>
              </Link>
              <Link to="/contact#contact-form" className="btn btn-ghost">Start a Project</Link>
            </div>
          </Reveal>
          <ul className="about-capabilities" aria-label="Technology capabilities">
            {capabilities.map(({ label, Icon, position }) => (
              <li className={`about-capability about-capability-${position}`} key={label}>
                {createElement(Icon, { size: 17, 'aria-hidden': true })}
                <span>{label}</span>
              </li>
            ))}
          </ul>
        </div>
        <Link to="/about#about-story" className="about-scroll-indicator">
          <span className="about-scroll-mouse" aria-hidden="true" />
          <span>SCROLL TO EXPLORE</span>
          <ArrowDown size={15} aria-hidden="true" />
        </Link>
      </section>

      <section className="section about-story" id="about-story">
        <div className="about-story-backdrop" data-parallax="0.03" aria-hidden="true" />
        <div className="container about-story-layout">
          <Reveal className="about-story-visual" aria-hidden="true">
            <div className="about-story-art-frame">
              <span className="about-story-orbit about-story-orbit-a" />
              <span className="about-story-orbit about-story-orbit-b" />
              <span className="about-story-cube about-story-cube-a" />
              <span className="about-story-cube about-story-cube-b" />
              <span className="about-story-cube about-story-cube-c" />
              <span className="about-story-ground-glow" />
            </div>
          </Reveal>
          <Reveal className="about-story-copy">
            <p className="about-eyebrow"><span />OUR STORY</p>
            <h2 className="section-title">
              MORE THAN A<br /><span className="grad-text">TECHNOLOGY COMPANY.</span>
            </h2>
            <p>
              LexionTech is a technology and digital solutions company helping businesses establish, manage, automate, and grow their digital presence. We don&apos;t just build websites — we build digital experiences and technology solutions that help businesses grow.
            </p>
          </Reveal>
        </div>
      </section>

      <section className="section about-foundation" id="about-foundation">
        <div className="about-foundation-glow" aria-hidden="true" />
        <div className="container">
          <Reveal as="p" className="about-eyebrow about-eyebrow-center"><span />OUR FOUNDATION</Reveal>
          <Reveal as="h2" className="section-title center about-foundation-title">
            MISSION, VISION &amp; VALUES
          </Reveal>
          <Reveal className="about-values-grid">
            {aboutCards.map(({ title, description, Icon }) => (
              <TiltCard className="about-value-card glass" key={title}>
                <span className="about-value-icon">{createElement(Icon, { size: 28, strokeWidth: 1.7, 'aria-hidden': true })}</span>
                <h3>{title}</h3>
                <p>{description}</p>
              </TiltCard>
            ))}
          </Reveal>
        </div>
      </section>

      <Founders leadership />

      <section className="about-closing-cta" id="about-closing-cta">
        <div className="about-cta-atmosphere" aria-hidden="true">
          <span className="about-cta-ridge about-cta-ridge-back" />
          <span className="about-cta-ridge about-cta-ridge-front" />
          <span className="about-cta-stars" />
        </div>
        <div className="container about-cta-layout">
          <div className="about-portal-art" aria-hidden="true">
            <span className="about-portal-halo" />
            <span className="about-portal-ring" />
            <span className="about-portal-core" />
            <span className="about-portal-ground" />
          </div>
          <Reveal className="about-cta-copy">
            <p className="about-eyebrow"><span />THE NEXT CHAPTER</p>
            <h2 className="section-title">
              LET&apos;S BUILD<br /><span className="grad-text">WHAT&apos;S NEXT.</span>
            </h2>
            <p>Have an idea or a business challenge? Let&apos;s create something meaningful together.</p>
            <Link to="/contact#contact-form" className="btn btn-primary">
              Start a Project <span aria-hidden="true">→</span>
            </Link>
          </Reveal>
        </div>
      </section>
    </div>
  )
}
