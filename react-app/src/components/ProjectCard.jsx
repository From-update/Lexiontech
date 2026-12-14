import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { TECH_ICONS } from '../data/siteData.js'
import TiltCard from './TiltCard.jsx'
import projectSlug from '../utils/projectSlug.js'

function TechPill({ name }) {
  const icon = TECH_ICONS[name]
  return (
    <span className="tech-pill">
      {icon && <span className="tech-logo" aria-hidden="true"><svg viewBox="0 0 24 24" dangerouslySetInnerHTML={{ __html: icon }} /></span>}
      <span>{name}</span>
    </span>
  )
}

export default function ProjectCard({ project, index = 0 }) {
  return (
    <TiltCard className={`portfolio-card glass portfolio-card-${index % 3}`}>
      <div className="portfolio-thumb">
        {project.image ? (
          <img src={project.image} alt={`${project.name} preview`} loading="lazy" />
        ) : (
          <span className="portfolio-placeholder-art" aria-hidden="true" />
        )}
        <span className="portfolio-placeholder-label">
          {project.image ? 'PROJECT PREVIEW' : 'SAMPLE PLACEHOLDER'}
        </span>
      </div>
      <div className="portfolio-body">
        <div className="portfolio-category-row">
          <div className="cat">{project.cat.toUpperCase()}</div>
          <span className="portfolio-index">{String(index + 1).padStart(2, '0')}</span>
        </div>
        <h3>{project.name}</h3>
        <p>{project.desc}</p>
        <div className="tech-pills">
          {(project.tags || []).map((tag) => <TechPill name={tag} key={tag} />)}
        </div>
        <Link className="project-card-link" to={`/projects/${projectSlug(project.cat)}`}>
          <span>Explore project</span>
          <ArrowUpRight size={17} aria-hidden="true" />
        </Link>
      </div>
    </TiltCard>
  )
}
