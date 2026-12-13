import { useState } from 'react'
import { Link, useRouterState } from '@tanstack/react-router'
import { LogOut, Menu } from 'lucide-react'
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { ME } from '@/data/people'
import { useUi, type SettingsSection } from '@/lib/store'
import { notify } from '@/lib/notify'
import { cn } from '@/lib/utils'
import { MeshLogo, NAV, THEMES } from './Rail'
import { PROFILE_ITEMS } from './profile-items'

/** Phone and small-tablet navigation: replaces the left rail below md. */
export function MobileNav() {
  const [open, setOpen] = useState(false)
  const path = useRouterState({ select: (s) => s.location.pathname })
  const theme = useUi((s) => s.theme)
  const setTheme = useUi((s) => s.setTheme)
  const openSettings = useUi((s) => s.openSettings)
  const row = 'flex h-10 w-full items-center gap-3 rounded-lg px-2.5 text-left text-sm text-muted-foreground hover:bg-muted hover:text-foreground'

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger aria-label="Open menu" className="-ml-1 flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground md:hidden">
        <Menu className="size-[18px]" />
      </SheetTrigger>
      <SheetContent side="left" className="w-[280px] gap-0 p-3 data-[side=left]:w-[280px]">
        <div className="flex items-center gap-2.5 px-1 pt-0.5 pb-4">
          <span className="flex size-[30px] items-center justify-center rounded-lg bg-foreground text-background"><MeshLogo className="size-[18px]" /></span>
          <SheetTitle className="text-sm font-semibold">Trodas Mesh</SheetTitle>
        </div>
        <nav aria-label="Sections" className="flex flex-col gap-0.5">
          {NAV.map((n, i) =>
            'sep' in n ? (
              <div key={i} className="mx-2.5 my-1.5 h-px bg-foreground/10" />
            ) : (
              <Link key={n.to} to={n.to} onClick={() => setOpen(false)} className={cn(row, path.startsWith(n.to) && 'bg-muted text-foreground')} aria-current={path.startsWith(n.to) ? 'page' : undefined}>
                <n.icon className="size-4" />
                {n.label}
              </Link>
            ),
          )}
        </nav>
        <div className="flex-1" />
        <div className="flex flex-col gap-0.5 border-t border-border pt-2">
          {PROFILE_ITEMS.map((p) => (
            <button key={p.id} className={row} onClick={() => { setOpen(false); openSettings(p.id as SettingsSection) }}>
              <p.icon className="size-4" />
              {p.label}
            </button>
          ))}
          <div className="flex h-10 items-center gap-3 px-2.5 text-sm text-muted-foreground">
            <span className="flex-1">Theme</span>
            <span role="radiogroup" aria-label="Theme" className="flex rounded-lg bg-background p-0.5 ring-1 ring-border">
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  role="radio"
                  aria-checked={theme === t.id}
                  aria-label={t.label}
                  onClick={() => setTheme(t.id)}
                  className={cn('flex h-7 w-9 items-center justify-center rounded-md', theme === t.id && 'bg-muted text-foreground')}
                >
                  <t.icon className="size-[14px]" />
                </button>
              ))}
            </span>
          </div>
        </div>
        <div className="mt-2 flex items-center gap-2.5 border-t border-border px-1 pt-3">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg text-xs font-semibold text-white" style={{ background: ME.color }}>{ME.initials}</span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-[13px] font-semibold">{ME.name}</span>
            <span className="block truncate text-xs text-muted-foreground">{ME.email}</span>
          </span>
          <button aria-label="Sign out" className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground" onClick={() => notify({ title: 'Signed out', sub: 'This is a demo workspace, so you stay signed in.' })}>
            <LogOut className="size-4" />
          </button>
        </div>
      </SheetContent>
    </Sheet>
  )
}
