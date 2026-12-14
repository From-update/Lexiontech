import { SOCIAL_LINKS } from '../data/contact.js'

export default function SocialLinks() {
  return (
    <div className="social-row" aria-label="LexionTech social and business profiles">
      {SOCIAL_LINKS.map(({ label, mark, href }) => (
        <a
          href={href}
          key={label}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open LexionTech on ${label}`}
          title={label}
        >
          {mark}
        </a>
      ))}
    </div>
  )
}
