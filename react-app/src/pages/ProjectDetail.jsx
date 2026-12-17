import { ArrowLeft, ArrowUpRight, Layers } from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import Reveal from '../components/Reveal.jsx'
import usePageMeta from '../hooks/usePageMeta.js'
import { PORTFOLIO_SAMPLE, TECH_ICONS } from '../data/siteData.js'
import projectSlug from '../utils/projectSlug.js'

function isHttpUrl(value) {
  return typeof value === 'string' && /^https?:\/\//i.test(value)
}

function TechnologyTag({ name }) {
  const icon = TECH_ICONS[name]
  return (
    <span className="tech-pill">
      {icon && <span className="tech-logo" aria-hidden="true"><svg viewBox="0 0 24 24" dangerouslySetInnerHTML={{ __html: icon }} /></span>}
      <span>{name}</span>
    </span>
  )
}

export default function ProjectDetail() {
  const { slug } = useParams()
  const project = PORTFOLIO_SAMPLE.find((item) => projectSlug(item.cat) === slug)
  usePageMeta(
    project ? `${project.cat} | LexionTech Solution` : 'Project not found | LexionTech Solution',
    project?.desc || 'The requested project showcase entry was not found.',
    { noindex: !project },
  )

  if (!project) {
    return (
      <div className="page active">
        <section className="not-found">
          <div>
            <p className="eyebrow">PROJECT DETAILS</p>
            <h1 className="section-title">CASE STUDY NOT FOUND</h1>
            <p className="section-sub">No project details are available for this address.</p>
            <Link to="/projects" className="btn btn-primary">Back to Projects</Link>
          </div>
        </section>
      </div>
    )
  }

  const screenshots = Array.isArray(project.screenshots) ? project.screenshots : []
  const features = Array.isArray(project.features) ? project.features : []
  const resources = [
    { label: 'Live demo', href: project.demoUrl },
    { label: 'GitHub repository', href: project.githubUrl },
  ].filter((resource) => isHttpUrl(resource.href))
  const hasCaseStudyDetails = Boolean(project.problem || project.solution || features.length || screenshots.length)

  return (
    <div className="page active project-detail" id="route-project-detail">
      <section className="section project-detail-hero">
        <div className="container project-detail-layout">
          <Reveal className="project-detail-copy">
            <Link to="/projects" className="project-back-link"><ArrowLeft size={16} /> Back to Projects</Link>
            <p className="eyebrow">{project.cat.toUpperCase()}</p>
            <h1 className="section-title">{project.name}</h1>
            <p className="section-sub">{project.desc}</p>
            <span className="project-status">SAMPLE PLACEHOLDER</span>
          </Reveal>
          <Reveal className="project-detail-art" aria-hidden="true">
            <div className="project-placeholder-visual">
              <span className="project-placeholder-orbit project-placeholder-orbit-a" />
              <span className="project-placeholder-orbit project-placeholder-orbit-b" />
              <Layers size={38} strokeWidth={1.2} />
              <span>PROJECT PREVIEW</span>
            </div>
          </Reveal>
        </div>
      </section>
      <section className="section project-detail-content">
        <div className="container project-detail-sections">
          {(project.problem || project.solution) && (
            <div className="project-detail-story">
              {project.problem && (
                <article className="glass project-info-card">
                  <p className="eyebrow">THE CHALLENGE</p>
                  <p>{project.problem}</p>
                </article>
              )}
              {project.solution && (
                <article className="glass project-info-card">
                  <p className="eyebrow">THE SOLUTION</p>
                  <p>{project.solution}</p>
                </article>
              )}
            </div>
          )}
          {features.length > 0 && (
            <section className="glass project-info-card">
              <p className="eyebrow">FEATURES</p>
              <ul className="project-feature-list">
                {features.map((feature) => <li key={feature}>{feature}</li>)}
              </ul>
            </section>
          )}
          {(project.tags?.length > 0) && (
            <section className="glass project-info-card">
              <p className="eyebrow">TECHNOLOGY STACK</p>
              <div className="tech-pills">
                {project.tags.map((tag) => <TechnologyTag name={tag} key={tag} />)}
              </div>
            </section>
          )}
          {screenshots.length > 0 && (
            <section className="project-screenshots">
              <p className="eyebrow">SCREENSHOTS</p>
              <div className="project-screenshot-grid">
                {screenshots.map((screenshot, index) => {
                  const source = typeof screenshot === 'string' ? screenshot : screenshot.src
                  const alt = typeof screenshot === 'string' ? `${project.name} screenshot ${index + 1}` : screenshot.alt
                  return <img src={source} alt={alt || `${project.name} screenshot ${index + 1}`} loading="lazy" key={`${source}-${index}`} />
                })}
              </div>
            </section>
          )}
          {!hasCaseStudyDetails && (
            <p className="project-placeholder-note">
              This sample entry has no approved case-study content yet. Project problem, solution, features, and screenshots will appear here when supplied.
            </p>
          )}
          <div className="project-detail-actions">
            {resources.map((resource) => (
              <a href={resource.href} target="_blank" rel="noopener noreferrer" className="btn btn-ghost" key={resource.label}>
                {resource.label}<ArrowUpRight size={16} />
              </a>
            ))}
            <Link to="/contact" className="btn btn-primary">Discuss a Similar Project</Link>
          </div>
        </div>
      </section>
    </div>
  )
}
