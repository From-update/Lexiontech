import { lazy, Suspense } from 'react'
import { ArrowDown, ArrowRight, Mail, Sparkles } from 'lucide-react'
import Reveal from '../components/Reveal.jsx'
import usePageMeta from '../hooks/usePageMeta.js'
import ContactSection from '../sections/ContactSection.jsx'
import { COMPANY_EMAIL } from '../data/contact.js'
import '../styles/contact.css'

const ContactVisual = lazy(() => import('../components/ContactVisual.jsx'))

export default function Contact() {
  usePageMeta(
    'Contact LexionTech Solution | Pollachi & Coimbatore IT Company',
    'Contact LexionTech Solution in Pollachi, serving Coimbatore and Tamil Nadu, to start your software, AI, web, or digital marketing project.',
  )

  return (
    <div className="page active contact-page" id="route-contact">
      <section className="contact-hero">
        <div className="contact-shell contact-hero-layout">
          <Reveal className="contact-hero-copy">
            <p className="contact-eyebrow"><span /> CONNECT WITH LEXIONTECH</p>
            <h1>
              LET&apos;S BUILD
              <span className="contact-title-gradient">SOMETHING</span>
              <span className="contact-title-gradient">EXTRAORDINARY.</span>
            </h1>
            <p className="contact-hero-description">
              Have an idea? Let&apos;s transform it into a powerful digital experience.
            </p>
            <div className="contact-hero-actions">
              <a className="contact-button contact-button-primary" href="#contact-form">
                Start your project <ArrowRight size={17} aria-hidden="true" />
              </a>
              <a className="contact-button contact-button-secondary" href={`mailto:${COMPANY_EMAIL}`}>
                <Mail size={16} aria-hidden="true" /> Email our team
              </a>
            </div>
            <div className="contact-hero-note">
              <span className="contact-status-dot" />
              <span>BRANDING <i /> MARKETING <i /> GROWING</span>
            </div>
          </Reveal>
          <div className="contact-hero-art">
            <Suspense fallback={<div className="contact-visual contact-visual-fallback" aria-hidden="true" />}>
              <ContactVisual />
            </Suspense>
            <div className="contact-visual-caption">
              <Sparkles size={14} aria-hidden="true" />
              <span>IDEAS INTO DIGITAL REALITY</span>
            </div>
          </div>
        </div>
        <a className="contact-scroll-cue" href="#contact-details">
          <span>SCROLL TO CONNECT</span>
          <ArrowDown size={15} aria-hidden="true" />
        </a>
      </section>
      <ContactSection />
    </div>
  )
}
