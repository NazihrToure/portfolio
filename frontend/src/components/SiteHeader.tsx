import { useEffect, useState } from 'react'
import { NavLink } from 'react-router'
import AccountMenu from './AccountMenu'

const links = [
  { to: '/', label: 'Who is N.Sahadou', end: true },
  { to: '/projects', label: 'Projects', end: false },
  { to: '/blogposts', label: 'Blog', end: false },
  { to: '/contact', label: 'Contact', end: false },
]

export default function SiteHeader() {
  const [menuOpen, setMenuOpen] = useState(false)

  useEffect(() => {
    function closeOnDesktop() {
      if (window.innerWidth >= 900) {
        setMenuOpen(false)
      }
    }

    window.addEventListener('resize', closeOnDesktop)
    return () => window.removeEventListener('resize', closeOnDesktop)
  }, [])

  return (
    <header className="site-header">
      <a className="skip-link" href="#main-content">Skip to content</a>
      <nav aria-label="Main navigation">
        <ul className={menuOpen ? 'mobile-nav-buttons' : 'nav-buttons'} id="nav-buttons">
          {links.map((link) => (
            <li key={link.to}>
              <NavLink to={link.to} end={link.end} onClick={() => setMenuOpen(false)}>{link.label}</NavLink>
            </li>
          ))}
          <AccountMenu onNavigate={() => setMenuOpen(false)} />
        </ul>
        <button
          className="hamburger-menu-container"
          type="button"
          aria-label="Menu"
          aria-controls="nav-buttons"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span className="hamburger-lines" aria-hidden="true">
            <span className="line line1"></span>
            <span className="line line2"></span>
            <span className="line line3"></span>
          </span>
        </button>
      </nav>
    </header>
  )
}
