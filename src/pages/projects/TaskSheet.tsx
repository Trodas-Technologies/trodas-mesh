import { useMemo, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { CalendarDays, FileText, Flag, Frame, Link2, Link2Off, Minus, Pencil, Plus, Tag as TagIcon, User, Activity } from 'lucide-react'
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from '@/components/ui/sheet'
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue, SelectSeparator } from '@/components/ui/select'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { Calendar } from '@/components/ui/calendar'
import { Button } from '@/components/ui/button'
import { PEOPLE, PEOPLE_LIST, type PersonId } from '@/data/people'
import { COLS, COL_ORDER, HEALTH_COLOR, LINK_DOCS, LINK_FRAMES, PRIORITY_COLOR, TAGS, TODAY, dueInfo, isoDate, type ColKey, type Health, type Priority, type Tag, type Task } from '@/data/tasks'
import { cn } from '@/lib/utils'

export type SheetMode = 'view' | 'edit' | 'new'
export const BLANK: Omit<Task, 'id'> = { title: '', tag: 'Research', link: '', health: 'Not started', col: 'backlog', owner: 'kofi', date: '', pct: 0, priority: 'Medium', desc: '' }

export function TagChip({ tag, className }: { tag: Tag; className?: string }) {
  const [bg, line, fg] = TAGS[tag]
  return <span className={cn('inline-flex h-5 items-center rounded-md border px-1.5 text-[11.5px] font-medium', className)} style={{ background: bg, borderColor: line, color: fg }}>{tag}</span>
}
export const Dot = ({ c, className }: { c: string; className?: string }) => <i className={cn('block size-1.5 shrink-0 rounded-full', className)} style={{ background: c }} />
export function Owner({ id, size = 22 }: { id: PersonId; size?: number }) {
  const p = PEOPLE[id]
  return <span className="flex shrink-0 items-center justify-center rounded-full font-semibold text-white" style={{ width: size, height: size, background: p.color, fontSize: size < 22 ? 8.5 : 9 }}>{p.initials}</span>
}
export function linkTarget(link: string) {
  if (LINK_DOCS[link]) return { title: LINK_DOCS[link].title, where: 'Documents', to: '/documents' as const, search: { doc: LINK_DOCS[link].key }, doc: true }
  if (LINK_FRAMES[link]) return { title: link, where: 'Canvas', to: '/canvas' as const, search: { frame: LINK_FRAMES[link] }, doc: false }
  return null
}

type Props = {
  open: boolean
  mode: SheetMode
  task: Task | null
  readOnly: boolean
  onClose: () => void
  onEdit: () => void
  onSave: (t: Omit<Task, 'id'> & { id?: number }) => void
}

export function TaskSheet({ open, mode, task, readOnly, onClose, onEdit, onSave }: Props) {
  return (
    <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
      <SheetContent side="right" showCloseButton className="gap-0 rounded-[14px] p-0 ring-1 ring-foreground/12 data-[side=right]:inset-y-2.5 data-[side=right]:right-2.5 data-[side=right]:h-auto data-[side=right]:w-[460px] data-[side=right]:max-w-[calc(100vw-20px)] data-[side=right]:border-0 data-[side=right]:sm:max-w-[460px]">
        {mode === 'view' && task ? <View task={task} readOnly={readOnly} onClose={onClose} onEdit={onEdit} /> : open && <Form key={(task?.id ?? 'new') + mode} mode={mode} task={task} onCancel={mode === 'new' ? onClose : onEdit} onSave={onSave} />}
      </SheetContent>
    </Sheet>
  )
}

function Row({ icon: Icon, label, children }: { icon: typeof Flag; label: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[110px_1fr] items-center gap-3 text-[13px]">
      <span className="flex items-center gap-2 text-muted-foreground"><Icon className="size-3.5" />{label}</span>
      <span className="min-w-0">{children}</span>
    </div>
  )
}

function View({ task, readOnly, onClose, onEdit }: { task: Task; readOnly: boolean; onClose: () => void; onEdit: () => void }) {
  const di = dueInfo(task.date)
  const link = linkTarget(task.link)
  const person = PEOPLE[task.owner]
  const ring = task.col === 'done' ? '#22c55e' : HEALTH_COLOR[task.health]
  return (
    <>
      <SheetHeader className="gap-0 border-b border-foreground/8 px-[18px] pt-[18px] pb-3.5">
        <SheetTitle className="mr-7 mb-1 text-base">{task.title}</SheetTitle>
        <SheetDescription className="mb-2.5">{COLS[task.col].label} · Q4 Launch Board</SheetDescription>
        <div className="flex flex-wrap gap-1.5">
          <Chip><Dot c={COLS[task.col].dot} />{COLS[task.col].label}</Chip>
          <Chip><Flag className="size-3" style={{ color: PRIORITY_COLOR[task.priority] }} />{task.priority}</Chip>
          <Chip><Dot c={HEALTH_COLOR[task.health]} />{task.health}</Chip>
        </div>
      </SheetHeader>
      <div className="flex min-h-0 flex-1 flex-col gap-[18px] overflow-y-auto px-[18px] py-4">
        <div>
          <div className="mb-1.5 text-xs font-medium text-muted-foreground">Description</div>
          <p className={cn('text-sm leading-relaxed', !task.desc && 'text-muted-foreground/70')}>{task.desc || 'No description yet.'}</p>
        </div>
        <div className="flex flex-col gap-3 border-t border-foreground/8 pt-3.5">
          <div className="text-xs font-medium text-muted-foreground">Details</div>
          <Row icon={TagIcon} label="Tag"><TagChip tag={task.tag} /></Row>
          <Row icon={User} label="Owner"><span className="flex items-center gap-2"><Owner id={task.owner} /><b className="font-semibold">{person.name}</b><span className="truncate text-muted-foreground">{person.role}</span></span></Row>
          <Row icon={CalendarDays} label="Due"><b className="font-semibold">{di.long}</b>{di.rel && <span className="text-muted-foreground"> · {di.rel}</span>}</Row>
          <Row icon={Activity} label="Completion">
            <span className="flex items-center gap-2.5"><span className="h-1.5 flex-1 rounded-[3px] bg-muted"><span className="block h-full rounded-[3px]" style={{ width: task.pct + '%', background: ring }} /></span><b className="font-semibold">{task.pct}%</b></span>
          </Row>
          <Row icon={Link2} label="Linked">
            {link ? (
              <Link to={link.to} search={link.search} className="flex items-center gap-1.5 hover:text-foreground">
                {link.doc ? <FileText className="size-3.5 shrink-0" /> : <Frame className="size-3.5 shrink-0" />}
                <b className="truncate font-semibold underline decoration-muted-foreground/60 underline-offset-[3px]">{link.title}</b>
                <span className="text-muted-foreground">{link.where}</span>
              </Link>
            ) : (
              <span className="text-muted-foreground">No link</span>
            )}
          </Row>
        </div>
      </div>
      <SheetFooter className="flex-row justify-end gap-2 border-t border-foreground/8 px-[18px] py-3">
        <Button variant="outline" onClick={onClose}>Close</Button>
        {!readOnly && <Button onClick={onEdit}><Pencil />Edit</Button>}
      </SheetFooter>
    </>
  )
}

const Chip = ({ children }: { children: React.ReactNode }) => (
  <span className="inline-flex h-5 items-center gap-1.5 rounded-md border border-foreground/12 bg-muted px-1.5 text-[11.5px] font-medium">{children}</span>
)

function Form({ mode, task, onCancel, onSave }: { mode: SheetMode; task: Task | null; onCancel: () => void; onSave: Props['onSave'] }) {
  const isNew = mode === 'new'
  const orig = useMemo(() => (isNew ? { ...BLANK } : { ...(task as Task) }), [isNew, task])
  const [f, setF] = useState<Omit<Task, 'id'> & { id?: number }>(orig)
  const [calOpen, setCalOpen] = useState(false)
  const set = <K extends keyof Task>(k: K, v: Task[K]) => setF((x) => ({ ...x, [k]: v }))
  const strip = (x: Partial<Task>) => JSON.stringify([x.title, x.desc, x.col, x.tag, x.priority, x.health, x.owner, x.date, x.pct, x.link])
  const changed = isNew ? !!f.title.trim() : strip(f) !== strip(orig) && !!f.title.trim()
  const note = isNew ? (changed ? '' : 'Add a title to create the task.') : !f.title.trim() ? 'A task needs a title.' : changed ? 'Unsaved changes' : 'No changes yet'
  const di = dueInfo(f.date)
  const selected = f.date && f.date !== 'waiting' ? new Date(f.date + 'T00:00:00') : undefined
  const linkLabel = f.link ? (LINK_DOCS[f.link]?.title ?? f.link) : 'No link'

  return (
    <form className="flex min-h-0 flex-1 flex-col" onSubmit={(e) => { e.preventDefault(); if (changed) onSave(f) }}>
      <SheetHeader className="gap-0 border-b border-foreground/8 px-[18px] pt-[18px] pb-3.5">
        <SheetTitle className="text-base">{isNew ? 'New task' : 'Edit task'}</SheetTitle>
        <SheetDescription>{isNew ? 'Add a task to the Smart Invoices launch.' : 'Change the task and save it to the board.'}</SheetDescription>
      </SheetHeader>
      <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-[18px] py-4 text-[13px]">
        <label className="flex flex-col gap-1.5">
          <span className="flex justify-between font-medium">Title<span className="text-xs font-normal text-muted-foreground">{f.title.length}/80</span></span>
          <input autoFocus maxLength={80} value={f.title} onChange={(e) => set('title', e.target.value)} placeholder="Draft the beta welcome email for merchants" className="h-9 rounded-lg bg-background px-3 ring-1 ring-foreground/12 outline-none focus:ring-2 focus:ring-ring" />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className="font-medium">Description</span>
          <span className="flex flex-col rounded-lg bg-background ring-1 ring-foreground/12 focus-within:ring-2 focus-within:ring-ring">
            <textarea maxLength={280} rows={4} value={f.desc} onChange={(e) => set('desc', e.target.value)} placeholder="What done looks like, and anything blocking it." className="resize-none bg-transparent px-3 pt-2 outline-none" />
            <span className="px-3 pb-2 text-right text-xs text-muted-foreground">{f.desc.length}/280 characters</span>
          </span>
        </label>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Status">
            <Select value={f.col} onValueChange={(v) => set('col', v as ColKey)}>
              <SelectTrigger className="w-full" aria-label={`Status: ${COLS[f.col].label}`}><SelectValue><Dot c={COLS[f.col].dot} className="size-2" />{COLS[f.col].label}</SelectValue></SelectTrigger>
              <SelectContent>{COL_ORDER.map((k) => <SelectItem key={k} value={k}><Dot c={COLS[k].dot} className="size-2" />{COLS[k].label}</SelectItem>)}</SelectContent>
            </Select>
          </Field>
          <Field label="Tag">
            <Select value={f.tag} onValueChange={(v) => set('tag', v as Tag)}>
              <SelectTrigger className="w-full" aria-label={`Tag: ${f.tag}`}><SelectValue><TagChip tag={f.tag} /></SelectValue></SelectTrigger>
              <SelectContent>{(Object.keys(TAGS) as Tag[]).map((k) => <SelectItem key={k} value={k}><TagChip tag={k} /></SelectItem>)}</SelectContent>
            </Select>
          </Field>
          <Field label="Priority">
            <Select value={f.priority} onValueChange={(v) => set('priority', v as Priority)}>
              <SelectTrigger className="w-full" aria-label={`Priority: ${f.priority}`}><SelectValue><Flag className="size-3.5" style={{ color: PRIORITY_COLOR[f.priority] }} />{f.priority}</SelectValue></SelectTrigger>
              <SelectContent>{(['Urgent', 'High', 'Medium', 'Low'] as Priority[]).map((k) => <SelectItem key={k} value={k}><Flag className="size-3.5" style={{ color: PRIORITY_COLOR[k] }} />{k}</SelectItem>)}</SelectContent>
            </Select>
          </Field>
          <Field label="Health">
            <Select value={f.health} onValueChange={(v) => set('health', v as Health)}>
              <SelectTrigger className="w-full" aria-label={`Health: ${f.health}`}><SelectValue><Dot c={HEALTH_COLOR[f.health]} className="size-2" />{f.health}</SelectValue></SelectTrigger>
              <SelectContent>{(Object.keys(HEALTH_COLOR) as Health[]).map((k) => <SelectItem key={k} value={k}><Dot c={HEALTH_COLOR[k]} className="size-2" />{k}</SelectItem>)}</SelectContent>
            </Select>
          </Field>
          <Field label="Owner" wide>
            <Select value={f.owner} onValueChange={(v) => set('owner', v as PersonId)}>
              <SelectTrigger className="w-full" aria-label={`Owner: ${PEOPLE[f.owner].name}`}><SelectValue><Owner id={f.owner} size={20} />{PEOPLE[f.owner].name}<span className="text-muted-foreground">· {PEOPLE[f.owner].role}</span></SelectValue></SelectTrigger>
              <SelectContent>{PEOPLE_LIST.map((p) => <SelectItem key={p.id} value={p.id}><Owner id={p.id} size={20} /><span>{p.name}<span className="block text-xs text-muted-foreground">{p.role}</span></span></SelectItem>)}</SelectContent>
            </Select>
          </Field>
          <Field label="Due date">
            <Popover open={calOpen} onOpenChange={setCalOpen}>
              <PopoverTrigger render={<button type="button" className="flex h-8 w-full items-center gap-2 rounded-lg bg-transparent px-2.5 text-left ring-1 ring-input hover:bg-muted/50 dark:bg-input/30" />}>
                <CalendarDays className="size-3.5 text-muted-foreground" />
                <span className={cn('truncate', !f.date && 'text-muted-foreground')}>{f.date === 'waiting' ? 'Waiting on finance' : f.date ? di.long : 'Pick a date'}</span>
              </PopoverTrigger>
              <PopoverContent align="start" className="w-auto p-2" aria-label="Choose a due date">
                <Calendar mode="single" selected={selected} defaultMonth={selected ?? new Date(2026, 11, 1)} today={new Date(2026, 11, 15)} onSelect={(d) => { if (d) { set('date', isoDate(d)); setCalOpen(false) } }} />
                <div className="flex justify-between border-t border-foreground/8 px-1 pt-2">
                  <Button type="button" size="sm" variant="ghost" onClick={() => { set('date', isoDate(new Date(TODAY.getUTCFullYear(), TODAY.getUTCMonth(), TODAY.getUTCDate()))); setCalOpen(false) }}>Today</Button>
                  <Button type="button" size="sm" variant="ghost" onClick={() => { set('date', ''); setCalOpen(false) }}>Clear</Button>
                </div>
              </PopoverContent>
            </Popover>
          </Field>
          <Field label="Completion">
            <span className="flex h-8 items-center gap-1 rounded-lg px-1 ring-1 ring-input dark:bg-input/30">
              <input aria-label="Completion percent" type="number" min={0} max={100} value={f.pct} onChange={(e) => set('pct', Math.max(0, Math.min(100, +e.target.value || 0)))} className="w-10 bg-transparent pl-1.5 outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none" />
              <span className="flex-1 text-muted-foreground">%</span>
              <button type="button" aria-label="Decrease completion" onClick={() => set('pct', Math.max(0, f.pct - 5))} className="flex size-6 items-center justify-center rounded-md hover:bg-muted"><Minus className="size-3" /></button>
              <button type="button" aria-label="Increase completion" onClick={() => set('pct', Math.min(100, f.pct + 5))} className="flex size-6 items-center justify-center rounded-md hover:bg-muted"><Plus className="size-3" /></button>
            </span>
          </Field>
          <Field label="Linked to" wide>
            <Select value={f.link || 'none'} onValueChange={(v) => set('link', v === 'none' ? '' : (v as string))}>
              <SelectTrigger className="w-full" aria-label={`Linked to: ${linkLabel}`}>
                <SelectValue>{!f.link ? <Link2Off className="size-3.5" /> : LINK_DOCS[f.link] ? <FileText className="size-3.5" /> : <Frame className="size-3.5" />}{linkLabel}</SelectValue>
              </SelectTrigger>
              <SelectContent side="top">
                <SelectItem value="none"><Link2Off className="size-3.5" />No link</SelectItem>
                <SelectSeparator />
                <SelectGroup><SelectLabel>Launch Map</SelectLabel>{Object.keys(LINK_FRAMES).map((k) => <SelectItem key={k} value={k}><Frame className="size-3.5" />{k}</SelectItem>)}</SelectGroup>
                <SelectSeparator />
                <SelectGroup><SelectLabel>Documents</SelectLabel>{Object.entries(LINK_DOCS).map(([k, d]) => <SelectItem key={k} value={k}><FileText className="size-3.5" />{d.title}</SelectItem>)}</SelectGroup>
              </SelectContent>
            </Select>
          </Field>
        </div>
      </div>
      <SheetFooter className="flex-row items-center gap-2 border-t border-foreground/8 px-[18px] py-3">
        <span className="flex-1 text-xs text-muted-foreground">{note}</span>
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={!changed}>{isNew ? 'Create task' : 'Save changes'}</Button>
      </SheetFooter>
    </form>
  )
}

function Field({ label, wide, children }: { label: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <div className={cn('flex flex-col gap-1.5', wide && 'col-span-2')}>
      <span className="font-medium">{label}</span>
      {children}
    </div>
  )
}
