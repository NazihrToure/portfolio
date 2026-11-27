import { useEffect } from 'react'
import { Outlet, useLocation } from 'react-router'
import SiteFooter from './SiteFooter'
import SiteHeader from './SiteHeader'

export default function Layout() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <>
      <SiteHeader />
      <main id="main-content" tabIndex={-1}>
        <Outlet />
      </main>
      <SiteFooter />
    </>
  )
}
