import Reveal from '../components/Reveal.jsx'

const pillars = [
  ['01', 'Develop', 'Robust, scalable code built right the first time.'],
  ['02', 'Design', 'Interfaces that feel premium and work everywhere.'],
  ['03', 'Deploy', 'Reliable infrastructure that keeps you online.'],
  ['04', 'Grow', 'Marketing and support that compounds results.'],
]

export default function Intro() {
  return (
    <section className="section intro-section">
      <div className="container">
        <Reveal as="p" className="eyebrow center">WHO WE ARE</Reveal>
        <Reveal as="h2" className="section-title center">
          MORE THAN A DIGITAL AGENCY.<br /><span className="grad-text">YOUR TECHNOLOGY PARTNER.</span>
        </Reveal>
        <Reveal as="p" className="section-sub center">
          Based in Pollachi and serving businesses across Coimbatore and Tamil Nadu, LexionTech Solution brings software engineering, web development, server infrastructure, creative design, and digital marketing together under one roof — so you don&apos;t juggle five vendors to grow one business.
        </Reveal>
        <Reveal className="pillars">
          {pillars.map(([num, title, description]) => (
            <article className="pillar-card glass" key={num}>
              <div className="pillar-num">{num}</div>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </Reveal>
      </div>
    </section>
  )
}
