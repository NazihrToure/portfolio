import { Link } from 'react-router'

export default function NotFoundPage() {
  return (
    <div className="page narrow-page max-width-container">
      <p className="eyebrow">404</p>
      <h1>Page not found</h1>
      <p className="page-intro">The page you are looking for does not exist or has been moved.</p>
      <div className="form-actions">
        <Link className="button" to="/">Go to the home page</Link>
        <Link className="button button-secondary" to="/projects">View projects</Link>
      </div>
    </div>
  )
}
