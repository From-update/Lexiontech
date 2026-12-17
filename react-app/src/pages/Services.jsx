import { useCallback, useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { gsap } from 'gsap'
import ServiceDetailModal from '../components/ServiceDetailModal.jsx'
import ServicesEcosystem from '../components/ServicesEcosystem.jsx'
import usePageMeta from '../hooks/usePageMeta.js'
import usePrefersReducedMotion from '../hooks/usePrefersReducedMotion.js'
import { SERVICES } from '../data/siteData.js'
import '../styles/services.css'

export default function Services() {
  const location = useLocation()
  const pageRef = useRef(null)
  const [selectedId, setSelectedId] = useState(null)
  const reducedMotion = usePrefersReducedMotion()

  usePageMeta(
    'Services | LexionTech Solution — Pollachi & Coimbatore IT Solutions',
    'SaaS, AI solutions, custom software development, ERP & CRM, cloud hosting, cybersecurity, mobile apps, and digital marketing in Pollachi & Coimbatore.',
  )

  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1))
    const service = SERVICES.find((entry) => entry.id === id)
    setSelectedId(service ? service.id : null)
  }, [location.hash])

  useEffect(() => {
    if (reducedMotion) return undefined
    const context = gsap.context(() => {
      const entrance = gsap.timeline({ defaults: { ease: 'power3.out' } })
      entrance
        .fromTo('.services-hero-eyebrow', { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.48 })
        .fromTo('.services-hero-title', { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 0.65 }, '-=0.26')
        .fromTo('.services-hero-description', { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.5 }, '-=0.35')
        .fromTo('.services-sphere-mount', { autoAlpha: 0, scale: 0.92 }, {
          autoAlpha: 1,
          scale: 1,
          duration: 0.8,
          ease: 'power2.out',
          clearProps: 'transform',
        }, '-=0.45')
    }, pageRef)

    return () => context.revert()
  }, [reducedMotion])

  const selectedService = SERVICES.find((service) => service.id === selectedId) || null
  const handleSelectService = useCallback((serviceId) => setSelectedId(serviceId), [])
  const handleCloseModal = useCallback(() => setSelectedId(null), [])

  return (
    <div className="page active services-page" id="route-services" ref={pageRef}>
      <section className="services-hero" id="services-overview">
        <div className="services-hero-halo" aria-hidden="true" />
        <div className="services-hero-grid" aria-hidden="true" />

        <div className="container services-hero-container">
          <header className="services-hero-header">
            <p className="services-hero-eyebrow">
              <span aria-hidden="true" />
              OUR SERVICES
              <span aria-hidden="true" />
            </p>
            <h1 className="services-hero-title">
              A Complete Digital Ecosystem
              <span className="services-hero-title-line">
                for <span className="services-impact">Your Business</span>
              </span>
            </h1>
            <p className="services-hero-description">
              From SaaS and AI to ERP, CRM, cloud, and more — we build, manage, and scale the technology your business needs.
            </p>
          </header>

          <ServicesEcosystem
            services={SERVICES}
            activeId={selectedId}
            onSelectService={handleSelectService}
          />
        </div>
      </section>

      <ServiceDetailModal service={selectedService} onClose={handleCloseModal} />
    </div>
  )
}
