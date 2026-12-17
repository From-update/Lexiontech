import { Link } from 'react-router-dom'
import usePageMeta from '../hooks/usePageMeta.js'

export default function NotFound() {
  usePageMeta('Page not found | LexionTech Solution', 'The requested page could not be found.', { noindex: true })
  return (
    <div className="page active">
      <section className="not-found">
        <div>
          <p className="eyebrow">404</p>
          <h1 className="section-title">PAGE NOT FOUND</h1>
          <p className="section-sub">The page you are looking for does not exist.</p>
          <Link to="/" className="btn btn-primary">Back to Home</Link>
        </div>
      </section>
    </div>
  )
}
