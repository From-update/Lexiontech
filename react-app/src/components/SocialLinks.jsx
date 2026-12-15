import { SOCIAL_LINKS } from '../data/contact.js'

export function WhatsAppIcon({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12.04 2a9.9 9.9 0 0 0-8.5 15l-1.1 4.1 4.2-1.1A9.9 9.9 0 1 0 12.04 2Zm0 18.1a8.1 8.1 0 0 1-4.1-1.1l-.3-.2-2.5.7.7-2.5-.2-.3a8.1 8.1 0 1 1 6.4 3.4Zm4.5-6.1c-.2-.1-1.3-.7-1.5-.8-.2-.1-.4-.1-.5.1l-.7.8c-.1.2-.3.2-.5.1a6.6 6.6 0 0 1-1.9-1.2 7.3 7.3 0 0 1-1.3-1.6c-.1-.2 0-.3.1-.4l.4-.5.2-.4v-.4l-.7-1.7c-.2-.4-.4-.4-.5-.4h-.5c-.2 0-.4.1-.6.3-.2.2-.8.8-.8 1.9s.8 2.2.9 2.3c.1.2 1.6 2.5 3.9 3.4.5.2.9.4 1.2.4.5.2.9.1 1.2.1.4-.1 1.3-.5 1.5-1 .2-.5.2-.9.1-1-.1-.2-.2-.2-.4-.3Z" />
    </svg>
  )
}

export default function SocialLinks() {
  return (
    <div className="social-row" aria-label="LexionTech social and business profiles">
      {SOCIAL_LINKS.map(({ label, mark, href }) => {
        const isWhatsApp = label === 'WhatsApp'
        return (
          <a
            href={href}
            key={label}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open LexionTech on ${label}`}
            title={label}
          >
            {isWhatsApp ? <WhatsAppIcon /> : mark}
          </a>
        )
      })}
    </div>
  )
}
