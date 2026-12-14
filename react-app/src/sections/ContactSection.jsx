import { createElement, useRef, useState } from 'react'
import {
  ArrowRight,
  Check,
  Clock3,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
} from 'lucide-react'
import Reveal from '../components/Reveal.jsx'
import HelixSpiral from '../components/HelixSpiral.jsx'
import ServicePicker from '../components/ServicePicker.jsx'
import SocialLinks from '../components/SocialLinks.jsx'
import {
  COMPANY_EMAIL,
  COMPANY_LOCATION,
  COMPANY_PHONES,
  GOOGLE_PROFILE_URL,
} from '../data/contact.js'

const initialForm = {
  fullName: '',
  email: '',
  phone: '',
  company: '',
  serviceRequired: '',
  budget: '',
  description: '',
}

const budgets = [
  'Under ₹50,000',
  '₹50,000 – ₹1,00,000',
  '₹1,00,000 – ₹5,00,000',
  '₹5,00,000 – ₹10,00,000',
  '₹10,00,000+',
  'Not sure yet',
]

const rules = {
  fullName: (value) => value.trim().length >= 2 || 'Please enter your full name.',
  email: (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value) || 'Please enter a valid email address.',
  description: (value) => value.trim().length >= 10 || 'Please tell us a bit more about your project.',
}

function ContactForm() {
  const [values, setValues] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState({ message: '', type: '' })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [website, setWebsite] = useState('')
  const submissionLock = useRef(false)

  const update = (event) => {
    const { name, value } = event.target
    setValues((current) => ({ ...current, [name]: value }))
    if (errors[name]) {
      const validation = rules[name]?.(value)
      setErrors((current) => ({ ...current, [name]: validation === true ? '' : validation }))
    }
  }

  const validate = (name) => {
    const result = rules[name]?.(values[name])
    setErrors((current) => ({ ...current, [name]: result === true ? '' : result }))
    return result === true
  }

  const submit = async (event) => {
    event.preventDefault()
    if (submissionLock.current) return

    const valid = Object.keys(rules).map(validate).every(Boolean)
    if (!valid) {
      setStatus({ message: 'Please review the highlighted fields.', type: 'error' })
      return
    }

    submissionLock.current = true
    setIsSubmitting(true)
    setStatus({ message: 'Sending your project request...', type: 'loading' })
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...values, website }),
      })
      let result
      try {
        result = await response.json()
      } catch {
        throw new Error('The enquiry service returned an unexpected response. Please try again later.')
      }
      if (!response.ok || result?.success !== true) {
        throw new Error(result?.error || 'We could not submit your request. Please try again.')
      }

      setValues(initialForm)
      setWebsite('')
      setErrors({})
      setStatus({
        message: 'Thank you for contacting LexionTech Solutions! Your enquiry has been submitted successfully. Our team will get back to you shortly.',
        type: 'success',
      })
    } catch (error) {
      setStatus({
        message: error instanceof TypeError
          ? 'We could not reach the enquiry service. Check your connection and try again.'
          : error.message || 'We could not submit your request. Please try again.',
        type: 'error',
      })
    } finally {
      submissionLock.current = false
      setIsSubmitting(false)
    }
  }

  return (
    <form className="contact-form-panel" id="contact-form" noValidate onSubmit={submit}>
      <div className="contact-form-heading">
        <p className="contact-eyebrow"><span /> PROJECT INQUIRY</p>
        <h2>Tell us what you&apos;re <span>building.</span></h2>
        <p>Share a few details and our team will be in touch.</p>
      </div>
      <div className="contact-honeypot" aria-hidden="true">
        <label htmlFor="website">Leave this field empty</label>
        <input
          id="website"
          name="website"
          value={website}
          onChange={(event) => setWebsite(event.target.value)}
          tabIndex="-1"
          autoComplete="off"
        />
      </div>
      <div className="contact-form-grid">
        <div className={`contact-control-wrap${errors.fullName ? ' has-error' : ''}`}>
          <div className={`contact-floating-control${values.fullName ? ' is-filled' : ''}`}>
            <input id="fullName" name="fullName" value={values.fullName} onChange={update} onBlur={() => validate('fullName')} placeholder=" " autoComplete="name" required aria-invalid={Boolean(errors.fullName)} aria-describedby="fullName-error" />
            <label htmlFor="fullName">Full Name *</label>
          </div>
          <span className="contact-field-error" id="fullName-error">{errors.fullName}</span>
        </div>
        <div className={`contact-control-wrap${errors.email ? ' has-error' : ''}`}>
          <div className={`contact-floating-control${values.email ? ' is-filled' : ''}`}>
            <input id="email" name="email" type="email" value={values.email} onChange={update} onBlur={() => validate('email')} placeholder=" " autoComplete="email" required aria-invalid={Boolean(errors.email)} aria-describedby="email-error" />
            <label htmlFor="email">Business Email *</label>
          </div>
          <span className="contact-field-error" id="email-error">{errors.email}</span>
        </div>
        <div className={`contact-floating-control${values.phone ? ' is-filled' : ''}`}>
          <input id="phone" name="phone" type="tel" value={values.phone} onChange={update} placeholder=" " autoComplete="tel" />
          <label htmlFor="phone">Phone Number</label>
        </div>
        <div className={`contact-floating-control${values.company ? ' is-filled' : ''}`}>
          <input id="company" name="company" value={values.company} onChange={update} placeholder=" " autoComplete="organization" />
          <label htmlFor="company">Company Name</label>
        </div>
        <div className="contact-select-field">
          <label id="serviceLabel">Service Required</label>
          <ServicePicker
            value={values.serviceRequired}
            labelId="serviceLabel"
            onChange={(serviceRequired) => setValues((current) => ({ ...current, serviceRequired }))}
          />
        </div>
        <div className="contact-select-field">
          <label htmlFor="budget">Project Budget</label>
          <select id="budget" name="budget" value={values.budget} onChange={update}>
            <option value="">Select a range</option>
            {budgets.map((budget) => <option key={budget} value={budget}>{budget}</option>)}
          </select>
        </div>
        <div className={`contact-control-wrap contact-description-field${errors.description ? ' has-error' : ''}`}>
          <div className={`contact-floating-control contact-textarea-control${values.description ? ' is-filled' : ''}`}>
            <textarea id="description" name="description" rows="4" value={values.description} onChange={update} onBlur={() => validate('description')} placeholder=" " required aria-invalid={Boolean(errors.description)} aria-describedby="description-error" />
            <label htmlFor="description">Project Description *</label>
          </div>
          <span className="contact-field-error" id="description-error">{errors.description}</span>
        </div>
      </div>
      <button type="submit" className="contact-submit" disabled={isSubmitting} aria-busy={isSubmitting}>
        {isSubmitting
          ? <span className="contact-submit-spinner" aria-hidden="true" />
          : status.type === 'success' ? <Check size={17} aria-hidden="true" /> : <ArrowRight size={17} aria-hidden="true" />}
        {isSubmitting ? 'Sending request...' : 'Submit project request'}
      </button>
      <div className={`contact-form-status${status.type ? ` ${status.type}` : ''}`} role="status" aria-live="polite">
        {status.message}
      </div>
      <p className="contact-form-privacy"><ShieldCheck size={14} aria-hidden="true" /> We&apos;ll use these details to respond to your enquiry.</p>
    </form>
  )
}

function ContactInfoCard({ icon: Icon, label, children, className = '' }) {
  return (
    <article className={`contact-info-tile ${className}`}>
      <span className="contact-info-icon">
        {createElement(Icon, { size: 19, strokeWidth: 1.7, 'aria-hidden': true })}
      </span>
      <div>
        <p className="contact-info-label">{label}</p>
        {children}
      </div>
    </article>
  )
}

function ConnectionNetwork() {
  return (
    <section className="contact-network-section">
      <Reveal className="contact-network-copy">
        <p className="contact-eyebrow"><span /> CONNECTED BY DESIGN</p>
        <h2>Ideas connect.<br /><span>Possibilities multiply.</span></h2>
        <p>Like strands in a network, people, creativity and technology come together to turn your next idea into momentum.</p>
      </Reveal>
      <div className="contact-network-backdrop" aria-hidden="true">
        <span className="contact-network-orbit-one" />
        <span className="contact-network-orbit-two" />
        <span className="contact-network-orbit-dot" />
      </div>
      <HelixSpiral className="contact-network-helix" />
    </section>
  )
}

export default function ContactSection() {
  return (
    <>
      <section className="contact-main-section" id="contact-details">
        <div className="contact-shell">
          <Reveal className="contact-section-heading">
            <p className="contact-eyebrow"><span /> LET&apos;S MAKE IT HAPPEN</p>
            <h2>Good work starts with <span>a conversation.</span></h2>
          </Reveal>
          <div className="contact-content-grid">
            <Reveal className="contact-form-reveal">
              <ContactForm />
            </Reveal>
            <Reveal className="contact-info-panel">
              <div className="contact-info-heading">
                <p className="contact-eyebrow"><span /> GET IN TOUCH</p>
                <h3>We&apos;re here to help.</h3>
                <p>Choose the easiest way to reach our team.</p>
              </div>
              <div className="contact-info-list">
                <ContactInfoCard icon={Mail} label="EMAIL" className="contact-info-email">
                  <a href={`mailto:${COMPANY_EMAIL}`}>{COMPANY_EMAIL}</a>
                </ContactInfoCard>
                <ContactInfoCard icon={Phone} label="PHONE" className="contact-info-phone">
                  {COMPANY_PHONES.map((phone) => (
                    <a href={phone.href} key={phone.name}>{phone.name}: {phone.number}</a>
                  ))}
                </ContactInfoCard>
                <ContactInfoCard icon={MapPin} label="OFFICE LOCATION" className="contact-info-location">
                  <a href={GOOGLE_PROFILE_URL} target="_blank" rel="noopener noreferrer">{COMPANY_LOCATION}</a>
                </ContactInfoCard>
                <ContactInfoCard icon={Clock3} label="BUSINESS HOURS" className="contact-info-hours">
                  <p>Contact us to coordinate a time to talk.</p>
                </ContactInfoCard>
              </div>
              <div className="contact-social-block">
                <span>FOLLOW OUR JOURNEY</span>
                <SocialLinks />
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      <ConnectionNetwork />

      <section className="contact-final-cta">
        <div className="contact-shell">
          <Reveal className="contact-final-cta-content">
            <p className="contact-eyebrow"><span /> YOUR NEXT BIG IDEA STARTS HERE</p>
            <h2>Let&apos;s make it<br /><span>unforgettable.</span></h2>
            <p>Let&apos;s create something meaningful, innovative and unforgettable.</p>
            <a className="contact-button contact-button-primary" href="#contact-form">
              Start your project <ArrowRight size={17} aria-hidden="true" />
            </a>
          </Reveal>
          <div className="contact-cta-orbit" aria-hidden="true"><span /><span /><span /></div>
        </div>
      </section>
    </>
  )
}
