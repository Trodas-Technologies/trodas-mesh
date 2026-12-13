import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Activity, Bell, CalendarClock, Check, ChevronLeft, ChevronRight, CircleAlert, CircleCheck, ClipboardCheck, Clock, Copy, Download, Ellipsis,
  FlaskConical, Flag, Link2, Mail, MessageSquare, Receipt, Rocket, Shapes, TriangleAlert, Users, Wallet, X,
} from 'lucide-react'
import { PageLayout } from '@/components/shell/PageLayout'
import { HeaderButton } from '@/components/shell/HeaderButton'
import { Card, Pill, TONE_ICON, type Tone } from '@/components/shell/Badge'
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { PEOPLE, type PersonId } from '@/data/people'
import { DUE_R, DUE_Y, HEALTH, MS_R, MS_Y, PROJECTS, QUEUE, RUNWAY, WEEK } from '@/data/home'
import { notify } from '@/lib/notify'
import { cn } from '@/lib/utils'

const ICONS = { receipt: Receipt, wallet: Wallet, flask: FlaskConical, link: Link2, bell: Bell, rocket: Rocket, alert: CircleAlert, calclock: CalendarClock, msg: MessageSquare, mail: Mail, clip: ClipboardCheck }

function download(name: string, text: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([text], { type: 'text/csv' }))
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

const projectCsv = () =>
  ['Project,Lead,Progress,Due,Open,Status', ...PROJECTS.map((p) => [p.name, PEOPLE[p.lead as PersonId].name, p.pct + '%', p.due.replace('Due ', ''), p.open, p.status].join(','))].join('\n')

export function HomePage() {
  const exportCsv = () => {
    download('project-status.csv', projectCsv())
    notify({ title: 'Export queued', sub: 'Project Status CSV, 6 projects.' })
  }
  return (
    <PageLayout
      title="Home"
      aiScope="home"
      share={{ title: 'Home', noun: 'Home', path: '/home' }}
      actions={
        <HeaderButton collapse variant="primary" onClick={exportCsv}>
          <Download className="size-3.5" />
          <span>Export</span>
        </HeaderButton>
      }
    >
      <main className="flex flex-col gap-4 p-4">
        <Tiles />
        <div className="flex flex-wrap items-stretch gap-4">
          <ProjectStatus />
          <ActionQueue />
        </div>
        <Runway />
      </main>
    </PageLayout>
  )
}

function Tiles() {
  const tiles: { title: string; icon: typeof Rocket; tone: Tone; value: string; sub: string; badge: string; badgeIcon: typeof Rocket }[] = [
    { title: 'Days to beta', icon: Rocket, tone: 'neutral', value: '20', sub: 'Mon 4 Jan', badge: 'GA in 35 days', badgeIcon: Flag },
    { title: 'Needs attention', icon: TriangleAlert, tone: 'red', value: '5', sub: 'of 17 tasks', badge: '1 blocked', badgeIcon: CircleAlert },
    { title: 'Due this week', icon: CalendarClock, tone: 'yellow', value: '5', sub: 'week of Mon 14 Dec', badge: '1 today', badgeIcon: Clock },
    { title: 'Online now', icon: Users, tone: 'green', value: '7', sub: 'of 10 teammates', badge: '2 on the board', badgeIcon: Shapes },
    { title: 'Launch progress', icon: Activity, tone: 'violet', value: '61%', sub: 'mean completion', badge: '2 of 17 done', badgeIcon: CircleCheck },
  ]
  return (
    <section aria-label="Launch tiles" className="grid grid-cols-[repeat(auto-fit,minmax(210px,1fr))] gap-3">
      {tiles.map((t) => (
        <Card key={t.title} className="flex flex-col gap-3.5 p-4">
          <div className="flex items-center gap-2.5">
            <span className={cn('flex size-[30px] items-center justify-center rounded-lg', TONE_ICON[t.tone])}><t.icon className="size-4" /></span>
            <span className="font-semibold">{t.title}</span>
          </div>
          <div className="flex items-end justify-between gap-2">
            <div>
              <div className="text-[22px] leading-tight font-semibold">{t.value}</div>
              <div className="text-xs text-muted-foreground">{t.sub}</div>
            </div>
            <Pill tone={t.tone}><t.badgeIcon />{t.badge}</Pill>
          </div>
        </Card>
      ))}
    </section>
  )
}

function WeekStrip({ due }: { due: Record<number, [string, string]> }) {
  const has = Object.keys(due).length > 0
  const label = has ? 'Due this week: ' + Object.entries(due).map(([d, v]) => WEEK[+d] + ', ' + v[0]).join('; ') : 'Nothing due this week'
  return (
    <div role="group" aria-label={label} className="flex gap-[5px] font-mono text-[9px] font-medium text-muted-foreground/70">
      {'MTWTFSS'.split('').map((l, d) => {
        const m = due[d]
        const tip = m ? WEEK[d] + ' · ' + m[0] : has ? WEEK[d] + ' · Nothing due' : 'Nothing due this week'
        return (
          <Tooltip key={d}>
            <TooltipTrigger
              render={<span tabIndex={0} className={cn('group flex flex-col items-center gap-[3px] outline-none', d === 1 && 'text-foreground')} />}
            >
              <i
                className="h-3.5 w-2 rounded-[2px] group-hover:outline group-hover:outline-offset-1 group-hover:outline-muted-foreground group-focus:outline group-focus:outline-offset-1 group-focus:outline-muted-foreground"
                style={{ background: m ? m[1] : 'var(--muted)', boxShadow: d === 1 && !m ? '0 0 0 1px #737373' : undefined }}
              />
              {l}
            </TooltipTrigger>
            <TooltipContent>{tip}</TooltipContent>
          </Tooltip>
        )
      })}
    </div>
  )
}

const BAR: Record<string, string> = { red: '#f87171', yellow: '#eab308', green: '#22c55e', violet: '#a78bfa' }

function ProjectStatus() {
  return (
    <Card aria-label="Project status" className="min-w-0 flex-[999_1_640px] overflow-hidden">
      <div className="flex items-start justify-between px-4 pt-4 pb-3">
        <div>
          <h2 className="text-sm font-semibold">Project Status</h2>
          <p className="mt-0.5 text-[13px] text-muted-foreground">Trodas Pay 2.0 launch, by project</p>
        </div>
        <Pill tone="violet">6 projects</Pill>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[860px] border-separate border-spacing-0 [&_td]:border-b [&_td]:border-foreground/6 [&_td]:px-3 [&_td]:py-[9px] [&_tbody_th]:border-b [&_tbody_th]:border-foreground/6 [&_tbody_th]:px-3 [&_tbody_th]:py-[9px] [&_tbody_tr:last-child_td]:border-0 [&_tbody_tr:last-child_th]:border-0">
          <thead>
            <tr className="[&_th]:border-b [&_th]:border-foreground/10 [&_th]:px-3 [&_th]:py-2.5 [&_th]:text-left [&_th]:text-[13px] [&_th]:font-medium [&_th]:text-muted-foreground">
              <th className="w-[26%]">Project</th><th className="w-[15%]">Lead</th><th className="w-[20%]">Progress</th><th className="w-[7%]">Open</th><th className="w-[18%]">This week</th><th className="w-[14%]">Status</th>
            </tr>
          </thead>
          <tbody>
            {PROJECTS.map((p) => {
              const Icon = ICONS[p.icon as keyof typeof ICONS]
              const lead = PEOPLE[p.lead as PersonId]
              return (
                <tr key={p.name} className="hover:[&>*]:bg-foreground/[.02]">
                  <th scope="row" className="text-left font-normal">
                    <div className="flex items-center gap-2.5">
                      <span className={cn('flex size-[30px] items-center justify-center rounded-lg', TONE_ICON[p.tone as Tone])}><Icon className="size-4" /></span>
                      <div><div className="font-semibold">{p.name}</div><div className="text-xs text-muted-foreground">{p.sub}</div></div>
                    </div>
                  </th>
                  <td><div className="flex items-center gap-2"><Avatar id={p.lead as PersonId} />{lead.name}</div></td>
                  <td>
                    <div className="mb-1.5 flex justify-between text-xs"><span className="text-[13px] font-semibold">{p.pct}%</span><span className="text-muted-foreground">{p.due}</span></div>
                    <div className="h-[5px] rounded-[3px] bg-muted"><div className="h-full rounded-[3px]" style={{ width: p.pct + '%', background: BAR[p.tone] }} /></div>
                  </td>
                  <td><span className="inline-flex size-6 items-center justify-center rounded-md bg-muted text-xs font-semibold">{p.open}</span></td>
                  <td><WeekStrip due={p.week} /></td>
                  <td><Pill tone={p.statusTone as Tone}>{p.status}</Pill></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </Card>
  )
}

export function Avatar({ id, size = 24, className }: { id: PersonId; size?: number; className?: string }) {
  const p = PEOPLE[id]
  return (
    <span className={cn('inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white', className)} style={{ width: size, height: size, background: p.color, fontSize: size <= 20 ? 8 : 10 }}>
      {p.initials}
    </span>
  )
}

function ActionQueue() {
  const [done, setDone] = useState<Record<number, boolean>>({})
  const [hideDone, setHideDone] = useState(false)
  const doneRef = useRef(done)
  doneRef.current = done
  const openCount = QUEUE.filter((_, i) => !done[i]).length
  const doneCount = QUEUE.length - openCount
  const items = QUEUE.map((q, i) => ({ ...q, i, isDone: !!done[i] })).filter((q) => !(hideDone && q.isDone))

  const act = (i: number) => {
    const was = !!done[i]
    setDone({ ...done, [i]: !was })
    if (!was) notify({ title: QUEUE[i].toast, sub: QUEUE[i].toastSub, undo: () => setDone({ ...doneRef.current, [i]: false }) })
  }
  const resolveAll = () => {
    if (!openCount) return
    const prev = done
    setDone(Object.fromEntries(QUEUE.map((_, i) => [i, true])))
    notify({ title: 'Queue resolved', sub: openCount + ' actions marked done', undo: () => setDone(prev) })
  }

  return (
    <Card aria-label="Action queue" className="relative flex min-w-0 flex-[1_1_320px] flex-col">
      <div className="flex items-start justify-between border-b border-foreground/8 px-4 pt-4 pb-3">
        <div>
          <h2 className="text-sm font-semibold">Action Queue</h2>
          <p className="mt-0.5 text-[13px] text-muted-foreground">{openCount ? openCount + ' open before the beta review' : 'Nothing open before the beta review'}</p>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger aria-label="Action queue options" className="flex size-7 items-center justify-center rounded-md hover:bg-muted aria-expanded:bg-muted">
            <Ellipsis className="size-4" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-[200px]">
            <DropdownMenuGroup>
              <DropdownMenuLabel>Queue</DropdownMenuLabel>
              <DropdownMenuItem disabled={!openCount} onClick={resolveAll}><CircleCheck />Resolve All</DropdownMenuItem>
              <DropdownMenuItem disabled={!doneCount} onClick={() => setDone({})}><ChevronLeft />Reopen All</DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuLabel>View</DropdownMenuLabel>
              <DropdownMenuCheckboxItem checked={hideDone} onCheckedChange={setHideDone}>Hide Done</DropdownMenuCheckboxItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      {items.length === 0 && (
        <div className="flex flex-1 flex-col items-center justify-center gap-1.5 px-4 py-8 text-center text-[13px] text-muted-foreground">
          <CircleCheck className="size-5 text-green-500" />All clear before the beta review.<span className="text-xs text-muted-foreground/70">Done items are hidden.</span>
        </div>
      )}
      {items.map((q) => {
        const Icon = ICONS[q.icon as keyof typeof ICONS]
        return (
          <div key={q.i} className={cn('flex items-center gap-3 border-b border-foreground/6 px-4 py-[11px] transition-opacity', q.isDone && 'opacity-55')}>
            <span className="flex size-[30px] items-center justify-center rounded-lg border border-foreground/10" style={{ color: q.color }}><Icon className="size-4" /></span>
            <div className="min-w-0 flex-1">
              <div className="text-[13px] font-semibold">{q.title}</div>
              <div className="truncate text-xs text-muted-foreground">{q.sub}</div>
            </div>
            <button
              onClick={() => act(q.i)}
              className={cn(
                'inline-flex h-[26px] items-center gap-1 rounded-lg border px-2 text-xs font-medium',
                q.isDone ? 'border-green-500/30 bg-green-500/10 text-green-300' : 'border-foreground/12 bg-card hover:bg-muted',
              )}
            >
              {q.isDone && <Check className="size-3" />}
              {q.isDone ? q.done : q.verb}
            </button>
          </div>
        )
      })}
    </Card>
  )
}

function Runway() {
  const [mode, setMode] = useState<'due' | 'ms'>('due')
  const [trace, setTrace] = useState<number | null>(null)
  const n = RUNWAY.length
  const tracing = trace !== null

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (t.closest('input, textarea, [contenteditable="true"], [role="dialog"], [role="menu"]') || e.metaKey || e.ctrlKey || e.altKey) return
      if (e.key === ']') setTrace((v) => (v === null ? 0 : (v + 1) % n))
      else if (e.key === '[') setTrace((v) => (v === null ? n - 1 : (v + n - 1) % n))
      else if (e.key === 'Escape') setTrace(null)
      else if (e.key === 'd' || e.key === 'D') setMode('due')
      else if (e.key === 'm' || e.key === 'M') setMode('ms')
      else return
      e.preventDefault()
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [n])

  const ys = mode === 'due' ? DUE_Y : MS_Y
  const right = mode === 'due' ? DUE_R : MS_R
  const t = RUNWAY[tracing ? trace : 14]
  const sel = { name: t[0], h: HEALTH[t[2]], tag: t[3], done: 100 - t[1], left: mode === 'due' ? t[4] : ['Go or no go', 'Beta bugs', 'GA announcement'].includes(t[0]) ? 'GA in 35d' : 'Beta in 20d' }
  const summary = useMemo(
    () => `Launch Runway, ${mode === 'due' ? 'time left to due date' : 'time left to milestone'}\n` + RUNWAY.map((r) => `${r[0]}: ${r[1]}% left, ${HEALTH[r[2]].label}, ${r[4]}`).join('\n'),
    [mode],
  )
  const exportRunway = () => {
    download('launch-runway.csv', ['Task,Work left,Status,Tag,Time left,Due', ...RUNWAY.map((r) => [r[0], r[1] + '%', HEALTH[r[2]].label, r[3], r[4], r[5]].join(','))].join('\n'))
    notify({ title: 'Export queued', sub: 'Launch Runway CSV, 15 tasks.' })
  }
  const copySummary = () => {
    navigator.clipboard?.writeText(summary).catch(() => {})
    notify({ title: 'Summary copied', sub: '15 tasks, with work left and time left.' })
  }

  return (
    <Card aria-label="Launch runway" className="relative overflow-hidden">
      <div className="flex flex-wrap items-start justify-between gap-3 p-4">
        <div>
          <div className="flex items-center gap-2"><h2 className="text-sm font-semibold">Launch Runway</h2><Pill dot="var(--foreground)">Tue 15 Dec</Pill></div>
          <p className="mt-0.5 text-[13px] text-muted-foreground">Days until each open task is due, against the work left on it</p>
        </div>
        <div className="flex items-center gap-1.5">
          <div role="radiogroup" aria-label="Time left to" className="relative grid w-[168px] grid-cols-2 rounded-lg bg-background p-0.5 ring-1 ring-foreground/10">
            <i aria-hidden className="absolute inset-y-0.5 left-0.5 w-[calc(50%-2px)] rounded-md bg-muted transition-transform duration-250 ease-[cubic-bezier(.2,.8,.2,1)]" style={{ transform: mode === 'due' ? 'translateX(0)' : 'translateX(100%)' }} />
            <button role="radio" aria-checked={mode === 'due'} title="Time left to due date — D" onClick={() => setMode('due')} className={cn('relative h-[26px] rounded-md text-xs font-medium', mode === 'due' ? 'text-foreground' : 'text-muted-foreground')}>Due date</button>
            <button role="radio" aria-checked={mode === 'ms'} title="Time left to milestone — M" onClick={() => setMode('ms')} className={cn('relative h-[26px] rounded-md text-xs font-medium', mode === 'ms' ? 'text-foreground' : 'text-muted-foreground')}>Milestone</button>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger render={<HeaderButton aria-label="Runway options" className="w-[30px] justify-center p-0" />}>
              <Ellipsis className="size-4" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[180px]">
              <DropdownMenuGroup>
                <DropdownMenuLabel>Share</DropdownMenuLabel>
                <DropdownMenuItem onClick={exportRunway}><Download />Export CSV</DropdownMenuItem>
                <DropdownMenuItem onClick={copySummary}><Copy />Copy Summary</DropdownMenuItem>
              </DropdownMenuGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(220px,1fr))] border-y border-foreground/8 [&>div]:border-r [&>div]:border-foreground/8 [&>div:last-child]:border-r-0">
        <Stat title="Blocked" badge="5 not started" value={<>1 <span className="text-[13px] font-normal text-muted-foreground">/ 15</span></>}>
          <div className="mt-1 flex gap-3 text-xs text-muted-foreground"><Dot c="#eab308">3 at risk</Dot><Dot c="#22c55e">6 on track</Dot></div>
        </Stat>
        <Stat title="Due First" badge="1 today" value="Today">
          <div className="mt-1 text-xs text-muted-foreground"><span className="font-mono text-foreground">Payment links</span> 94% done</div>
        </Stat>
        <Stat title="Work at Risk" badge="4 tasks" value="19%"><div className="mt-1 text-xs text-muted-foreground">of the work left on 15 open tasks</div></Stat>
        <Stat title="Due by the Beta" badge="20 days" value="73%">
          <div className="mt-2.5 h-[5px] max-w-[240px] rounded-[3px] bg-muted"><div className="h-full w-[73%] rounded-[3px] bg-green-500" /></div>
        </Stat>
      </div>

      <div className="overflow-x-auto px-4 pt-3">
        <div className="min-w-[760px]">
          <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
            <span className="w-[170px] text-right">Task, by work left</span>
            <span className="flex gap-3.5"><Dot c="#f87171">Blocked</Dot><Dot c="#eab308">At risk</Dot><Dot c="#22c55e">On track</Dot><Dot c="#737373">Not started</Dot></span>
            <span className="w-[150px]">{mode === 'due' ? 'Time left, to due date' : 'Time left, to milestone'}</span>
          </div>
          <div className="flex items-stretch gap-3">
            <div className="w-[170px] shrink-0 pt-4">
              {RUNWAY.map((r, i) => (
                <button
                  key={r[0]}
                  aria-pressed={trace === i}
                  onClick={() => setTrace(trace === i ? null : i)}
                  className={cn('block h-8 w-full text-right font-mono text-xs transition-opacity hover:text-foreground', trace === i ? 'font-bold text-foreground' : 'text-foreground/80', tracing && trace !== i && 'opacity-40')}
                >
                  {r[0]} <span className="text-muted-foreground/70">{r[1]}%</span>
                </button>
              ))}
            </div>
            <div className="relative min-w-[200px] flex-1">
              <svg viewBox="0 0 1000 512" preserveAspectRatio="none" role="img" aria-label={mode === 'due' ? 'Slope chart linking each task’s work left to its days until due' : 'Slope chart linking each task’s work left to its days until its milestone'} className="block h-[512px] w-full overflow-visible">
                {RUNWAY.map((r, i) => {
                  const y0 = 32 + 32 * i, y1 = ys[i]
                  const d = `M0 ${y0} C 500 ${y0}, 500 ${y1}, 1000 ${y1}`
                  const hi = trace === i, h = HEALTH[r[2]]
                  const stroke = hi ? 'var(--foreground)' : h.color
                  return (
                    <g key={r[0]} className="cursor-pointer transition-opacity duration-250" style={{ opacity: tracing && !hi ? 0.12 : 1 }} onClick={() => setTrace(hi ? null : i)}>
                      <path d={d} fill="none" stroke="transparent" strokeWidth={14} vectorEffect="non-scaling-stroke" />
                      <path d={d} fill="none" stroke={stroke} strokeWidth={hi ? 3 : h.w} strokeOpacity={hi ? 1 : h.so} vectorEffect="non-scaling-stroke" style={{ transition: 'd .45s cubic-bezier(.2,.8,.2,1)' }} />
                      <circle r={3.5} fill={stroke}>
                        <animateMotion key={mode} dur={3.2 + (i % 5) * 0.55 + 's'} repeatCount="indefinite" path={d} />
                      </circle>
                    </g>
                  )
                })}
              </svg>
            </div>
            <div className="w-[150px] shrink-0 pt-4">
              {right.map((r, k) => (
                <div key={k} className="flex h-8 items-center gap-2.5 text-xs font-semibold transition-opacity" style={{ opacity: tracing && r[3] !== trace ? 0.3 : 1 }}>
                  <span className="w-[52px] text-right">{r[0]}</span>
                  <span className="h-[5px] w-16 overflow-hidden rounded-[3px] bg-muted"><span className="block h-full" style={{ width: 100 - r[2] + '%', background: HEALTH[r[1]].color }} /></span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="mt-2 flex min-h-[49px] flex-wrap items-center justify-between gap-3 border-t border-foreground/8 px-4 py-2.5 text-xs">
        {tracing ? (
          <>
            <div className="flex items-center gap-2"><span className="font-mono font-semibold">{sel.name}</span><Pill dot={sel.h.color}>{sel.h.label}</Pill></div>
            <div className="flex items-center gap-3.5 text-muted-foreground">
              <span>{sel.tag}</span>
              <span>Done <b className="text-foreground">{sel.done}%</b></span>
              <b className="text-foreground">{sel.left}</b>
              <span className="flex gap-0.5">
                <button aria-label="Trace previous task" title="Trace previous task — [" onClick={() => setTrace((trace + n - 1) % n)} className="flex size-6 items-center justify-center rounded-md bg-muted"><ChevronLeft className="size-[13px]" /></button>
                <button aria-label="Trace next task" title="Trace next task — ]" onClick={() => setTrace((trace + 1) % n)} className="flex size-6 items-center justify-center rounded-md bg-muted"><ChevronRight className="size-[13px]" /></button>
              </span>
              <button onClick={() => setTrace(null)} title="Clear trace — Esc" className="flex h-6 items-center gap-1 rounded-md px-2 hover:bg-muted hover:text-foreground"><X className="size-3" />Clear</button>
            </div>
          </>
        ) : (
          <>
            <span className="text-muted-foreground">Pick a task to trace its line. <span className="text-muted-foreground/70">Or press</span> <kbd className="rounded bg-muted px-1.5 font-sans text-[11px]">]</kbd></span>
            <HeaderButton onClick={() => setTrace(0)} className="h-[26px] text-xs">Trace first task</HeaderButton>
          </>
        )}
      </div>
    </Card>
  )
}

function Stat({ title, badge, value, children }: { title: string; badge: string; value: React.ReactNode; children?: React.ReactNode }) {
  return (
    <div className="px-4 py-3.5">
      <div className="flex items-center justify-between text-xs text-muted-foreground">{title}<Pill>{badge}</Pill></div>
      <div className="mt-1 text-[22px] font-semibold">{value}</div>
      {children}
    </div>
  )
}

function Dot({ c, children }: { c: string; children: React.ReactNode }) {
  return <span className="flex items-center gap-[5px]"><i className="size-[7px] rounded-full" style={{ background: c }} />{children}</span>
}
