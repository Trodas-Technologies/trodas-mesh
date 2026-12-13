import { lazy, Suspense, useEffect } from 'react'
import { createRootRoute, createRoute, createRouter, Outlet, redirect } from '@tanstack/react-router'
import { Analytics } from '@vercel/analytics/react'
import { Toaster } from 'sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import { Rail } from '@/components/shell/Rail'
import { SettingsDialog } from '@/components/settings/SettingsDialog'
import { applyTheme, useUi } from '@/lib/store'
import { HomePage } from '@/pages/Home'
import { TemplatesPage } from '@/pages/Templates'

const CanvasPage = lazy(() => import('@/pages/canvas/CanvasPage'))
const ProjectsPage = lazy(() => import('@/pages/projects/ProjectsPage'))
const DocumentsPage = lazy(() => import('@/pages/documents/DocumentsPage'))

function RootLayout() {
  const theme = useUi((s) => s.theme)
  useEffect(() => {
    applyTheme(theme)
    if (theme !== 'system') return
    const mq = window.matchMedia('(prefers-color-scheme: dark)')
    const on = () => applyTheme('system')
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [theme])
  return (
    <TooltipProvider delay={300}>
      <div className="flex min-h-dvh bg-background text-sm text-foreground">
        <Rail />
        <Suspense fallback={<div className="flex-1" />}>
          <Outlet />
        </Suspense>
      </div>
      <SettingsDialog />
      <Toaster position="bottom-right" offset={16} />
      <Analytics />
    </TooltipProvider>
  )
}

const rootRoute = createRootRoute({ component: RootLayout })

const indexRoute = createRoute({ getParentRoute: () => rootRoute, path: '/', beforeLoad: () => { throw redirect({ to: '/home' }) } })
const homeRoute = createRoute({ getParentRoute: () => rootRoute, path: '/home', component: HomePage })
const templatesRoute = createRoute({ getParentRoute: () => rootRoute, path: '/templates', component: TemplatesPage })

export type CanvasSearch = { template?: string; frame?: string }
export const canvasRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/canvas',
  validateSearch: (s: Record<string, unknown>): CanvasSearch => ({
    template: typeof s.template === 'string' ? s.template : undefined,
    frame: typeof s.frame === 'string' ? s.frame : undefined,
  }),
  component: CanvasPage,
})

export const projectsRoute = createRoute({ getParentRoute: () => rootRoute, path: '/projects', component: ProjectsPage })

export type DocsSearch = { doc?: string; template?: string }
export const documentsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/documents',
  validateSearch: (s: Record<string, unknown>): DocsSearch => ({
    doc: typeof s.doc === 'string' ? s.doc : undefined,
    template: typeof s.template === 'string' ? s.template : undefined,
  }),
  component: DocumentsPage,
})

const routeTree = rootRoute.addChildren([indexRoute, homeRoute, templatesRoute, canvasRoute, projectsRoute, documentsRoute])

export const router = createRouter({ routeTree, defaultPreload: 'intent' })

declare module '@tanstack/react-router' {
  interface Register { router: typeof router }
}
