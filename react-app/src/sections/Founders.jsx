import Reveal from '../components/Reveal.jsx'
import { ArrowUpRight } from 'lucide-react'

const founders = [
  {
    initials: 'SK',
    name: 'SANJAY',
    photo: '/assets/sanjay-profile.png',
    role: 'Founder — LexionTech Solution',
    bio: 'Leads product and technology direction, placeholder bio — add a short professional introduction here.',
    url: 'https://www.linkedin.com/in/sanjayarumugam/',
  },
  {
    initials: 'PB',
    name: 'PRABANJAN',
    photo: '/assets/prabanjan-profile.png',
    role: 'Co-Founder — LexionTech Solution',
    bio: 'Leads delivery and client partnerships, placeholder bio — add a short professional introduction here.',
    url: 'https://www.linkedin.com/in/prabanjan-r/',
  },
]

export default function Founders({ leadership = false }) {
  return (
    <section className={`section founders-section${leadership ? ' leadership-section' : ''}`}>
      {!leadership && <div className="section-bg-glow" data-parallax="0.07" aria-hidden="true" />}
      <div className="container">
        <Reveal as="p" className="eyebrow center">{leadership ? 'OUR LEADERSHIP' : 'THE TEAM'}</Reveal>
        <Reveal as="h2" className="section-title center">
          {leadership ? 'MEET THE FOUNDERS' : 'THE PEOPLE BEHIND LEXIONTECH'}
        </Reveal>
        <Reveal className="founders-grid">
          {founders.map((founder) => (
            <article className="founder-card glass" key={founder.initials}>
              <div className="founder-photo">
                <img
                  src={founder.photo}
                  alt={`${founder.name} profile`}
                  loading="lazy"
                />
              </div>
              <div className="founder-details">
                <h3>{founder.name}</h3>
                <p className="founder-role">{founder.role}</p>
                <p className="founder-bio">{founder.bio}</p>
              </div>
              <a href={founder.url} target="_blank" rel="noopener noreferrer" className="founder-link">
                {leadership ? <><ArrowUpRight size={15} aria-hidden="true" /> Connect on LinkedIn</> : 'LinkedIn Profile →'}
              </a>
            </article>
          ))}
        </Reveal>
      </div>
    </section>
  )
}
