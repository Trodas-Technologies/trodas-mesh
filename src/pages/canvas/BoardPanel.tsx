import { useState, type RefObject } from 'react'
import {
  Calendar, Columns3, Flag, Lightbulb, MessageSquare, Network, Pencil, Plus, Route, Save, Search, Smartphone, Target, Trash2, Undo2, Workflow, X, LayoutGrid, Map as MapIcon, Square,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { SWATCH, type Swatch } from './scene'

const ICON = { target: Target, flow: Workflow, phone: Smartphone, msg: MessageSquare, flag: Flag, layers: LayoutGrid }
export type PanelTab = 'frames' | 'library' | 'history'
export type FrameRow = { id: string; name: string; icon: keyof typeof ICON; count: number }
export type Hit = { id: string; text: string; frame: string }
export type LibRow = { name: string; shapes: string; swatch: Swatch }
export type Version = { name: string; who: string; when: string; color: string; kind: 'pencil' | 'save' | 'plus' }

export const LIB_TEMPLATES: { id: string; name: string; sub: string; icon: typeof Lightbulb }[] = [
  { id: 'brainstorm', name: 'Brainstorm', sub: 'Ideas on stickies', icon: Lightbulb },
  { id: 'mind-map', name: 'Mind Map', sub: 'Branches around a topic', icon: Network },
  { id: 'workshop-agenda', name: 'Workshop Agenda', sub: 'Steps with timeboxes', icon: Calendar },
  { id: 'retrospective', name: 'Retrospective', sub: 'Wins, fixes and actions', icon: MessageSquare },
  { id: 'kanban', name: 'Kanban Board', sub: 'To Do, Doing and Done', icon: Columns3 },
  { id: 'user-journey', name: 'User Journey Map', sub: 'Stages and pain points', icon: Route },
  { id: 'flowchart', name: 'Flowchart', sub: 'Steps and decisions', icon: Workflow },
  { id: 'product-roadmap', name: 'Product Roadmap', sub: 'Now, next and later', icon: MapIcon },
  { id: 'blank-board', name: 'Blank Board', sub: 'An empty frame', icon: Plus },
]

type Props = {
  tab: PanelTab
  setTab: (t: PanelTab) => void
  onClose: () => void
  frames: FrameRow[]
  total: number
  active: string | null
  onFrame: (id: string) => void
  onWhole: () => void
  findQ: string
  setFindQ: (q: string) => void
  findRef: RefObject<HTMLInputElement | null>
  hits: Hit[]
  onHit: (id: string) => void
  lib: LibRow[]
  hasSel: boolean
  onTemplate: (id: string) => void
  onInsert: (name: string) => void
  onRemove: (name: string) => void
  onAddSel: () => void
  versions: Version[]
  current: string
  onSave: (name: string) => void
  onRestore: (name: string) => void
}

export function BoardPanel(p: Props) {
  return (
    <aside aria-label="Board panel" className="flex w-[300px] shrink-0 flex-col border-l border-border bg-background max-md:absolute max-md:inset-y-0 max-md:right-0 max-md:z-30 max-md:w-full max-md:border-l-0 sm:max-md:w-[340px] sm:max-md:border-l sm:max-md:shadow-2xl">
      <div className="flex h-11 items-center gap-1 border-b border-border px-2">
        <div role="tablist" className="flex flex-1 gap-0.5">
          {(['frames', 'library', 'history'] as const).map((t) => (
            <button
              key={t}
              role="tab"
              aria-selected={p.tab === t}
              onClick={() => p.setTab(t)}
              className={cn('h-7 rounded-md px-2.5 text-[13px] font-medium capitalize', p.tab === t ? 'bg-muted text-foreground' : 'text-muted-foreground hover:text-foreground')}
            >
              {t}
            </button>
          ))}
        </div>
        <button aria-label="Close board panel" title="Close — Ctrl \" onClick={p.onClose} className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"><X className="size-4" /></button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto p-2">
        {p.tab === 'frames' && <Frames {...p} />}
        {p.tab === 'library' && <Library {...p} />}
        {p.tab === 'history' && <History {...p} />}
      </div>
    </aside>
  )
}

function Frames({ frames, total, active, onFrame, onWhole, findQ, setFindQ, findRef, hits, onHit }: Props) {
  const q = findQ.trim()
  return (
    <div className="flex flex-col gap-0.5">
      <label className="mb-1.5 flex h-8 items-center gap-2 rounded-lg bg-card px-2.5 text-muted-foreground ring-1 ring-foreground/10 focus-within:ring-ring">
        <Search className="size-3.5" />
        <span className="sr-only">Find on Canvas</span>
        <input
          ref={findRef}
          value={findQ}
          onChange={(e) => setFindQ(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Escape') setFindQ(''); if (e.key === 'Enter' && hits[0]) onHit(hits[0].id) }}
          placeholder="Find on Canvas"
          className="flex-1 bg-transparent text-[13px] text-foreground outline-none"
        />
        {q && <span className="text-[11px]">{hits.length}</span>}
      </label>
      {q ? (
        hits.length ? (
          hits.map((h) => (
            <button key={h.id} onClick={() => onHit(h.id)} className="flex flex-col rounded-lg px-2 py-1.5 text-left hover:bg-muted">
              <span className="truncate text-[13px]">{h.text}</span>
              <span className="text-xs text-muted-foreground">{h.frame}</span>
            </button>
          ))
        ) : (
          <div className="px-2 py-8 text-center text-[13px] text-muted-foreground">Nothing on the board matches “{q}”.</div>
        )
      ) : (
        <>
          <button onClick={onWhole} className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-left hover:bg-muted">
            <span className="flex size-7 items-center justify-center rounded-md bg-muted"><Square className="size-3.5" /></span>
            <span className="flex-1"><span className="block text-[13px] font-medium">Whole Board</span><span className="block text-xs text-muted-foreground">{frames.length} frames · {total} items</span></span>
          </button>
          <div className="mt-2 mb-1 px-2 text-xs font-medium text-muted-foreground">Frames</div>
          {frames.map((f) => {
            const Icon = ICON[f.icon] ?? LayoutGrid
            return (
              <button key={f.id} aria-current={active === f.id} onClick={() => onFrame(f.id)} className={cn('flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-left hover:bg-muted', active === f.id && 'bg-muted')}>
                <span className="flex size-7 items-center justify-center rounded-md ring-1 ring-foreground/10"><Icon className="size-3.5" /></span>
                <span className="flex-1 truncate text-[13px]">{f.name}</span>
                <span className="text-xs text-muted-foreground">{f.count}</span>
              </button>
            )
          })}
        </>
      )}
    </div>
  )
}

function Library({ lib, hasSel, onTemplate, onInsert, onRemove, onAddSel }: Props) {
  return (
    <div className="flex flex-col gap-0.5">
      <div className="mb-1 px-2 text-xs font-medium text-muted-foreground">Templates</div>
      {LIB_TEMPLATES.map((t) => (
        <button key={t.id} onClick={() => onTemplate(t.id)} className="flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-left hover:bg-muted" aria-label={`Add to the board: ${t.name}`}>
          <span className="flex size-7 items-center justify-center rounded-md ring-1 ring-foreground/10"><t.icon className="size-3.5" /></span>
          <span className="flex-1"><span className="block text-[13px]">{t.name}</span><span className="block text-xs text-muted-foreground">{t.sub}</span></span>
        </button>
      ))}
      <div className="mt-3 mb-1 flex items-center justify-between px-2">
        <span className="text-xs font-medium text-muted-foreground">Personal Library</span>
        <button
          disabled={!hasSel}
          title={hasSel ? 'Save the selection to your library' : 'Select something on the board first'}
          onClick={onAddSel}
          className="flex h-6 items-center gap-1 rounded-md px-1.5 text-xs text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-45 disabled:hover:bg-transparent"
        >
          <Plus className="size-3" />Add Selection
        </button>
      </div>
      {lib.length === 0 && <div className="px-2 py-6 text-center text-xs text-muted-foreground">Your library is empty.</div>}
      {lib.map((l) => (
        <div key={l.name} className="group flex items-center gap-2.5 rounded-lg px-2 py-1.5 hover:bg-muted">
          <span className="flex size-8 items-center justify-center rounded-md bg-background ring-1 ring-foreground/10">
            <i className="block h-4 w-5 rounded-[3px] border dark:invert dark:hue-rotate-180" style={{ background: SWATCH[l.swatch].bg === 'transparent' ? 'transparent' : SWATCH[l.swatch].bg, borderColor: SWATCH[l.swatch].stroke }} />
          </span>
          <span className="min-w-0 flex-1"><span className="block truncate text-[13px]" title={l.name}>{l.name}</span><span className="block text-xs text-muted-foreground">{l.shapes}</span></span>
          <span className="flex gap-1 opacity-0 group-focus-within:opacity-100 group-hover:opacity-100">
            <button onClick={() => onInsert(l.name)} className="h-6 rounded-md bg-card px-2 text-xs ring-1 ring-foreground/12 hover:bg-background">Insert</button>
            <button onClick={() => onRemove(l.name)} aria-label={`Remove ${l.name}`} className="flex size-6 items-center justify-center rounded-md text-muted-foreground hover:bg-background hover:text-red-400"><Trash2 className="size-3.5" /></button>
          </span>
        </div>
      ))}
    </div>
  )
}

const KIND = { pencil: Pencil, save: Save, plus: Plus }

function History({ versions, current, onSave, onRestore }: Props) {
  const [saving, setSaving] = useState(false)
  const [name, setName] = useState('')
  const submit = () => {
    const n = name.trim()
    if (!n) return
    onSave(n)
    setName('')
    setSaving(false)
  }
  return (
    <div className="flex flex-col gap-0.5">
      {saving ? (
        <form onSubmit={(e) => { e.preventDefault(); submit() }} className="mb-2 flex flex-col gap-2 rounded-lg bg-card p-2.5 ring-1 ring-foreground/10">
          <label className="text-xs font-medium text-muted-foreground" htmlFor="ver-name">Version name</label>
          <input id="ver-name" autoFocus value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Escape' && setSaving(false)} placeholder="After design crit" className="h-8 rounded-md bg-background px-2 text-[13px] ring-1 ring-foreground/12 outline-none focus:ring-ring" />
          <div className="flex justify-end gap-1.5">
            <button type="button" onClick={() => setSaving(false)} className="h-7 rounded-md px-2.5 text-xs hover:bg-muted">Cancel</button>
            <button type="submit" disabled={!name.trim()} className="h-7 rounded-md bg-primary px-2.5 text-xs font-medium text-primary-foreground disabled:opacity-50">Save Version</button>
          </div>
        </form>
      ) : (
        <button onClick={() => setSaving(true)} className="mb-2 flex h-8 items-center justify-center gap-1.5 rounded-lg bg-card text-[13px] font-medium ring-1 ring-foreground/10 hover:bg-muted"><Save className="size-3.5" />Save Version</button>
      )}
      {versions.map((v) => {
        const Icon = KIND[v.kind]
        const isCurrent = v.name === current
        const canRestore = !isCurrent
        return (
          <div key={v.name + v.when} className="group flex items-center gap-2.5 rounded-lg px-2 py-1.5 hover:bg-muted">
            <span className="flex size-7 items-center justify-center rounded-md ring-1 ring-foreground/10"><Icon className="size-3.5" /></span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-1.5 text-[13px]"><span className="truncate">{v.name}</span>{isCurrent && <span className="rounded bg-green-500/12 px-1 text-[10.5px] text-green-300">Current</span>}</span>
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground"><i className="size-2 rounded-full" style={{ background: v.color }} />{v.who} · {v.when}</span>
            </span>
            {canRestore && (
              <button onClick={() => onRestore(v.name)} aria-label={`Restore ${v.name}`} className="flex h-6 items-center gap-1 rounded-md bg-card px-2 text-xs opacity-0 ring-1 ring-foreground/12 group-focus-within:opacity-100 group-hover:opacity-100 hover:bg-background">
                <Undo2 className="size-3" />Restore
              </button>
            )}
          </div>
        )
      })}
    </div>
  )
}
