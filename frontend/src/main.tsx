import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import App from './App'
import AuthProvider from './auth/AuthProvider'
import './styles/gradients.css'
import './styles/base.css'
import './styles/navbar.css'
import './styles/status.css'
import './styles/forms.css'
import './styles/home.css'
import './styles/projects.css'
import './styles/blog.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
