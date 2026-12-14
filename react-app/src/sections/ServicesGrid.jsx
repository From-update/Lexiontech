import { Link } from 'react-router-dom'
import { SERVICE_ICONS, SERVICES } from '../data/siteData.js'
import Reveal from '../components/Reveal.jsx'
import TiltCard from '../components/TiltCard.jsx'

export default function ServicesGrid() {
  return (
    <section className="section services-section" id="services">
      <div className="section-bg-glow" data-parallax="0.08" aria-hidden="true" />
      <div className="container">
        <Reveal as="p" className="eyebrow center">WHAT WE DO</Reveal>
        <Reveal as="h2" className="section-title center">OUR SERVICES</Reveal>
        <Reveal className="services-grid">
          {SERVICES.map((service) => (
            <TiltCard className="service-card glass tilt-card" key={service.id}>
              <span className="service-code">{service.code}</span>
              <div className="service-icon">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <g dangerouslySetInnerHTML={{ __html: SERVICE_ICONS[service.id] || '' }} />
                </svg>
              </div>
              <h3>{service.title}</h3>
              <p>{service.summary}</p>
              <Link to={`/services#${service.id}`} className="service-link">Explore Service →</Link>
            </TiltCard>
          ))}
        </Reveal>
      </div>
    </section>
  )
}
