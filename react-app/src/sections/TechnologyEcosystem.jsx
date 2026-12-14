import { TECH_GROUPS, TECH_ICONS } from '../data/siteData.js'
import Reveal from '../components/Reveal.jsx'

function Logo({ name }) {
  const icon = TECH_ICONS[name]
  if (!icon) return null
  return (
    <span className="tech-logo" aria-hidden="true">
      <svg viewBox="0 0 24 24" dangerouslySetInnerHTML={{ __html: icon }} />
    </span>
  )
}

export default function TechnologyEcosystem() {
  const items = TECH_GROUPS.flatMap((group) => group.items)
  const split = Math.ceil(items.length / 2)
  const rows = [items.slice(0, split), items.slice(split)]

  return (
    <section className="section tech-section">
      <div className="section-bg-grid" data-parallax="-0.06" aria-hidden="true" />
      <div className="container">
        <Reveal as="p" className="eyebrow center">UNDER THE HOOD</Reveal>
        <Reveal as="h2" className="section-title center">OUR TECHNOLOGY ECOSYSTEM</Reveal>
        <Reveal as="p" className="section-sub center">
          A selection of tools and platforms in our toolkit — the right mix is chosen per project, not every project uses every tool.
        </Reveal>
        <Reveal className="tech-marquee" aria-label="Technology ecosystem logos">
          {rows.map((row, index) => {
            const reverse = index === 1
            return (
              <div className={`tech-marquee-track${reverse ? ' rev' : ''}`} key={index}>
                {[...row, ...row].map((name, itemIndex) => (
                  <span className="tech-marquee-pill" aria-hidden={itemIndex >= row.length} key={`${name}-${itemIndex}`}>
                    <Logo name={name} />
                    <span>{name}</span>
                  </span>
                ))}
              </div>
            )
          })}
        </Reveal>
      </div>
    </section>
  )
}
