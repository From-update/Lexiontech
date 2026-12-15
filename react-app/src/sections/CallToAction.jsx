import { Link } from 'react-router-dom'

export default function CallToAction() {
  return (
    <section className="section cta-section">
      <div className="cta-bg" data-parallax="0.1" />
      <div className="container cta-inner reveal in-view">
        <h2 className="section-title center">
          LET&apos;S BUILD SOMETHING<br /><span className="grad-text">EXTRAORDINARY.</span>
        </h2>
        <p className="section-sub center">
          Have an idea, a business challenge, or a project in mind? Let&apos;s turn it into a powerful digital solution.
        </p>
        <div className="hero-ctas center">
          <Link to="/contact#contact-form" className="btn btn-primary">Start Your Project</Link>
          <Link to="/contact" className="btn btn-ghost">Contact Our Team</Link>
        </div>
      </div>
    </section>
  )
}
