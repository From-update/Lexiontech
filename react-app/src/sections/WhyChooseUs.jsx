import Reveal from '../components/Reveal.jsx'

const reasons = [
  'All-in-one digital solutions',
  'Custom-built technology',
  'Creative and modern design',
  'Reliable server infrastructure',
  'Business-focused approach',
  'Ongoing technical support',
  'Scalable solutions',
  'Dedicated project execution',
]

export default function WhyChooseUs() {
  return (
    <section className="section why-section">
      <div className="container why-grid">
        <Reveal className="why-copy">
          <p className="eyebrow">WHY LEXIONTECH</p>
          <h2 className="section-title">
            ONE PARTNER.<br /><span className="grad-text">COMPLETE DIGITAL SOLUTIONS.</span>
          </h2>
          <p className="section-sub">
            No handoffs between agencies. One accountable team across your software, your site, your servers and your growth.
          </p>
        </Reveal>
        <Reveal as="ul" className="why-list">
          {reasons.map((reason) => <li className="glass" key={reason}>{reason}</li>)}
        </Reveal>
      </div>
    </section>
  )
}
