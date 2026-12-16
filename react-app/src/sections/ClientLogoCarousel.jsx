import Reveal from '../components/Reveal.jsx'
import './ClientLogoCarousel.css'

const clients = [
  { name: 'Bhoominatha Real Estate', image: '/assets/clients/bhoominatha.png', orbit: 'client-orbit-path--bhoominatha' },
  { name: 'Milestone Land Developers', image: '/assets/clients/milestone.png', orbit: 'client-orbit-path--milestone' },
  { name: 'Seyal', image: '/assets/clients/seyal.png', orbit: 'client-orbit-path--seyal' },
  { name: 'TLA Sparkz', image: '/assets/clients/tla-sparkz.png', orbit: 'client-orbit-path--tla' },
  { name: 'ADF', image: '/assets/clients/adf.png', orbit: 'client-orbit-path--adf' },
]

function OrbitLogo({ client }) {
  return (
    <div className={`client-orbit-path ${client.orbit}`} role="listitem">
      <div className="client-orbit-anchor">
        <div className="client-orbit-counter">
          <article className="client-logo-card">
            <img src={client.image} alt={`${client.name} logo`} loading="lazy" decoding="async" />
          </article>
        </div>
      </div>
    </div>
  )
}

export default function ClientLogoCarousel() {
  return (
    <section className="client-logos-section" aria-labelledby="client-logos-title">
      <div className="client-logos-layout container">
        <div className="client-logos-copy">
          <Reveal as="p" className="eyebrow">TRUSTED BY OUR CLIENTS</Reveal>
          <Reveal as="h2" className="section-title" id="client-logos-title">
            Businesses growing with LexionTech
          </Reveal>
          <Reveal as="p" className="section-sub">
            We&apos;re proud to support ambitious teams with thoughtful digital solutions.
          </Reveal>
        </div>

        <div className="client-orbit-scene" role="group" aria-label="LexionTech and its client logos">
          <div className="client-orbit-rings" aria-hidden="true">
            <span className="client-orbit-ring client-orbit-ring-outer" />
            <span className="client-orbit-ring client-orbit-ring-inner" />
            <span className="client-orbit-ring client-orbit-ring-cross" />
          </div>
          <div className="client-orbit-particles" aria-hidden="true">
            {Array.from({ length: 12 }, (_, index) => <span key={index} />)}
          </div>
          <div className="client-orbit-field" role="list" aria-label="Client logos">
            {clients.map((client) => <OrbitLogo client={client} key={client.name} />)}
          </div>
          <div className="client-orbit-center">
            <span className="client-orbit-center-halo" aria-hidden="true" />
            <img src="/assets/logo-mark.png" alt="LexionTech logo" decoding="async" />
          </div>
        </div>
      </div>
    </section>
  )
}
