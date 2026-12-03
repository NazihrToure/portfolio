import { Route, Routes } from 'react-router'
import Layout from './components/Layout'
import RequireManager from './components/RequireManager'
import BlogpostDetailPage from './pages/BlogpostDetailPage'
import BlogpostEditorPage from './pages/BlogpostEditorPage'
import BlogpostsPage from './pages/BlogpostsPage'
import ContactPage from './pages/ContactPage'
import HomePage from './pages/HomePage'
import LoginPage from './pages/LoginPage'
import NotFoundPage from './pages/NotFoundPage'
import ProjectDetailPage from './pages/ProjectDetailPage'
import ProjectEditorPage from './pages/ProjectEditorPage'
import ProjectsPage from './pages/ProjectsPage'
import RegisterPage from './pages/RegisterPage'

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="projects" element={<ProjectsPage />} />
        <Route path="projects/:id" element={<ProjectDetailPage />} />
        <Route path="blogposts" element={<BlogpostsPage />} />
        <Route path="blogposts/:id" element={<BlogpostDetailPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="login" element={<LoginPage />} />
        <Route path="register" element={<RegisterPage />} />
        <Route element={<RequireManager />}>
          <Route path="projects/new" element={<ProjectEditorPage mode="create" />} />
          <Route path="projects/:id/edit" element={<ProjectEditorPage mode="edit" />} />
          <Route path="blogposts/new" element={<BlogpostEditorPage mode="create" />} />
          <Route path="blogposts/:id/edit" element={<BlogpostEditorPage mode="edit" />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
