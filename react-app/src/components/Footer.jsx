import { Link } from 'react-router-dom'
import {
  ArrowUpRight,
  Mail,
  MapPin,
  Phone,
} from 'lucide-react'
import { WhatsAppIcon } from './SocialLinks.jsx'
import {
  COMPANY_EMAIL,
  COMPANY_LOCATION,
  COMPANY_MAPS_URL,
  COMPANY_PHONES,
  GOOGLE_PROFILE_URL,
  SOCIAL_LINKS,
} from '../data/contact.js'

const quickLinks = [
  ['Home', '/'],
  ['About', '/about'],
  ['Services', '/services'],
  ['Products', '/products'],
  ['Contact', '/contact'],
]

function SocialIcon({ label, mark }) {
  if (label === 'WhatsApp') return <WhatsAppIcon className="footer-social-icon" />

  const icon = {
    LinkedIn: <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.34V9h3.42v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.45v6.29ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45ZM22.23 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0h.01Z" />,
    Instagram: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="5" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <circle cx="12" cy="12" r="4.1" fill="none" stroke="currentColor" strokeWidth="1.8" />
        <circle cx="17.6" cy="6.6" r="1.1" />
      </>
    ),
    Facebook: <path d="M13.5 21v-8.2h2.8l.4-3.2h-3.2V7.6c0-.9.3-1.5 1.6-1.5H17V3.2c-.3 0-1.4-.2-2.7-.2-2.7 0-4.6 1.7-4.6 4.8v1.8H7v3.2h2.7V21h3.8Z" />,
    Google: (
      <>
        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.91 3.28-4.73 3.28-8.09Z" />
        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84A11 11 0 0 0 12 23Z" />
        <path fill="#FBBC05" d="M5.84 14.1A6.6 6.6 0 0 1 5.5 12c0-.73.12-1.43.34-2.1V7.06H2.18A11 11 0 0 0 1 12c0 1.78.43 3.46 1.18 4.94l3.66-2.84Z" />
        <path fill="#EA4335" d="M12 5.4c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.46 2.09 14.97 1 12 1 7.73 1 4.03 3.44 2.18 7.06l3.66 2.84C6.71 7.33 9.14 5.4 12 5.4Z" />
      </>
    ),
  }[label]

  return icon
    ? <svg className="footer-social-icon" viewBox="0 0 24 24" aria-hidden="true">{icon}</svg>
    : <span aria-hidden="true">{mark}</span>
}

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="container footer-grid">
          <div className="footer-brand">
            <Link to="/" aria-label="LexionTech home">
              <img src="/assets/logo-wordmark.png" alt="LexionTech" className="brand-logo" />
            </Link>
            <p className="footer-tagline">BRANDING | MARKETING | GROWING</p>
            <p className="footer-description">
              Innovating technologies, empowering businesses across Pollachi, Coimbatore, and worldwide, and shaping a smarter digital future together.
            </p>
            <div className="footer-socials" aria-label="LexionTech social and business profiles">
              {SOCIAL_LINKS.map(({ label, mark, href }) => {
                return (
                  <a
                    href={href}
                    key={label}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open LexionTech on ${label}`}
                    title={label}
                  >
                    <SocialIcon label={label} mark={mark} />
                  </a>
                )
              })}
            </div>
            <div className="footer-msme-registration" aria-label="MSME registered, UDYAM-TN-03-0265138">
              <img src="/assets/clients/msme-logo.png" alt="Ministry of MSME, Government of India" />
              <div>
                <span>MSME Registered</span>
                <strong>UDYAM-TN-03-0265138</strong>
              </div>
            </div>
          </div>
          <nav className="footer-col footer-links" aria-label="Quick links">
            <h4>Quick Links</h4>
            {quickLinks.map(([label, to]) => (
              <Link key={to} to={to}>
                <span>{label}</span>
                <ArrowUpRight size={15} aria-hidden="true" />
              </Link>
            ))}
          </nav>
          <div className="footer-col footer-contact">
            <h4>Get in Touch</h4>
            <a href={COMPANY_MAPS_URL} target="_blank" rel="noopener noreferrer">
              <MapPin size={18} aria-hidden="true" />
              <span>{COMPANY_LOCATION}</span>
            </a>
            <a href={`mailto:${COMPANY_EMAIL}`}>
              <Mail size={18} aria-hidden="true" />
              <span>{COMPANY_EMAIL}</span>
            </a>
            {COMPANY_PHONES.map((phone) => (
              <a href={phone.href} key={phone.name}>
                {phone.name === 'WhatsApp'
                  ? <WhatsAppIcon className="footer-contact-whatsapp" />
                  : <Phone size={18} aria-hidden="true" />}
                <span>{phone.name}: {phone.number}</span>
              </a>
            ))}
          </div>
        </div>
        <div className="footer-waves" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
      </div>
      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <p>© 2026 <strong>LexionTech Solution.</strong> All rights reserved.</p>
          <p className="footer-made-with">Built with <span aria-label="love">♥</span> for a smarter tomorrow.</p>
          <nav className="footer-legal" aria-label="Legal">
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <a href="/sitemap.xml">Sitemap</a>
          </nav>
        </div>
      </div>
    </footer>
  )
}
