import { Link, useRouterState } from '@tanstack/react-router'
import { CircleHelp, FileText, Folder, House, LayoutTemplate, LogOut, Monitor, Moon, Shapes, Sun } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuShortcut, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { SHORTCUTS } from '@/data/shortcuts'
import { ME } from '@/data/people'
import { useUi, type SettingsSection, type Theme } from '@/lib/store'
import { Keys } from './Kbd'
import { cn } from '@/lib/utils'
import { notify } from '@/lib/notify'
import { PROFILE_ITEMS } from './profile-items'

export const NAV = [
  { to: '/home', label: 'Home', icon: House },
  { to: '/templates', label: 'Templates', icon: LayoutTemplate },
  { to: '/canvas', label: 'Canvas', icon: Shapes },
  { sep: true },
  { to: '/projects', label: 'Projects', icon: Folder },
  { to: '/documents', label: 'Documents', icon: FileText },
] as const

export const THEMES: { id: Theme; label: string; icon: typeof Sun }[] = [
  { id: 'system', label: 'System', icon: Monitor },
  { id: 'light', label: 'Light', icon: Sun },
  { id: 'dark', label: 'Dark', icon: Moon },
]

export const MeshLogo = ({ className }: { className?: string }) => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round">
    <path d="M5 6h14M12 6v13M5 6l7 7 7-7" />
  </svg>
)

export function Rail() {
  const path = useRouterState({ select: (s) => s.location.pathname })
  const help = SHORTCUTS[path] ?? SHORTCUTS['/home']
  const theme = useUi((s) => s.theme)
  const setTheme = useUi((s) => s.setTheme)
  const openSettings = useUi((s) => s.openSettings)

  return (
    <nav aria-label="Sections" className="sticky top-0 z-30 hidden h-dvh w-12 md:flex shrink-0 flex-col items-center gap-1 border-r border-border py-2.5">
      <Link to="/home" aria-label="Trodas Mesh home" className="mb-3.5 flex size-[30px] items-center justify-center rounded-lg bg-foreground text-background">
        <MeshLogo className="size-[18px]" />
      </Link>
      {NAV.map((n, i) =>
        'sep' in n ? (
          <div key={i} className="my-1.5 h-px w-5 bg-foreground/12" />
        ) : (
          <Tooltip key={n.to}>
            <TooltipTrigger
              render={
                <Link
                  to={n.to}
                  aria-label={n.label}
                  className={cn(
                    'flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground',
                    path.startsWith(n.to) && 'bg-muted text-foreground',
                  )}
                />
              }
            >
              <n.icon className="size-4" />
            </TooltipTrigger>
            <TooltipContent side="right">{n.label}</TooltipContent>
          </Tooltip>
        ),
      )}
      <div className="flex-1" />
      <Popover>
        <PopoverTrigger
          aria-label="Keyboard shortcuts"
          className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground aria-expanded:bg-muted aria-expanded:text-foreground"
        >
          <CircleHelp className="size-4" />
        </PopoverTrigger>
        <PopoverContent side="right" align="end" sideOffset={8} className="w-[270px] gap-0 p-2 text-[13px]">
          <div className="px-2 pt-1.5 pb-0.5 text-[11px] font-medium text-muted-foreground/70">{help.title}</div>
          {help.keys.map((k) => (
            <div key={k.name} className="flex items-center justify-between px-2 py-[5px]">
              <span>{k.name}</span>
              <Keys keys={k.keys} />
            </div>
          ))}
          {help.more && (
            <button
              className="mt-1 w-full rounded-md px-2 py-1.5 text-left text-[13px] text-muted-foreground hover:bg-muted hover:text-foreground"
              onClick={() => window.dispatchEvent(new CustomEvent('mesh:shortcuts'))}
            >
              {help.more}
            </button>
          )}
        </PopoverContent>
      </Popover>
      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label={`Open profile for ${ME.name}`}
          className="mt-1 size-7 rounded-lg text-[11px] font-semibold text-white aria-expanded:ring-2 aria-expanded:ring-muted-foreground aria-expanded:ring-offset-2 aria-expanded:ring-offset-background"
          style={{ background: ME.color }}
        >
          {ME.initials}
        </DropdownMenuTrigger>
        <DropdownMenuContent side="right" align="end" sideOffset={8} className="w-[250px]">
          <div className="flex items-center gap-2.5 p-2">
            <span className="flex size-8 items-center justify-center rounded-lg text-xs font-semibold text-white" style={{ background: ME.color }}>{ME.initials}</span>
            <span className="min-w-0">
              <span className="block text-[13px] font-semibold">{ME.name}</span>
              <span className="block text-xs text-muted-foreground">{ME.email}</span>
            </span>
          </div>
          <DropdownMenuSeparator />
          {PROFILE_ITEMS.map((p) => (
            <DropdownMenuItem key={p.id} onClick={() => openSettings(p.id as SettingsSection)}>
              <p.icon className="text-muted-foreground" />
              {p.label}
              {p.kb && <DropdownMenuShortcut>{p.kb}</DropdownMenuShortcut>}
            </DropdownMenuItem>
          ))}
          <DropdownMenuSeparator />
          <div className="flex items-center gap-2 py-1 pr-1 pl-2 text-[13px]">
            <span className="flex-1">Theme</span>
            <span role="radiogroup" aria-label="Theme" className="flex rounded-lg bg-background p-0.5 ring-1 ring-border">
              {THEMES.map((t) => (
                <button
                  key={t.id}
                  role="radio"
                  aria-checked={theme === t.id}
                  aria-label={t.label}
                  title={t.label}
                  onClick={() => setTheme(t.id)}
                  className={cn('flex h-[22px] w-[26px] items-center justify-center rounded-md text-muted-foreground', theme === t.id && 'bg-muted text-foreground')}
                >
                  <t.icon className="size-[13px]" />
                </button>
              ))}
            </span>
          </div>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => notify({ title: 'Signed out', sub: 'This is a demo workspace, so you stay signed in.' })}>
            <LogOut className="text-muted-foreground" />
            Sign Out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </nav>
  )
}
