import { Link } from 'react-router-dom'
import Reveal from '../components/Reveal.jsx'

const searchTags = [
  { tag: '#LexionTech', to: '/about' },
  { tag: '#LexionTechSolution', to: '/services' },
  { tag: '#BestITCompanyInPollachi', to: '/contact' },
  { tag: '#ITCompanyInPollachi', to: '/services' },
  { tag: '#ITCompanyInCoimbatore', to: '/contact' },
  { tag: '#BestITCompanyCoimbatore', to: '/services' },
  { tag: '#SoftwareDevelopmentPollachi', to: '/services#software-development' },
  { tag: '#WebDevelopmentCoimbatore', to: '/services#web-hosting' },
  { tag: '#AISolutionsIndia', to: '/services#ai-solutions' },
  { tag: '#SaaSProducts', to: '/services#saas-products' },
  { tag: '#ERPAndCRMDevelopment', to: '/services#erp-crm-development' },
  { tag: '#CloudHostingIndia', to: '/services#cloud-hosting' },
  { tag: '#MobileAppDevelopment', to: '/services#mobile-app-development' },
  { tag: '#DigitalMarketingCoimbatore', to: '/services#digital-marketing' },
]

export default function LocalFocusTags() {
  return (
    <section className="section local-tags-section" aria-labelledby="local-tags-heading">
      <div className="container">
        <Reveal as="p" className="eyebrow center">POLLACHI &amp; COIMBATORE IT SOLUTIONS</Reveal>
        <Reveal as="h2" className="section-title center" id="local-tags-heading">
          SERVING POLLACHI, COIMBATORE &amp; BEYOND
        </Reveal>
        <Reveal as="p" className="section-sub center">
          Based in Pollachi and partnering with ambitious businesses across Coimbatore, Tamil Nadu, and globally — LexionTech Solution builds scalable software, AI systems, cloud infrastructure, and digital growth platforms.
        </Reveal>
        <Reveal className="local-tags-wrap" aria-label="Local service and technology hashtags">
          {searchTags.map(({ tag, to }) => (
            <Link key={tag} to={to} className="local-tag-pill">
              {tag}
            </Link>
          ))}
        </Reveal>
      </div>
    </section>
  )
}
