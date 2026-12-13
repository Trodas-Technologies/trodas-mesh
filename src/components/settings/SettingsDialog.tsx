import { useEffect, useState } from 'react'
import { X } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { ME, WORKSPACE } from '@/data/people'
import { useUi, type SettingsSection, type Theme } from '@/lib/store'
import { notify } from '@/lib/notify'
import { cn } from '@/lib/utils'
import { SECTIONS, type Row } from './sections'

const ACCOUNT: SettingsSection[] = ['profile', 'preferences']
const WS: SettingsSection[] = ['workspace', 'team', 'billing']

export function SettingsDialog() {
  const section = useUi((s) => s.settings)
  const close = useUi((s) => s.closeSettings)
  const open = useUi((s) => s.openSettings)
  const saved = useUi((s) => s.settingsValues)
  const save = useUi((s) => s.saveSettings)
  const setTheme = useUi((s) => s.setTheme)
  const [vals, setVals] = useState<Record<string, string | boolean>>({})

  useEffect(() => { if (!section) setVals({}) }, [section])

  const dirty = Object.keys(vals).length > 0
  const sec = SECTIONS[section ?? 'profile']
  const value = (r: Exclude<Row, { k: 'head' }>) =>
    r.id in vals ? vals[r.id] : r.id in saved ? saved[r.id] : r.k === 'switch' ? r.on : r.k === 'photo' ? '' : r.v
  const change = (id: string, v: string | boolean) => setVals((s) => ({ ...s, [id]: v }))
  const doSave = () => {
    if (!dirty) return
    save(vals)
    if (typeof vals.theme === 'string') setTheme(vals.theme.toLowerCase() as Theme)
    close()
    notify({ title: 'Settings saved', sub: 'Changes apply right away.' })
  }

  const nav = (keys: SettingsSection[]) =>
    keys.map((k) => {
      const S = SECTIONS[k]
      return (
        <button
          key={k}
          aria-current={section === k ? 'page' : undefined}
          onClick={() => open(k)}
          className={cn('flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[13px] text-muted-foreground hover:bg-muted/60 hover:text-foreground max-md:w-auto max-md:shrink-0 max-md:whitespace-nowrap', section === k && 'bg-muted text-foreground')}
        >
          <S.icon className="size-3.5" />{S.title}
        </button>
      )
    })

  return (
    <Dialog open={!!section} onOpenChange={(o) => { if (!o) close() }}>
      <DialogContent showCloseButton={false} className="flex h-[min(640px,calc(100dvh-24px))] w-[min(820px,calc(100vw-24px))] max-w-none gap-0 overflow-hidden p-0 max-md:flex-col sm:max-w-none md:h-[min(640px,calc(100dvh-48px))]">
        <aside className="flex w-[190px] shrink-0 flex-col border-r border-border bg-background/40 p-2 max-md:w-full max-md:flex-row max-md:gap-1 max-md:overflow-x-auto max-md:border-r-0 max-md:border-b max-md:[scrollbar-width:none]">
          <div className="px-2 pt-1.5 pb-3 text-sm font-semibold max-md:hidden">Settings</div>
          <div className="px-2 pb-1 text-[11px] font-medium text-muted-foreground/70 max-md:hidden">Account</div>
          {nav(ACCOUNT)}
          <div className="mt-3 px-2 pb-1 text-[11px] font-medium text-muted-foreground/70 max-md:hidden">{WORKSPACE}</div>
          {nav(WS)}
          <div className="flex-1" />
          <div className="flex items-center gap-2 p-2 max-md:hidden">
            <span className="flex size-6 items-center justify-center rounded-md text-[10px] font-semibold text-white" style={{ background: ME.color }}>{ME.initials}</span>
            <span className="min-w-0 text-xs"><span className="block font-medium">{ME.name}</span><span className="block text-muted-foreground">Admin · Business</span></span>
          </div>
        </aside>
        <section className="flex min-w-0 flex-1 flex-col">
          <div className="flex items-start gap-3 border-b border-border px-4 py-3 md:px-5 md:py-4">
            <div className="flex-1">
              <DialogTitle className="text-sm font-semibold">{sec.title}</DialogTitle>
              <DialogDescription className="text-[13px] text-muted-foreground">{sec.sub}</DialogDescription>
            </div>
            <button aria-label="Close settings" onClick={close} className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"><X className="size-4" /></button>
          </div>
          <div className="min-h-0 flex-1 overflow-auto px-4 py-2 md:px-5">
            {sec.rows.map((r, i) => {
              if (r.k === 'head') return <div key={i} className="pt-4 pb-1 text-xs font-semibold text-muted-foreground">{r.label}</div>
              const v = value(r)
              return (
                <div key={r.id} className={cn('flex items-center gap-6 border-b border-border/60 py-3 last:border-0', r.k !== 'switch' && 'max-md:flex-col max-md:items-stretch max-md:gap-2')}>
                  <div className="min-w-0 shrink md:w-[220px] md:shrink-0">
                    <div className="text-[13px] font-medium">{r.label}</div>
                    <div className="text-xs text-muted-foreground">{r.help}</div>
                  </div>
                  <div className="flex min-w-0 flex-1 justify-end max-md:justify-start">
                    {r.k === 'photo' && (
                      <div className="flex items-center gap-2">
                        <span className={cn('flex size-10 items-center justify-center text-sm font-semibold', r.round ? 'rounded-full' : 'rounded-xl')} style={{ background: v === 'removed' ? 'var(--muted)' : r.swatch, color: r.ink }}>{v === 'removed' ? '' : r.mark}</span>
                        <button className="h-[30px] rounded-lg border border-border bg-card px-2.5 text-[13px] font-medium hover:bg-muted" onClick={() => change(r.id, 'changed')}>Change</button>
                        <button className="h-[30px] rounded-lg px-2.5 text-[13px] text-muted-foreground hover:bg-muted hover:text-foreground" onClick={() => change(r.id, 'removed')}>Remove</button>
                      </div>
                    )}
                    {r.k === 'text' && (
                      <label className="flex h-8 w-full md:max-w-[300px] items-center rounded-lg bg-background ring-1 ring-border focus-within:ring-ring">
                        {r.prefix && <span className="pl-2.5 text-[13px] text-muted-foreground">{r.prefix}</span>}
                        <input value={v as string} placeholder={r.ph} onChange={(e) => change(r.id, e.target.value)} aria-label={r.label} className="h-full min-w-0 flex-1 bg-transparent px-2.5 text-[13px] outline-none" />
                        {r.suffix && <span className="pr-2.5 text-[13px] text-muted-foreground">{r.suffix}</span>}
                        {r.badge && <span className="mr-1.5 rounded-md border border-green-500/30 bg-green-500/12 px-1.5 text-[11px] font-medium text-green-300">{r.badge}</span>}
                      </label>
                    )}
                    {r.k === 'area' && (
                      <div className="w-full md:max-w-[300px]">
                        <textarea value={v as string} maxLength={160} onChange={(e) => change(r.id, e.target.value)} aria-label={r.label} rows={3} className="w-full resize-none rounded-lg bg-background px-2.5 py-2 text-[13px] ring-1 ring-border outline-none focus:ring-ring" />
                        <div className="text-right text-[11px] text-muted-foreground">{(v as string).length} / 160</div>
                      </div>
                    )}
                    {r.k === 'select' && (
                      <Select value={v as string} onValueChange={(x) => change(r.id, x as string)}>
                        <SelectTrigger className="w-full md:max-w-[300px]" aria-label={r.label}>
                          <SelectValue />
                          {r.cur && v === r.cur && <span className="ml-auto rounded-md bg-muted px-1.5 text-[11px] text-muted-foreground">Current</span>}
                        </SelectTrigger>
                        <SelectContent>
                          {r.opts.map((o) => (
                            <SelectItem key={o} value={o}>{o}{r.cur === o && <span className="ml-2 text-[11px] text-muted-foreground">Current</span>}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                    {r.k === 'switch' && <Switch aria-label={r.label} checked={v as boolean} onCheckedChange={(x) => change(r.id, x)} />}
                  </div>
                </div>
              )
            })}
          </div>
          <div className="flex items-center gap-2 border-t border-border px-4 py-3 md:px-5">
            <span className={cn('flex-1 text-xs', dirty ? 'text-amber-300' : 'text-muted-foreground/70')}>{dirty ? 'Unsaved changes' : `Changes apply to everyone in ${WORKSPACE}.`}</span>
            <button onClick={close} className="h-[30px] rounded-lg px-3 text-[13px] font-medium hover:bg-muted">Cancel</button>
            <button onClick={doSave} disabled={!dirty} className="h-[30px] rounded-lg bg-primary px-3 text-[13px] font-medium text-primary-foreground disabled:opacity-50">Save changes</button>
          </div>
        </section>
      </DialogContent>
    </Dialog>
  )
}
