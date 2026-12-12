import { ArrowRight } from 'lucide-react'
import { ME, PEOPLE, type PersonId } from '@/data/people'

export type BoardView = 'board' | 'outline' | 'comments' | 'activity'
export type OutlineFrame = { id: string; name: string; lines: string[] }

const who = (id: PersonId | 'me') => (id === 'me' ? { name: ME.name, initials: ME.initials, color: ME.color } : PEOPLE[id])

const COMMENTS: { by: PersonId; frame: string; frameId: string; when: string; text: string }[] = [
  { by: 'kofi', frame: 'Open Questions', frameId: 'questions', when: '2 h ago', text: 'Finance wants the final say on late fees. Can we agree this before Friday?' },
  { by: 'yuki', frame: 'Invoice Screen', frameId: 'screen', when: '4 h ago', text: 'Moved paid invoices to the end. Does the overdue total still read first?' },
  { by: 'eli', frame: 'User Flow', frameId: 'flow', when: 'Yesterday', text: 'Three of twelve merchants turned off reminders they did not understand.' },
]
const ACTIVITY: { by: PersonId | 'me'; text: string; when: string }[] = [
  { by: 'yuki', text: 'moved 3 stickies on Invoice Screen', when: '2 min' },
  { by: 'kofi', text: 'commented on Open Questions', when: '2 h' },
  { by: 'me', text: 'saved version Beta Review Ready', when: '11:40' },
  { by: 'yuki', text: 'saved version Before Beta Review', when: '11:20' },
  { by: 'ama', text: 'added Decisions: payouts ship in v1', when: 'Mon' },
  { by: 'kofi', text: 'saved version Flow Agreed', when: 'Mon' },
]

function Av({ id }: { id: PersonId | 'me' }) {
  const p = who(id)
  return <span className="flex size-7 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-white" style={{ background: p.color }}>{p.initials}</span>
}

export function BoardViews({ view, outline, onOpen }: { view: BoardView; outline: OutlineFrame[]; onOpen: (frameId: string) => void }) {
  return (
    <div className="absolute inset-0 z-10 overflow-y-auto bg-background">
      <div className="mx-auto flex max-w-[760px] flex-col gap-3 p-6">
        {view === 'outline' &&
          outline.map((f) => (
            <section key={f.id} className="rounded-xl bg-card p-4 ring-1 ring-foreground/10">
              <div className="mb-2 flex items-center justify-between">
                <h2 className="text-sm font-semibold">{f.name}<span className="ml-2 text-xs font-normal text-muted-foreground">{f.lines.length} items</span></h2>
                <button onClick={() => onOpen(f.id)} className="flex h-7 items-center gap-1 rounded-md px-2 text-xs text-muted-foreground hover:bg-muted hover:text-foreground">Open on board<ArrowRight className="size-3" /></button>
              </div>
              {f.lines.length ? (
                <ul className="list-disc space-y-1 pl-5 text-[13px] text-foreground/90">{f.lines.map((l, i) => <li key={i}>{l}</li>)}</ul>
              ) : (
                <p className="text-[13px] text-muted-foreground">Nothing in this frame yet.</p>
              )}
            </section>
          ))}
        {view === 'comments' &&
          COMMENTS.map((c) => (
            <section key={c.text} className="flex gap-3 rounded-xl bg-card p-4 ring-1 ring-foreground/10">
              <Av id={c.by} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 text-[13px]"><b className="font-semibold">{PEOPLE[c.by].name}</b><span className="text-xs text-muted-foreground">{c.when}</span></div>
                <p className="mt-1 text-[13px]">{c.text}</p>
                <button onClick={() => onOpen(c.frameId)} className="mt-2 inline-flex h-6 items-center gap-1 rounded-md bg-muted px-2 text-xs hover:text-foreground">{c.frame}<ArrowRight className="size-3" /></button>
              </div>
            </section>
          ))}
        {view === 'activity' && (
          <section className="rounded-xl bg-card ring-1 ring-foreground/10">
            {ACTIVITY.map((a, i) => (
              <div key={i} className="flex items-center gap-3 border-b border-foreground/6 px-4 py-3 last:border-0">
                <Av id={a.by} />
                <p className="flex-1 text-[13px]"><b className="font-semibold">{who(a.by).name}</b> {a.text}</p>
                <span className="text-xs text-muted-foreground">{a.when}</span>
              </div>
            ))}
          </section>
        )}
      </div>
    </div>
  )
}
