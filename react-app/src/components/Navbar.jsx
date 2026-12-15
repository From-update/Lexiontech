import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import ScrollProgress from './ScrollProgress.jsx'

const navItems = [
  { to: '/', label: 'Home', end: true },
  { to: '/about', label: 'About' },
  { to: '/services', label: 'Services' },
  { to: '/products', label: 'Products' },
  { to: '/contact', label: 'Contact' },
]

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const location = useLocation()

  useEffect(() => setMenuOpen(false), [location.pathname])

  return (
    <header className="nav" id="siteNav">
      <ScrollProgress />
      <div className="nav-inner">
        <Link to="/" className="brand" aria-label="LexionTech home">
          <img src="/assets/logo-mark.png" alt="" className="brand-logo" />
          <img src="/assets/logo-wordmark.png" alt="" className="brand-wordmark" />
        </Link>
        <nav className={`nav-links${menuOpen ? ' mobile-open' : ''}`} aria-label="Main navigation">
          {navItems.map(({ to, label, end }) => (
            <NavLink key={to} to={to} end={end}>
              {label}
            </NavLink>
          ))}
        </nav>
        <Link to="/contact#contact-form" className="nav-cta">Start a Project</Link>
        <button
          type="button"
          className={`nav-burger${menuOpen ? ' open' : ''}`}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X size={25} aria-hidden="true" /> : <Menu size={25} aria-hidden="true" />}
        </button>
      </div>
    </header>
  )
}
