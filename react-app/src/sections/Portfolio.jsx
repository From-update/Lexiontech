import { PORTFOLIO_SAMPLE } from '../data/siteData.js'
import ProjectCard from '../components/ProjectCard.jsx'
import Reveal from '../components/Reveal.jsx'

export default function Portfolio({
  projects = PORTFOLIO_SAMPLE,
  heading = 'PROJECT SHOWCASE',
  layout = 'grid',
}) {
  const horizontal = layout === 'horizontal'

  return (
    <section className={`section work-section${horizontal ? ' showcase-section' : ''}`}>
      <div className="container">
        <Reveal as="p" className="eyebrow center">OUR WORK</Reveal>
        <Reveal as="h2" className="section-title center" id="project-showcase-heading">{heading}</Reveal>
        <Reveal as="p" className="section-sub center">
          Project placeholders — real case studies will populate this gallery as projects are completed and approved for showcase.
        </Reveal>
        {horizontal && <p className="showcase-scroll-note" aria-hidden="true">SCROLL TO EXPLORE <span>→</span></p>}
        <Reveal
          className={`portfolio-grid${horizontal ? ' portfolio-horizontal' : ''}`}
          role={horizontal ? 'region' : undefined}
          aria-label={horizontal ? 'Scroll horizontally to explore project cards' : undefined}
          tabIndex={horizontal ? 0 : undefined}
        >
          {projects.map((project, index) => (
            <ProjectCard key={project.cat} project={project} index={index} />
          ))}
        </Reveal>
      </div>
    </section>
  )
}
