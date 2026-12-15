import Reveal from '../components/Reveal.jsx'
import './ClientLogoCarousel.css'

const clients = [
  { name: 'Bhoominatha Real Estate', image: '/assets/clients/bhoominatha.png' },
  { name: 'Milestone Land Developers', image: '/assets/clients/milestone.png' },
  { name: 'Seyal', image: '/assets/clients/seyal.png' },
  { name: 'TLA Sparkz', image: '/assets/clients/tla-sparkz.png' },
  { name: 'ADF', image: '/assets/clients/adf.png' },
]

function LogoGroup({ duplicate = false }) {
  return (
    <div className="client-logo-group" aria-hidden={duplicate || undefined}>
      {clients.map(({ name, image }) => (
        <div className="client-logo-card" key={name}>
          <img src={image} alt={duplicate ? '' : `${name} logo`} loading="lazy" />
        </div>
      ))}
    </div>
  )
}

export default function ClientLogoCarousel() {
  return (
    <section className="client-logos-section" aria-labelledby="client-logos-title">
      <div className="container">
        <Reveal as="p" className="eyebrow center">TRUSTED BY OUR CLIENTS</Reveal>
        <Reveal as="h2" className="section-title center" id="client-logos-title">
          Businesses growing with LexionTech
        </Reveal>
        <Reveal as="p" className="section-sub center">
          We&apos;re proud to support ambitious teams with thoughtful digital solutions.
        </Reveal>
      </div>
      <div className="client-logo-window" role="region" aria-label="Client logos" tabIndex={0}>
        <div className="client-logo-track">
          <LogoGroup />
          <LogoGroup duplicate />
        </div>
      </div>
    </section>
  )
}
