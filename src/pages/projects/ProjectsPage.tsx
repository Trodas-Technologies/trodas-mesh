import { useCallback, useMemo, useRef, useState } from 'react'
import { DndContext, DragOverlay, MouseSensor, TouchSensor, closestCenter, closestCorners, pointerWithin, useSensor, useSensors, type CollisionDetection, type DragEndEvent, type DragOverEvent, type DragStartEvent } from '@dnd-kit/core'
import { SortableContext, arrayMove, horizontalListSortingStrategy, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { CalendarDays, FileText, Frame, GripVertical, Link2Off, Move, Plus } from 'lucide-react'
import { PageLayout } from '@/components/shell/PageLayout'
import { HeaderButton } from '@/components/shell/HeaderButton'
import { PEOPLE } from '@/data/people'
import { COLS, HEALTH_COLOR, LINK_DOCS, LINK_FRAMES, dueInfo, useBoard, type ColKey, type Task } from '@/data/tasks'
import { notify } from '@/lib/notify'
import { cn } from '@/lib/utils'
import { Dot, Owner, TagChip, TaskSheet, type SheetMode } from './TaskSheet'

const cardId = (id: number) => `card:${id}`
const colId = (k: ColKey) => `col:${k}`
const parse = (id: string | number) => {
  const [type, v] = String(id).split(':')
  return type === 'card' ? { type: 'card' as const, id: Number(v) } : { type: 'col' as const, key: v as ColKey }
}

function moveCard(tasks: Task[], id: number, col: ColKey, beforeId: number | null) {
  const t = tasks.find((x) => x.id === id)
  if (!t) return tasks
  const rest = tasks.filter((x) => x.id !== id)
  const moved = { ...t, col }
  const i = beforeId == null ? -1 : rest.findIndex((x) => x.id === beforeId)
  if (i < 0) {
    // put it after the last card of that column, so column order stays readable
    let last = -1
    rest.forEach((x, k) => { if (x.col === col) last = k })
    rest.splice(last + 1, 0, moved)
  } else rest.splice(i, 0, moved)
  return rest
}

export default function ProjectsPage() {
  const { tasks, order, setTasks, setOrder } = useBoard()
  const [sheet, setSheet] = useState<{ mode: SheetMode; id: number | null } | null>(null)
  const [active, setActive] = useState<{ type: 'card'; id: number } | { type: 'col'; key: ColKey } | null>(null)
  const [picked, setPicked] = useState<{ type: 'card'; id: number; snap: Task[] } | { type: 'col'; key: ColKey; snap: ColKey[] } | null>(null)
  const [live, setLive] = useState('')
  const [viewOnly, setViewOnly] = useState(false)
  const dragSnap = useRef<Task[] | null>(null)
  const lastPick = useRef(0)

  const byCol = useMemo(() => Object.fromEntries(order.map((k) => [k, tasks.filter((t) => t.col === k)])) as Record<ColKey, Task[]>, [tasks, order])
  const posText = useCallback((list: Task[], id: number) => {
    const t = list.find((x) => x.id === id)!
    const inCol = list.filter((x) => x.col === t.col)
    return `${COLS[t.col].label}, position ${inCol.findIndex((x) => x.id === id) + 1} of ${inCol.length}`
  }, [])

  // ── pointer drag (dnd-kit) ──────────────────────────────────────────────
  // Touch: press and hold to drag, so a swipe still scrolls the board.
  const sensors = useSensors(useSensor(MouseSensor, { activationConstraint: { distance: 6 } }), useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 6 } }))
  const collision: CollisionDetection = useCallback((args) => {
    const a = parse(args.active.id)
    if (a.type === 'col') return closestCenter({ ...args, droppableContainers: args.droppableContainers.filter((c) => String(c.id).startsWith('col:')) })
    const hits = pointerWithin(args)
    const cardHit = hits.find((h) => String(h.id).startsWith('card:'))
    return cardHit ? [cardHit] : hits.length ? hits : closestCorners(args)
  }, [])

  const onDragStart = (e: DragStartEvent) => {
    const a = parse(e.active.id)
    setActive(a.type === 'card' ? { type: 'card', id: a.id } : { type: 'col', key: a.key })
    dragSnap.current = tasks
  }
  const onDragOver = (e: DragOverEvent) => {
    const a = parse(e.active.id)
    if (a.type !== 'card' || !e.over) return
    const o = parse(e.over.id)
    const cur = tasks.find((t) => t.id === a.id)!
    const target = o.type === 'card' ? tasks.find((t) => t.id === o.id)?.col : o.key
    if (!target || target === cur.col) return
    // crossing into another column: place it before the hovered card, or at the end
    setTasks(moveCard(tasks, a.id, target, o.type === 'card' ? o.id : null))
  }
  const onDragEnd = (e: DragEndEvent) => {
    const a = parse(e.active.id)
    setActive(null)
    if (!e.over) { if (dragSnap.current) setTasks(dragSnap.current); return }
    const o = parse(e.over.id)
    if (a.type === 'col') {
      const to = o.type === 'col' ? o.key : tasks.find((t) => t.id === (o as { id: number }).id)?.col
      if (!to || to === a.key) return
      const next = arrayMove(order, order.indexOf(a.key), order.indexOf(to))
      setOrder(next)
      setLive(`${COLS[a.key].label} column moved to position ${next.indexOf(a.key) + 1} of 5.`)
      return
    }
    let next = tasks
    if (o.type === 'card' && o.id !== a.id) {
      const from = tasks.findIndex((t) => t.id === a.id), to = tasks.findIndex((t) => t.id === o.id)
      if (tasks[from].col === tasks[to].col) next = arrayMove(tasks, from, to)
    }
    if (next !== tasks) setTasks(next)
    const t = next.find((x) => x.id === a.id)!
    setLive(`Dropped ${t.title}. ${posText(next, a.id)}.`)
  }

  // ── keyboard moves (Space, arrows, Space / Esc) ─────────────────────────
  const focusLater = (sel: string) => setTimeout(() => (document.querySelector(sel) as HTMLElement | null)?.focus(), 30)
  const cardKey = (e: React.KeyboardEvent, t: Task) => {
    if (viewOnly) return
    const k = e.key
    if (!picked) {
      if (k === ' ') {
        e.preventDefault()
        lastPick.current = Date.now()
        setPicked({ type: 'card', id: t.id, snap: tasks })
        setLive(`Picked up ${t.title}. ${posText(tasks, t.id)}. Use the arrow keys to move it, Space to drop, Escape to cancel.`)
      }
      return
    }
    if (picked.type !== 'card' || picked.id !== t.id) return
    if (![' ', 'Enter', 'Escape', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(k)) return
    e.preventDefault()
    lastPick.current = Date.now()
    if (k === ' ' || k === 'Enter') { setPicked(null); setLive(`Dropped ${t.title}. ${posText(tasks, t.id)}.`); return }
    if (k === 'Escape') { setTasks(picked.snap); setPicked(null); setLive(`Move cancelled. ${t.title} is back in ${posText(picked.snap, t.id)}.`); focusLater(`[data-card="${t.id}"]`); return }
    const list = byCol[t.col], i = list.findIndex((x) => x.id === t.id)
    let next = tasks
    if (k === 'ArrowLeft' || k === 'ArrowRight') {
      const ci = order.indexOf(t.col) + (k === 'ArrowLeft' ? -1 : 1)
      if (ci < 0 || ci >= order.length) return
      const nc = order[ci]
      next = moveCard(tasks, t.id, nc, byCol[nc][i]?.id ?? null)
    } else if (k === 'ArrowUp') { if (i === 0) return; next = moveCard(tasks, t.id, t.col, list[i - 1].id) }
    else { if (i >= list.length - 1) return; next = moveCard(tasks, t.id, t.col, list[i + 2]?.id ?? null) }
    setTasks(next)
    setLive(`${t.title}, ${posText(next, t.id)}.`)
    focusLater(`[data-card="${t.id}"]`)
  }
  const colKey = (e: React.KeyboardEvent, key: ColKey) => {
    if (viewOnly) return
    const k = e.key
    if (!picked) {
      if (k === ' ' || k === 'Enter') { e.preventDefault(); setPicked({ type: 'col', key, snap: order }); setLive(`Picked up the ${COLS[key].label} column, position ${order.indexOf(key) + 1} of 5. Use left and right to move it, Space to drop, Escape to cancel.`) }
      return
    }
    if (picked.type !== 'col' || picked.key !== key) return
    if (![' ', 'Enter', 'Escape', 'ArrowLeft', 'ArrowRight'].includes(k)) return
    e.preventDefault()
    if (k === ' ' || k === 'Enter') { setPicked(null); setLive(`${COLS[key].label} column dropped at position ${order.indexOf(key) + 1} of 5.`); return }
    if (k === 'Escape') { setOrder(picked.snap); setPicked(null); setLive('Move cancelled.'); focusLater(`[data-colh="${key}"]`); return }
    const i = order.indexOf(key), j = i + (k === 'ArrowLeft' ? -1 : 1)
    if (j < 0 || j >= order.length) return
    const next = arrayMove(order, i, j)
    setOrder(next)
    setLive(`${COLS[key].label} column, position ${j + 1} of 5.`)
    focusLater(`[data-colh="${key}"]`)
  }

  let moveText = ''
  if (picked?.type === 'card') {
    const t = tasks.find((x) => x.id === picked.id)!
    const list = byCol[t.col]
    moveText = `Moving “${t.title}” · ${COLS[t.col].label} · ${list.findIndex((x) => x.id === t.id) + 1} of ${list.length}`
  } else if (picked?.type === 'col') moveText = `Moving the ${COLS[picked.key].label} column · ${order.indexOf(picked.key) + 1} of 5`

  // ── sheet ────────────────────────────────────────────────────────────────
  const openCard = (t: Task) => {
    if (picked || Date.now() - lastPick.current < 500) return
    setSheet({ mode: 'view', id: t.id })
  }
  const save = (f: Omit<Task, 'id'> & { id?: number }) => {
    if (sheet?.mode === 'new') {
      const id = tasks.length ? Math.max(...tasks.map((t) => t.id)) + 1 : 0
      setTasks(moveCard([...tasks, { ...f, id } as Task], id, f.col, null))
      setSheet({ mode: 'view', id })
      notify({ title: 'Task created', sub: `${f.title} · ${COLS[f.col].label}`, undo: () => { setTasks(useBoard.getState().tasks.filter((t) => t.id !== id)); setSheet(null) } })
    } else {
      const prev = tasks.find((t) => t.id === f.id)!
      const next = prev.col !== f.col ? moveCard(tasks.map((t) => (t.id === f.id ? ({ ...f } as Task) : t)), f.id!, f.col, null) : tasks.map((t) => (t.id === f.id ? ({ ...f } as Task) : t))
      setTasks(next)
      setSheet({ mode: 'view', id: f.id! })
      notify({ title: 'Task saved', sub: f.title })
    }
  }
  const current = sheet?.id != null ? tasks.find((t) => t.id === sheet.id) ?? null : null
  const activeTask = active?.type === 'card' ? tasks.find((t) => t.id === active.id) : null

  return (
    <PageLayout
      title="Projects"
      bodyClassName="max-md:snap-x max-md:snap-proximity max-md:scroll-px-3"
      sub={<>· Q4 Launch Board · {tasks.length} tasks</>}
      aiScope="projects"
      share={{ title: 'Q4 Launch Board', noun: 'Board', path: '/projects/q4-launch', viewOnly, onViewOnly: setViewOnly }}
      actions={!viewOnly && <HeaderButton collapse variant="primary" onClick={() => setSheet({ mode: 'new', id: null })}><Plus className="size-3.5" /><span>New task</span></HeaderButton>}
    >
      <DndContext sensors={viewOnly ? [] : sensors} collisionDetection={collision} onDragStart={onDragStart} onDragOver={onDragOver} onDragEnd={onDragEnd} onDragCancel={() => { setActive(null); if (dragSnap.current) setTasks(dragSnap.current) }}>
        <main className="p-3 md:p-4">
          <SortableContext items={order.map(colId)} strategy={horizontalListSortingStrategy}>
            <div className="flex w-max items-start gap-3 md:w-auto md:min-w-[1360px]">
              {order.map((key) => (
                <Column key={key} k={key} tasks={byCol[key]} picked={picked?.type === 'col' && picked.key === key} onKey={(e) => colKey(e, key)} viewOnly={viewOnly}>
                  <SortableContext items={byCol[key].map((t) => cardId(t.id))} strategy={verticalListSortingStrategy}>
                    {byCol[key].map((t) => (
                      <Card key={t.id} t={t} picked={picked?.type === 'card' && picked.id === t.id} onOpen={() => openCard(t)} onKey={(e) => cardKey(e, t)} viewOnly={viewOnly} />
                    ))}
                  </SortableContext>
                </Column>
              ))}
            </div>
          </SortableContext>
        </main>
        <DragOverlay dropAnimation={{ duration: 180, easing: 'cubic-bezier(.2,.8,.2,1)' }}>
          {activeTask ? (
            <div className="w-[260px] rotate-2 rounded-xl bg-card px-3 py-2.5 shadow-[0_18px_40px_rgba(0,0,0,.6)] ring-2 ring-violet-400">
              <div className="mb-1.5 flex items-center gap-1.5"><TagChip tag={activeTask.tag} /><span className="text-[11.5px] text-muted-foreground">Drop in {COLS[activeTask.col].label}</span></div>
              <div className="text-sm font-semibold">{activeTask.title}</div>
            </div>
          ) : active?.type === 'col' ? (
            <div className="w-[220px] rotate-2 rounded-xl bg-card px-3 py-2.5 shadow-[0_18px_40px_rgba(0,0,0,.6)] ring-2 ring-violet-400">
              <div className="mb-1.5"><span className="inline-flex h-5 items-center rounded-md border border-foreground/12 bg-muted px-1.5 text-[11.5px]">{COLS[active.key].name.split('.')[0]}</span></div>
              <div className="text-sm font-semibold">{COLS[active.key].label} column</div>
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>

      <span id="kb-hint" className="sr-only">Press Space to pick up the card, arrow keys to move it, Space to drop and Escape to cancel. Press Enter to open it.</span>
      <div aria-live="assertive" className="sr-only">{live}</div>
      {picked && (
        <div role="status" className="fixed bottom-16 left-1/2 z-30 flex -translate-x-1/2 items-center gap-2.5 rounded-xl bg-popover px-3 py-2 text-[13px] whitespace-nowrap shadow-[0_12px_32px_rgba(0,0,0,.45)] ring-1 ring-foreground/10">
          <Move className="size-4 text-violet-400" />
          <span>{moveText}</span>
          <span className="flex items-center gap-1 text-muted-foreground/70"><Kb>←</Kb><Kb>→</Kb>{picked.type === 'card' && <><Kb>↑</Kb><Kb>↓</Kb></>} move · <Kb>Space</Kb> drop · <Kb>Esc</Kb> cancel</span>
        </div>
      )}
      <TaskSheet
        open={!!sheet}
        mode={sheet?.mode ?? 'view'}
        task={current}
        readOnly={viewOnly}
        onClose={() => setSheet(null)}
        onEdit={() => sheet && setSheet({ mode: sheet.mode === 'view' ? 'edit' : 'view', id: sheet.id })}
        onSave={save}
      />
    </PageLayout>
  )
}

const Kb = ({ children }: { children: React.ReactNode }) => <kbd className="rounded bg-muted px-1.5 font-sans text-[11px] text-foreground/80">{children}</kbd>

function Column({ k, tasks, picked, onKey, viewOnly, children }: { k: ColKey; tasks: Task[]; picked: boolean; onKey: (e: React.KeyboardEvent) => void; viewOnly: boolean; children: React.ReactNode }) {
  const { setNodeRef, setActivatorNodeRef, attributes, listeners, transform, transition, isDragging, isOver, active } = useSortable({ id: colId(k), disabled: viewOnly })
  const meta = COLS[k]
  const cardOver = isOver && active && String(active.id).startsWith('card:')
  return (
    <section
      ref={setNodeRef}
      aria-label={meta.label}
      data-col={k}
      style={{ transform: CSS.Translate.toString(transform), transition, background: meta.bg, boxShadow: cardOver ? '0 0 0 2px rgba(167,139,250,.7)' : picked ? '0 0 0 2px #a78bfa' : `0 0 0 1px ${meta.line}` }}
      className={cn('flex w-[min(300px,calc(100vw-48px))] shrink-0 snap-start flex-col gap-2.5 rounded-[14px] p-2.5 transition-[box-shadow,opacity] md:w-auto md:min-w-[260px] md:flex-1', isDragging && 'opacity-45')}
    >
      <div className="flex items-center gap-2 px-0.5 pt-0.5">
        <h2 className="text-[13px] font-semibold">{meta.name}</h2>
        <span className="flex h-5 min-w-5 items-center justify-center rounded-md bg-foreground/8 px-1.5 text-[11px] font-semibold">{tasks.length}</span>
        <span className="flex-1" />
        {!viewOnly && (
          <button
            ref={setActivatorNodeRef}
            data-colh={k}
            aria-label={`Move ${meta.label} column`}
            {...attributes}
            {...listeners}
            aria-pressed={picked}
            onKeyDown={onKey}
            className={cn('flex size-6 cursor-grab items-center justify-center rounded-md text-muted-foreground/70 hover:bg-foreground/8 hover:text-foreground active:cursor-grabbing', picked && 'text-violet-200 ring-2 ring-violet-400')}
          >
            <GripVertical className="size-3.5" />
          </button>
        )}
      </div>
      {children}
      {tasks.length === 0 && <div className="flex h-16 items-center justify-center rounded-[10px] border border-dashed border-foreground/14 text-xs text-muted-foreground/70">Drop a card here</div>}
    </section>
  )
}

function Card({ t, picked, onOpen, onKey, viewOnly }: { t: Task; picked: boolean; onOpen: () => void; onKey: (e: React.KeyboardEvent) => void; viewOnly: boolean }) {
  const { setNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({ id: cardId(t.id), disabled: viewOnly })
  const done = t.col === 'done'
  const di = dueInfo(t.date)
  const ring = done ? '#22c55e' : HEALTH_COLOR[t.health]
  const C = 2 * Math.PI * 7.5
  const linkName = t.link ? (LINK_DOCS[t.link]?.title ?? t.link) : 'No link'
  const LinkIcon = !t.link ? Link2Off : LINK_FRAMES[t.link] ? Frame : FileText
  return (
    <button
      ref={setNodeRef}
      data-card={t.id}
      {...attributes}
      {...listeners}
      aria-roledescription="Draggable card"
      aria-describedby="kb-hint"
      onKeyDown={(e) => { if (e.key === 'Enter' && !picked) { onOpen(); return } onKey(e) }}
      onKeyUp={(e) => e.key === ' ' && e.preventDefault()}
      onClick={onOpen}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(
        'flex w-full cursor-grab flex-col gap-2.5 rounded-xl bg-card p-3 text-left ring-1 ring-foreground/10 transition-[box-shadow,opacity] outline-none hover:ring-foreground/20 focus-visible:ring-2 focus-visible:ring-muted-foreground active:cursor-grabbing',
        done && 'opacity-70',
        isDragging && 'opacity-35',
        picked && '-rotate-1 scale-[1.02] shadow-[0_12px_28px_rgba(0,0,0,.5)] ring-2 ring-violet-400',
      )}
    >
      <span className="flex w-full items-center gap-2 text-[11.5px]">
        <TagChip tag={t.tag} />
        <span className="flex min-w-0 flex-1 items-center gap-1 overflow-hidden text-muted-foreground"><LinkIcon className="size-3 shrink-0" /><span className="truncate">{linkName}</span></span>
        <span className="flex items-center gap-[5px] font-medium whitespace-nowrap"><Dot c={HEALTH_COLOR[t.health]} />{t.health}</span>
      </span>
      <span className={cn('text-sm leading-snug font-semibold', done && 'text-muted-foreground line-through decoration-muted-foreground/70')}>{t.title}</span>
      <span className="flex w-full items-center gap-2 text-xs">
        <Owner id={t.owner} />
        <span className="min-w-0 flex-1 truncate text-foreground/80">{PEOPLE[t.owner].name}</span>
        <span className="flex h-[22px] items-center gap-1 rounded-md px-1.5 font-medium ring-1 ring-foreground/12"><CalendarDays className="size-3" />{di.short}</span>
        <span className="flex items-center gap-1 font-semibold">
          <svg viewBox="0 0 18 18" className="size-[15px] -rotate-90" aria-hidden>
            <circle cx="9" cy="9" r="7.5" fill="none" stroke="var(--muted)" strokeWidth="2.5" />
            <circle cx="9" cy="9" r="7.5" fill="none" stroke={ring} strokeWidth="2.5" strokeDasharray={`${((C * t.pct) / 100).toFixed(1)} ${C.toFixed(1)}`} strokeLinecap="round" />
          </svg>
          {t.pct}%
        </span>
      </span>
    </button>
  )
}
