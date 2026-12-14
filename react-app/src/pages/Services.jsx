import { useEffect, useRef, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Reveal from '../components/Reveal.jsx'
import ServicesOrbitalScene from '../components/ServicesOrbitalScene.jsx'
import usePageMeta from '../hooks/usePageMeta.js'
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion.js'
import { SERVICE_ICONS, SERVICES } from '../data/siteData.js'
import '../styles/services.css'

gsap.registerPlugin(ScrollTrigger)

const serviceAccents = ['#d692ff', '#be76ff', '#9c8bff', '#ee80dc']

function DetailList({ title, items, type = 'list' }) {
  const List = type === 'process' ? 'ol' : 'ul'

  return (
    <section className={`service-detail-group service-detail-${type}`}>
      <h3>{title}</h3>
      {type === 'stack' ? (
        <div className="service-tech-list">
          {items.map((item) => <span className="service-tech-badge" key={item}>{item}</span>)}
        </div>
      ) : (
        <List>
          {items.map((item, index) => <li key={`${index}-${item}`}>{item}</li>)}
        </List>
      )}
    </section>
  )
}

export default function Services() {
  const location = useLocation()
  const pageRef = useRef(null)
  const [openId, setOpenId] = useState(null)
  const reducedMotion = usePrefersReducedMotion()

  usePageMeta(
    'Services | LexionTech Solution',
    'Explore LexionTech software, infrastructure, and digital marketing services.',
  )

  useEffect(() => {
    let frame = 0
    const id = decodeURIComponent(location.hash.slice(1))
    const service = SERVICES.find((entry) => entry.id === id)
    if (!service) {
      setOpenId(null)
      return undefined
    }
    setOpenId(service.id)
    frame = window.requestAnimationFrame(() => {
      document.getElementById(service.id)?.scrollIntoView({
        behavior: reducedMotion ? 'auto' : 'smooth',
        block: 'center',
      })
    })
    return () => window.cancelAnimationFrame(frame)
  }, [location.hash, reducedMotion])

  useEffect(() => {
    if (reducedMotion) return undefined
    const context = gsap.context(() => {
      const entrance = gsap.timeline({ defaults: { ease: 'power3.out' } })
      entrance
        .fromTo('.services-hero-eyebrow', { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.52 })
        .fromTo('.services-hero-title', { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: 0.7 }, '-=0.28')
        .fromTo('.services-hero-description', { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.55 }, '-=0.38')
        .fromTo('.services-hero-actions, .services-stat', { autoAlpha: 0, y: 14 }, {
          autoAlpha: 1,
          y: 0,
          duration: 0.48,
          stagger: 0.08,
        }, '-=0.25')
        .fromTo('.services-hero-art', { autoAlpha: 0, scale: 0.92 }, {
          autoAlpha: 1,
          scale: 1,
          duration: 0.9,
          ease: 'power2.out',
        }, '-=0.72')

      gsap.to('.services-hero-halo', {
        yPercent: 14,
        ease: 'none',
        scrollTrigger: {
          trigger: '.services-hero',
          start: 'top top',
          end: 'bottom top',
          scrub: 0.7,
        },
      })
    }, pageRef)

    return () => context.revert()
  }, [reducedMotion])

  useEffect(() => {
    if (reducedMotion || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      return undefined
    }
    const cards = pageRef.current?.querySelectorAll('.service-showcase-card') ?? []
    const onPointerMove = (event) => {
      const card = event.currentTarget
      if (card.classList.contains('is-expanded')) return
      const rect = card.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      const x = (event.clientX - rect.left) / rect.width - 0.5
      const y = (event.clientY - rect.top) / rect.height - 0.5
      card.style.setProperty('--service-tilt-x', `${(-y * 5).toFixed(2)}deg`)
      card.style.setProperty('--service-tilt-y', `${(x * 7).toFixed(2)}deg`)
      card.style.setProperty('--service-pointer-x', `${(event.clientX - rect.left).toFixed(1)}px`)
      card.style.setProperty('--service-pointer-y', `${(event.clientY - rect.top).toFixed(1)}px`)
    }
    const resetTilt = (event) => {
      const card = event.currentTarget
      card.style.removeProperty('--service-tilt-x')
      card.style.removeProperty('--service-tilt-y')
      card.style.removeProperty('--service-pointer-x')
      card.style.removeProperty('--service-pointer-y')
    }
    cards.forEach((card) => {
      card.addEventListener('pointermove', onPointerMove)
      card.addEventListener('pointerleave', resetTilt)
      card.addEventListener('pointercancel', resetTilt)
    })
    return () => {
      cards.forEach((card) => {
        card.removeEventListener('pointermove', onPointerMove)
        card.removeEventListener('pointerleave', resetTilt)
        card.removeEventListener('pointercancel', resetTilt)
        resetTilt({ currentTarget: card })
      })
    }
  }, [reducedMotion])

  return (
    <div className="page active services-page" id="route-services" ref={pageRef}>
      <section className="services-hero" id="services-overview">
        <div className="services-hero-halo" aria-hidden="true" />
        <div className="services-hero-grid" aria-hidden="true" />
        <div className="container services-hero-layout">
          <div className="services-hero-copy">
            <p className="services-hero-eyebrow"><span />OUR SERVICES</p>
            <h1 className="services-hero-title">
              Technology Solutions That Create <span className="services-impact">Impact</span>
            </h1>
            <p className="services-hero-description">
              End-to-end digital solutions to build, scale, and run your business seamlessly.
            </p>
            <div className="services-hero-actions">
              <a className="btn btn-primary" href="#services-catalog">
                Explore Services <span aria-hidden="true">↓</span>
              </a>
              <Link className="btn btn-ghost" to="/contact">Talk to Us <span aria-hidden="true">↗</span></Link>
            </div>
            <dl className="services-stats" aria-label="LexionTech services and experience">
              <div className="services-stat">
                <dt>12+</dt>
                <dd>Services</dd>
              </div>
              <div className="services-stat">
                <dt>20+</dt>
                <dd>Technologies</dd>
              </div>
              <div className="services-stat">
                <dt>10+</dt>
                <dd>Projects Delivered</dd>
              </div>
            </dl>
          </div>
          <div
            className="services-hero-art"
            role="img"
            aria-label="A LexionTech branded 3D cube surrounded by twelve orbiting service nodes"
          >
            <div className="services-scene-glow" aria-hidden="true" />
            <ServicesOrbitalScene />
            <span className="services-scene-label services-scene-label-top" aria-hidden="true">
              <span className="services-live-dot" /> 12 SERVICE MODULES
            </span>
            <span className="services-scene-label services-scene-label-bottom" aria-hidden="true">
              CONNECTED TECHNOLOGY
            </span>
          </div>
        </div>
        <a className="services-scroll-cue" href="#services-catalog" aria-label="Scroll to all services">
          <span aria-hidden="true" />
          <span>SCROLL TO EXPLORE</span>
        </a>
      </section>

      <section className="services-catalog" id="services-catalog">
        <div className="services-catalog-light" aria-hidden="true" />
        <div className="container">
          <Reveal as="p" className="services-section-kicker">OUR EXPERTISE</Reveal>
          <Reveal as="h2" className="services-section-title">
            A complete toolkit for <span className="services-impact">what&apos;s next.</span>
          </Reveal>
          <Reveal as="p" className="services-section-description">
            Explore each service to see its overview, deliverables, process, and technology stack.
          </Reveal>

          <Reveal className="services-grid services-catalog-grid">
            {SERVICES.map((service, index) => {
              const isOpen = openId === service.id
              return (
                <article
                  className={`service-card service-showcase-card${isOpen ? ' is-expanded' : ''}`}
                  data-id={service.id}
                  id={service.id}
                  key={service.id}
                  style={{ '--service-accent': serviceAccents[index % serviceAccents.length] }}
                >
                  <button
                    className="service-card-trigger"
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`service-details-${service.id}`}
                    onClick={() => setOpenId((current) => current === service.id ? null : service.id)}
                  >
                    <span className="service-card-topline">
                      <span className="service-code">{service.code}</span>
                      <span className="service-icon" aria-hidden="true">
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                          <g dangerouslySetInnerHTML={{ __html: SERVICE_ICONS[service.id] || '' }} />
                        </svg>
                      </span>
                      <span className="service-icon-orbit" aria-hidden="true" />
                    </span>
                    <span className="service-card-title" role="heading" aria-level="3">{service.title}</span>
                    <span className="service-card-summary">{service.summary}</span>
                    <span className="service-card-link">
                      {isOpen ? 'Close Service' : 'Explore Service'}
                      <span className="service-card-arrow" aria-hidden="true">{isOpen ? '−' : '↗'}</span>
                    </span>
                    <span className="service-card-focus" aria-hidden="true" />
                  </button>

                  <div
                    className="service-details"
                    id={`service-details-${service.id}`}
                    aria-hidden={!isOpen}
                    inert={!isOpen}
                  >
                    <div className="service-details-clip">
                      <div className="service-details-content">
                        <div className="service-details-overview">
                          <p className="service-detail-eyebrow">SERVICE OVERVIEW <span>{service.code}</span></p>
                          <p>{service.summary}</p>
                        </div>
                        <div className="service-details-layout">
                          <div className="service-details-groups">
                            <DetailList title="Problems we solve" items={service.problems} />
                            <DetailList title="Features & deliverables" items={service.features} />
                            <DetailList title="Our process" items={service.process} type="process" />
                            <DetailList title="Technology stack" items={service.stack} type="stack" />
                          </div>
                          <div className="service-detail-aside" aria-hidden="true">
                            <span className="service-detail-orbit service-detail-orbit-one" />
                            <span className="service-detail-orbit service-detail-orbit-two" />
                            <span className="service-detail-cube">{service.code}</span>
                            <span className="service-detail-aside-label">LEXIONTECH / {service.code}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </article>
              )
            })}
          </Reveal>
        </div>
      </section>
    </div>
  )
}
