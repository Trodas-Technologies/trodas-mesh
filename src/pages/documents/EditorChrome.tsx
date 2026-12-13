import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import type { Editor } from '@tiptap/core'
import { useEditorState } from '@tiptap/react'
import { NodeSelection } from '@tiptap/pm/state'
import type { Node as PMNode } from '@tiptap/pm/model'
import { AlignCenter, AlignJustify, AlignLeft, AlignRight, ArrowDown, ArrowUp, Bold, Check, ChevronDown, ChevronRight, Code, Copy, GripVertical, Heading1, Heading2, Heading3, Highlighter, Italic, Link2, Plus, Repeat2, Strikethrough, Trash2, Type, Underline, X } from 'lucide-react'
import { HIGHLIGHTS } from '@/data/docs'
import { notify } from '@/lib/notify'
import { cn } from '@/lib/utils'
import { Keys } from '@/components/shell/Kbd'
import { SLASH_ITEMS, domAt, headingsOf, scrollToPos, useSuggest, type HeadingInfo, type SlashItem } from './extensions'
import type { Person } from '@/data/people'

/* ── shared bits ─────────────────────────────────────────────────────────── */
const PANEL = 'rounded-lg bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10'
const keep = (e: React.MouseEvent) => {
  const t = e.target as HTMLElement
  if (!t.closest('input,textarea')) e.preventDefault()
}
function MenuItem({ icon: Icon, label, kb, on, disabled, danger, onClick, children }: { icon?: typeof Bold; label: string; kb?: string[]; on?: boolean; disabled?: boolean; danger?: boolean; onClick?: () => void; children?: ReactNode }) {
  return (
    <button
      type="button"
      role="menuitem"
      disabled={disabled}
      onMouseDown={keep}
      onClick={onClick}
      className={cn('flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-[13px] outline-none hover:bg-accent focus-visible:bg-accent disabled:pointer-events-none disabled:opacity-45', danger && 'text-destructive hover:bg-destructive/10')}
    >
      {Icon && <Icon className="size-4 shrink-0" />}
      <span className="flex-1">{label}</span>
      {children}
      {kb && <Keys keys={kb} className="text-muted-foreground" />}
      {on !== undefined && <Check className={cn('size-3.5', !on && 'invisible')} />}
    </button>
  )
}
function useOutside(ref: React.RefObject<HTMLElement | null>, onOut: () => void, active: boolean) {
  useEffect(() => {
    if (!active) return
    const down = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) onOut() }
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') onOut() }
    document.addEventListener('mousedown', down, true)
    document.addEventListener('keydown', key)
    return () => { document.removeEventListener('mousedown', down, true); document.removeEventListener('keydown', key) }
  }, [ref, onOut, active])
}

/* ── block helpers ───────────────────────────────────────────────────────── */
export type Block = { pos: number; node: PMNode; listType?: string }
export function blockAt(editor: Editor, pos: number): Block | null {
  const doc = editor.state.doc
  if (pos < 0 || pos > doc.content.size) return null
  const $p = doc.resolve(pos)
  for (let d = $p.depth; d > 0; d--) {
    const n = $p.node(d)
    if (n.type.name === 'listItem' || n.type.name === 'taskItem') return { pos: $p.before(d), node: n, listType: $p.node(d - 1).type.name }
  }
  if ($p.depth === 0) {
    const n = $p.nodeAfter
    return n ? { pos, node: n } : null
  }
  return { pos: $p.before(1), node: $p.node(1) }
}
export function selectionBlock(editor: Editor) {
  const sel = editor.state.selection
  return blockAt(editor, sel instanceof NodeSelection ? sel.from : sel.from)
}
function innerPos(b: Block) {
  let n = b.node, p = b.pos + 1
  while (!n.isTextblock && n.firstChild && !n.firstChild.isAtom) { n = n.firstChild; p += 1 }
  return n.isTextblock ? p : -1
}
export function blockKind(b: Block) {
  const t = b.node.type.name
  if (t === 'listItem') return b.listType === 'orderedList' ? 'ol' : 'ul'
  if (t === 'taskItem') return 'todo'
  if (t === 'heading') return 'h' + b.node.attrs.level
  return ({ paragraph: 'p', blockquote: 'quote', codeBlock: 'code', horizontalRule: 'hr', table: 'table', toc: 'toc' } as Record<string, string>)[t] ?? 'p'
}
const KIND_NAME: Record<string, string> = Object.fromEntries(SLASH_ITEMS.map((s) => [s.id, s.name]))
const TURNABLE = ['p', 'h1', 'h2', 'h3', 'ul', 'ol', 'todo', 'quote', 'code']

export function blockOps(editor: Editor) {
  const focusIn = (pos: number) => {
    const node = editor.state.doc.nodeAt(pos)
    if (!node) return
    const b: Block = { pos, node }
    const ip = innerPos(b)
    if (ip >= 0) editor.chain().focus().setTextSelection(ip).run()
    else editor.chain().focus().setNodeSelection(b.pos).run()
  }
  return {
    dup(b: Block) {
      const at = b.pos + b.node.nodeSize
      editor.view.dispatch(editor.state.tr.insert(at, b.node.copy(b.node.content)))
      focusIn(at)
      return true
    },
    move(b: Block, dir: -1 | 1) {
      const $p = editor.state.doc.resolve(b.pos)
      const parent = $p.parent, i = $p.index()
      if (dir === -1 && i === 0) return false
      if (dir === 1 && i >= parent.childCount - 1) return false
      const tr = editor.state.tr
      if (dir === -1) {
        const prev = parent.child(i - 1)
        const to = b.pos - prev.nodeSize
        tr.delete(b.pos, b.pos + b.node.nodeSize).insert(to, b.node)
        editor.view.dispatch(tr)
        focusIn(to)
      } else {
        const next = parent.child(i + 1)
        tr.delete(b.pos, b.pos + b.node.nodeSize)
        const to = b.pos + next.nodeSize
        tr.insert(to, b.node)
        editor.view.dispatch(tr)
        focusIn(to)
      }
      return true
    },
    del(b: Block) {
      editor.chain().focus().deleteRange({ from: b.pos, to: b.pos + b.node.nodeSize }).run()
      notify({ title: 'Block deleted', sub: 'Undo puts it back.', undo: () => editor.chain().focus().undo().run() })
      return true
    },
    turn(b: Block, kind: string) {
      if (blockKind(b) === kind) return
      const ip = innerPos(b)
      if (ip < 0) return
      const item = SLASH_ITEMS.find((s) => s.id === kind)!
      item.run(editor, { from: ip, to: ip })
    },
    canUp: (b: Block) => editor.state.doc.resolve(b.pos).index() > 0,
    canDown: (b: Block) => { const $p = editor.state.doc.resolve(b.pos); return $p.index() < $p.parent.childCount - 1 },
  }
}

/* ── bubble toolbar ──────────────────────────────────────────────────────── */
type TbPop = 'turn' | 'align' | 'hl' | 'link' | null
export function BubbleToolbar({ editor, linkSignal }: { editor: Editor; linkSignal: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const [pop, setPop] = useState<TbPop>(null)
  const [href, setHref] = useState('https://')
  const [, bump] = useState(0)
  const st = useEditorState({
    editor,
    selector: ({ editor: e }) => {
      const { from, to, empty } = e.state.selection
      const inCode = e.isActive('codeBlock')
      return {
        show: e.isEditable && !empty && !(e.state.selection instanceof NodeSelection) && !inCode && to - from > 0,
        from, to, focused: e.isFocused,
        b: e.isActive('bold'), i: e.isActive('italic'), u: e.isActive('underline'), s: e.isActive('strike'), c: e.isActive('code'), k: e.isActive('link'),
        type: e.isActive('heading', { level: 1 }) ? 'h1' : e.isActive('heading', { level: 2 }) ? 'h2' : e.isActive('heading', { level: 3 }) ? 'h3' : 'p',
        align: (['center', 'right', 'justify'] as const).find((a) => e.isActive({ textAlign: a })) ?? 'left',
        hl: (e.getAttributes('highlight').color as string | undefined) ?? '',
        linkHref: (e.getAttributes('link').href as string | undefined) ?? '',
      }
    },
  })
  const [hidden, setHidden] = useState(false)
  useEffect(() => { setHidden(false) }, [st.from, st.to])
  useEffect(() => { if (!st.show) setPop(null) }, [st.show])
  // Ctrl K opens the link field
  useEffect(() => { if (linkSignal && st.show) { setHref(st.linkHref || 'https://'); setPop('link') } }, [linkSignal]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    const f = () => bump((x) => x + 1)
    window.addEventListener('scroll', f, true)
    window.addEventListener('resize', f)
    return () => { window.removeEventListener('scroll', f, true); window.removeEventListener('resize', f) }
  }, [])
  useEffect(() => {
    const down = (e: MouseEvent) => {
      const t = e.target as HTMLElement
      if (ref.current?.contains(t)) return
      try { if (editor.view.dom.contains(t)) return } catch { return }
      setPop(null)
      setHidden(true)
    }
    document.addEventListener('mousedown', down, true)
    return () => document.removeEventListener('mousedown', down, true)
  }, [editor])

  if (!st || !st.show || hidden || (!st.focused && !pop)) return null
  let a, z
  try { a = editor.view.coordsAtPos(st.from); z = editor.view.coordsAtPos(st.to, -1) } catch { return null }
  const x = a.top === z.top ? (a.left + z.right) / 2 : a.left + 140
  const y = Math.min(a.top, z.top) - 46
  const run = (f: (c: ReturnType<Editor['chain']>) => ReturnType<Editor['chain']>) => f(editor.chain().focus()).run()
  const tg = (p: TbPop) => { if (p === 'link') setHref(st.linkHref || 'https://'); setPop(pop === p ? null : p) }
  const applyLink = () => {
    const v = href.trim()
    if (!v || v === 'https://') run((c) => c.extendMarkRange('link').unsetLink())
    else run((c) => c.extendMarkRange('link').setLink({ href: v }))
    setPop(null)
  }
  const AL = { left: ['Align left', ['Ctrl', '⇧', 'L'], AlignLeft], center: ['Align center', ['Ctrl', '⇧', 'E'], AlignCenter], right: ['Align right', ['Ctrl', '⇧', 'R'], AlignRight], justify: ['Justify', ['Ctrl', '⇧', 'J'], AlignJustify] } as const
  const TT = [['p', 'Text', ['Ctrl', 'Alt', '0'], Type], ['h1', 'Heading 1', ['Ctrl', 'Alt', '1'], Heading1], ['h2', 'Heading 2', ['Ctrl', 'Alt', '2'], Heading2], ['h3', 'Heading 3', ['Ctrl', 'Alt', '3'], Heading3]] as const
  const AlignIcon = AL[st.align as keyof typeof AL][2]
  const curHl = HIGHLIGHTS.find((h) => h.bg === st.hl)
  const Btn = ({ on, label, kb, onClick, children }: { on?: boolean; label: string; kb?: string; onClick: () => void; children: ReactNode }) => (
    <button type="button" aria-label={label} aria-pressed={on} title={kb ? `${label} · ${kb}` : label} onMouseDown={keep} onClick={onClick} className={cn('flex h-7 min-w-7 items-center justify-center gap-1 rounded-md px-1.5 text-foreground/80 hover:bg-accent hover:text-foreground', on && 'bg-accent text-foreground')}>
      {children}
    </button>
  )
  const Sep = () => <span className="mx-0.5 h-4 w-px bg-foreground/12" />

  return createPortal(
    <div ref={ref} role="toolbar" aria-label="Format text" onMouseDown={keep} style={{ left: Math.max(12, x), top: Math.max(56, y) }} className={cn('fixed z-40 flex -translate-x-1/2 items-center gap-0.5', PANEL)}>
      <div className="relative">
        <Btn label="Turn into" onClick={() => tg('turn')} on={pop === 'turn'}><span className="px-0.5 text-[13px]">{TT.find((t) => t[0] === st.type)![1]}</span><ChevronDown className="size-3.5 opacity-60" /></Btn>
        {pop === 'turn' && (
          <div role="menu" className={cn('absolute top-9 left-0 w-60', PANEL)}>
            <div className="px-2 py-1 text-xs font-medium text-muted-foreground">Turn Into</div>
            {TT.map(([k, name, kb, Icon]) => (
              <MenuItem key={k} icon={Icon} label={name} kb={[...kb]} on={st.type === k} onClick={() => { run((c) => (k === 'p' ? c.setParagraph() : c.setHeading({ level: Number(k[1]) as 1 | 2 | 3 }))); setPop(null) }} />
            ))}
          </div>
        )}
      </div>
      <Sep />
      <Btn label="Bold" kb="Ctrl B" on={st.b} onClick={() => run((c) => c.toggleBold())}><Bold className="size-4" /></Btn>
      <Btn label="Italic" kb="Ctrl I" on={st.i} onClick={() => run((c) => c.toggleItalic())}><Italic className="size-4" /></Btn>
      <Btn label="Underline" kb="Ctrl U" on={st.u} onClick={() => run((c) => c.toggleUnderline())}><Underline className="size-4" /></Btn>
      <Btn label="Strikethrough" kb="Ctrl Shift S" on={st.s} onClick={() => run((c) => c.toggleStrike())}><Strikethrough className="size-4" /></Btn>
      <Btn label="Inline code" kb="Ctrl E" on={st.c} onClick={() => run((c) => c.toggleCode())}><Code className="size-4" /></Btn>
      <Sep />
      <div className="relative">
        <Btn label="Alignment" on={pop === 'align'} onClick={() => tg('align')}><AlignIcon className="size-4" /><ChevronDown className="size-3 opacity-60" /></Btn>
        {pop === 'align' && (
          <div role="menu" className={cn('absolute top-9 left-0 w-56', PANEL)}>
            {(Object.keys(AL) as (keyof typeof AL)[]).map((k) => (
              <MenuItem key={k} icon={AL[k][2]} label={AL[k][0]} kb={[...AL[k][1]]} on={st.align === k} onClick={() => { run((c) => c.setTextAlign(k)); setPop(null) }} />
            ))}
          </div>
        )}
      </div>
      <div className="relative">
        <Btn label="Highlight" on={pop === 'hl'} onClick={() => tg('hl')}>
          <span className="relative flex"><Highlighter className="size-4" /><i className="absolute -bottom-1 left-0 h-[3px] w-full rounded-full" style={{ background: curHl?.ring ?? '#eab308' }} /></span>
        </Btn>
        {pop === 'hl' && (
          <div role="menu" aria-label="Highlight" className={cn('absolute top-9 left-1/2 flex -translate-x-1/2 items-center gap-1.5 px-2 py-1.5', PANEL)}>
            {HIGHLIGHTS.map((h) => (
              <button key={h.key} type="button" aria-label={h.name + ' highlight'} title={h.name} aria-pressed={curHl?.key === h.key} onMouseDown={keep} onClick={() => { run((c) => c.setHighlight({ color: h.bg })); setPop(null) }}
                className="size-5 rounded-full" style={{ background: h.bg, boxShadow: curHl?.key === h.key ? `0 0 0 2px var(--popover), 0 0 0 3px ${h.ring}` : `inset 0 0 0 1px ${h.ring}` }} />
            ))}
            <span className="mx-0.5 h-4 w-px bg-foreground/12" />
            <button type="button" aria-label="Clear highlight" title="Clear highlight" onMouseDown={keep} onClick={() => { run((c) => c.unsetHighlight()); setPop(null) }} className="flex size-5 items-center justify-center rounded-full text-muted-foreground ring-1 ring-foreground/20 hover:text-foreground"><X className="size-3" /></button>
          </div>
        )}
      </div>
      <div className="relative">
        <Btn label="Link" kb="Ctrl K" on={st.k || pop === 'link'} onClick={() => tg('link')}><Link2 className="size-4" /></Btn>
        {pop === 'link' && (
          <div className={cn('absolute top-9 right-0 flex w-72 items-center gap-1.5 p-1.5', PANEL)}>
            <input autoFocus aria-label="Link address" value={href} onChange={(e) => setHref(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); applyLink() } else if (e.key === 'Escape') { setPop(null); editor.commands.focus() } }}
              className="h-7 min-w-0 flex-1 rounded-md bg-background px-2 text-[13px] ring-1 ring-foreground/12 outline-none focus:ring-ring" />
            <button type="button" onClick={applyLink} className="h-7 rounded-md bg-primary px-2.5 text-xs font-medium text-primary-foreground">Apply</button>
            {st.k && <button type="button" aria-label="Remove link" title="Remove link" onClick={() => { run((c) => c.extendMarkRange('link').unsetLink()); setPop(null) }} className="flex size-7 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground"><X className="size-3.5" /></button>}
          </div>
        )}
      </div>
    </div>,
    document.body,
  )
}

/* ── slash + mention menus ───────────────────────────────────────────────── */
export function SuggestMenu() {
  const { kind, items, index, rect, command, set } = useSuggest()
  const listRef = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => { listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' }) }, [index, kind])
  if (!kind || !rect) return null
  const below = rect.bottom + 330 < window.innerHeight
  const style = { left: Math.min(rect.left, window.innerWidth - 330), ...(below ? { top: rect.bottom + 6 } : { bottom: window.innerHeight - rect.top + 6 }) }
  if (kind === 'mention') {
    const people = items as Person[]
    return createPortal(
      <div ref={listRef} role="listbox" aria-label="People" onMouseDown={(e) => e.preventDefault()} style={style} className={cn('fixed z-50 max-h-[300px] w-64 overflow-y-auto', PANEL)}>
        <div className="px-2 py-1 text-xs font-medium text-muted-foreground">People</div>
        {people.length === 0 && <div className="px-2 py-2 text-[13px] text-muted-foreground">No one matches</div>}
        {people.map((p, i) => (
          <button key={p.id} type="button" role="option" aria-selected={i === index} onMouseEnter={() => set({ index: i })} onClick={() => command?.(p)} className={cn('flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left', i === index && 'bg-accent')}>
            <span className="flex size-6 shrink-0 items-center justify-center rounded-full text-[9px] font-semibold text-white" style={{ background: p.color }}>{p.initials}</span>
            <span className="min-w-0"><span className="block text-[13px] font-medium">{p.name}</span><span className="block truncate text-xs text-muted-foreground">{p.role}</span></span>
          </button>
        ))}
      </div>,
      document.body,
    )
  }
  const list = items as SlashItem[]
  const groups = (['Basic Blocks', 'Advanced'] as const).map((g) => ({ g, items: list.filter((x) => x.group === g) })).filter((x) => x.items.length)
  return createPortal(
    <div ref={listRef} role="listbox" aria-label="Insert block" onMouseDown={(e) => e.preventDefault()} style={style} className={cn('fixed z-50 max-h-[320px] w-80 overflow-y-auto', PANEL)}>
      {list.length === 0 && <div className="px-2 py-2 text-[13px] text-muted-foreground">No blocks match</div>}
      {groups.map(({ g, items: its }) => (
        <div key={g}>
          <div className="px-2 pt-1.5 pb-1 text-xs font-medium text-muted-foreground">{g}</div>
          {its.map((x) => {
            const i = list.indexOf(x)
            return (
              <button key={x.id} type="button" role="option" aria-selected={i === index} onMouseEnter={() => set({ index: i })} onClick={() => command?.(x)} className={cn('flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left', i === index && 'bg-accent')}>
                <span className="flex size-8 shrink-0 items-center justify-center rounded-md bg-background ring-1 ring-foreground/10"><x.icon className="size-4" /></span>
                <span className="min-w-0 flex-1"><span className="block text-[13px] font-medium">{x.name}</span><span className="block truncate text-xs text-muted-foreground">{x.desc}</span></span>
                {x.hint && <kbd className="rounded bg-muted px-1.5 font-mono text-[11px] text-muted-foreground">{x.hint}</kbd>}
              </button>
            )
          })}
        </div>
      ))}
    </div>,
    document.body,
  )
}

/* ── block gutter (+, drag handle, block menu) ───────────────────────────── */
export function BlockGutter({ editor, wrapRef, menuSignal }: { editor: Editor; wrapRef: React.RefObject<HTMLDivElement | null>; menuSignal: number }) {
  const [hover, setHover] = useState<{ pos: number; top: number } | null>(null)
  const [menu, setMenu] = useState(false)
  const [turn, setTurn] = useState(false)
  const menuRef = useRef<HTMLDivElement>(null)
  const ops = blockOps(editor)
  const editable = useEditorState({ editor, selector: ({ editor: e }) => e.isEditable })

  const place = useCallback((pos: number) => {
    const wrap = wrapRef.current
    const b = blockAt(editor, pos)
    if (!wrap || !b) return null
    const ip = innerPos(b)
    const el = domAt(editor, ip >= 0 ? ip - 1 : b.pos) ?? domAt(editor, b.pos)
    if (!el || !el.getBoundingClientRect) return null
    const r = el.getBoundingClientRect(), w = wrap.getBoundingClientRect()
    const lh = parseFloat(getComputedStyle(el).lineHeight) || 24
    const top = ip >= 0 ? r.top - w.top + (Math.min(lh, r.height) - 24) / 2 : r.top - w.top + Math.min(8, (r.height - 24) / 2)
    return { pos: b.pos, top }
  }, [editor, wrapRef])

  useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap) return
    const move = (e: MouseEvent) => {
      if (menu || !editor.isEditable) return
      let dom: DOMRect
      try { dom = editor.view.dom.getBoundingClientRect() } catch { return }
      if (e.clientY < dom.top || e.clientY > dom.bottom) return
      const hit = editor.view.posAtCoords({ left: Math.max(e.clientX, dom.left + 34), top: e.clientY })
      if (!hit) return
      const p = place(hit.inside >= 0 ? hit.inside : hit.pos)
      if (p) setHover((h) => (h && h.pos === p.pos && Math.abs(h.top - p.top) < 1 ? h : p))
    }
    const leave = () => { if (!menu) setHover(null) }
    wrap.addEventListener('mousemove', move)
    wrap.addEventListener('mouseleave', leave)
    return () => { wrap.removeEventListener('mousemove', move); wrap.removeEventListener('mouseleave', leave) }
  }, [editor, wrapRef, place, menu])
  // the doc changed under the gutter: re-place it
  useEffect(() => {
    const f = () => setHover((h) => (h ? place(Math.min(h.pos, editor.state.doc.content.size - 1)) : h))
    editor.on('update', f)
    return () => { editor.off('update', f) }
  }, [editor, place])
  // Ctrl / opens the menu on the block that holds the caret
  useEffect(() => {
    if (!menuSignal) return
    const b = selectionBlock(editor)
    const p = b && place(b.pos)
    if (p) { setHover(p); setMenu(true); setTurn(false) }
  }, [menuSignal]) // eslint-disable-line react-hooks/exhaustive-deps
  const close = useCallback(() => { setMenu(false); setTurn(false) }, [])
  useOutside(menuRef, close, menu)

  if (!editable || !hover) return null
  const b = blockAt(editor, hover.pos)
  if (!b) return null
  const kind = blockKind(b)
  const act = (f: () => unknown) => { f(); close() }
  const onDragStart = (e: React.DragEvent) => {
    const view = editor.view
    view.dispatch(view.state.tr.setSelection(NodeSelection.create(view.state.doc, b.pos)))
    const slice = view.state.selection.content()
    const el = view.nodeDOM(b.pos) as HTMLElement | null
    e.dataTransfer.effectAllowed = 'copyMove'
    e.dataTransfer.setData('text/plain', b.node.textContent)
    if (el) e.dataTransfer.setDragImage(el, 0, 0)
    ;(view as unknown as { dragging: unknown }).dragging = { slice, move: true, node: view.state.selection }
    setHover(null)
  }
  const onKey = (e: React.KeyboardEvent) => {
    const mod = e.ctrlKey || e.metaKey
    if (mod && e.key.toLowerCase() === 'd') { e.preventDefault(); ops.dup(b) }
    else if (mod && e.shiftKey && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) { e.preventDefault(); ops.move(b, e.key === 'ArrowUp' ? -1 : 1) }
    else if (mod && e.key === '/') { e.preventDefault(); setMenu(true) }
  }
  const plus = () => {
    const at = b.pos + b.node.nodeSize
    const node = b.node.type.name === 'taskItem' || b.node.type.name === 'listItem'
      ? editor.schema.nodes.paragraph.create(null, editor.schema.text('/'))
      : editor.schema.nodes.paragraph.create(null, editor.schema.text('/'))
    // inside a list, a new item keeps the list going; elsewhere a new paragraph
    if (b.node.type.name === 'listItem' || b.node.type.name === 'taskItem') {
      const item = b.node.type.create(b.node.type.name === 'taskItem' ? { checked: false } : null, node)
      editor.chain().focus().command(({ tr }) => { tr.insert(at, item); return true }).setTextSelection(at + 3).run()
    } else {
      editor.chain().focus().command(({ tr }) => { tr.insert(at, node); return true }).setTextSelection(at + 2).run()
    }
  }

  return (
    <div ref={menuRef} data-keep className="absolute z-10 flex gap-0.5 max-sm:hidden" style={{ left: -56, top: hover.top }}>
      <button type="button" title="Add a block below" aria-label="Add a block below" onMouseDown={(e) => e.preventDefault()} onClick={plus} className="flex size-6 items-center justify-center rounded-md text-muted-foreground/70 hover:bg-accent hover:text-foreground"><Plus className="size-4" /></button>
      <button type="button" title="Block actions · Ctrl /" aria-label="Block actions" aria-haspopup="menu" aria-expanded={menu} draggable onDragStart={onDragStart} onKeyDown={onKey} onClick={() => { setMenu(!menu); setTurn(false) }}
        className={cn('flex size-6 cursor-grab items-center justify-center rounded-md text-muted-foreground/70 hover:bg-accent hover:text-foreground active:cursor-grabbing', menu && 'bg-accent text-foreground')}>
        <GripVertical className="size-4" />
      </button>
      {menu && (
        <div role="menu" aria-label="Block actions" className={cn('absolute top-7 left-7 w-60', PANEL)}>
          <div className="px-2 py-1 text-xs font-medium text-muted-foreground">{KIND_NAME[kind] ?? 'Block'}</div>
          <div className="relative" onMouseEnter={() => TURNABLE.includes(kind) && setTurn(true)} onMouseLeave={() => setTurn(false)}>
            <MenuItem icon={Repeat2} label="Turn Into" disabled={!TURNABLE.includes(kind)} onClick={() => setTurn(!turn)}><ChevronRight className="size-3.5 text-muted-foreground" /></MenuItem>
            {turn && (
              <div role="menu" aria-label="Turn Into" className={cn('absolute top-0 left-full ml-1 w-52', PANEL)}>
                {SLASH_ITEMS.filter((s) => TURNABLE.includes(s.id)).map((s) => (
                  <MenuItem key={s.id} icon={s.icon} label={s.name} on={kind === s.id} onClick={() => act(() => ops.turn(b, s.id))} />
                ))}
              </div>
            )}
          </div>
          <MenuItem icon={Copy} label="Duplicate" kb={['Ctrl', 'D']} onClick={() => act(() => ops.dup(b))} />
          <MenuItem icon={ArrowUp} label="Move Up" kb={['Ctrl', '⇧', '↑']} disabled={!ops.canUp(b)} onClick={() => act(() => ops.move(b, -1))} />
          <MenuItem icon={ArrowDown} label="Move Down" kb={['Ctrl', '⇧', '↓']} disabled={!ops.canDown(b)} onClick={() => act(() => ops.move(b, 1))} />
          <div className="-mx-1 my-1 h-px bg-border" />
          <MenuItem icon={Trash2} label="Delete" danger onClick={() => act(() => ops.del(b))} />
        </div>
      )}
    </div>
  )
}

/* ── outline rail ────────────────────────────────────────────────────────── */
export function OutlineRail({ editor, scrollRef }: { editor: Editor; scrollRef: React.RefObject<HTMLDivElement | null> }) {
  const [heads, setHeads] = useState<HeadingInfo[]>(() => headingsOf(editor))
  const [cur, setCur] = useState(0)
  useEffect(() => {
    const f = () => setHeads(headingsOf(editor))
    f()
    editor.on('update', f)
    return () => { editor.off('update', f) }
  }, [editor])
  useEffect(() => {
    const sc = scrollRef.current
    if (!sc) return
    const f = () => {
      const top = sc.getBoundingClientRect().top + 120
      let c = 0
      heads.forEach((h, i) => { const el = domAt(editor, h.pos); if (el && el.getBoundingClientRect().top <= top) c = i })
      setCur(c)
    }
    f()
    sc.addEventListener('scroll', f, { passive: true })
    return () => sc.removeEventListener('scroll', f)
  }, [editor, heads, scrollRef])
  if (!heads.length) return null
  return (
    <nav aria-label="Outline" className="group/rail absolute top-24 right-3 z-10 flex flex-col items-end max-md:hidden">
      <div className="flex flex-col items-end gap-[7px] py-2 pr-1 group-hover/rail:invisible">
        <i className="block h-0.5 w-[22px] rounded-full bg-muted-foreground" />
        {heads.map((h, i) => <i key={h.pos} className={cn('block h-0.5 rounded-full', i === cur ? 'bg-foreground' : 'bg-foreground/25')} style={{ width: h.level === 3 ? 11 : h.level === 2 ? 16 : 18 }} />)}
      </div>
      <div className={cn('invisible absolute top-0 -right-1 max-h-[60vh] w-[220px] overflow-y-auto p-1.5 opacity-0 transition-opacity group-hover/rail:visible group-hover/rail:opacity-100', PANEL)}>
        <div className="px-2 py-1 text-xs font-medium text-muted-foreground">On this page</div>
        {heads.map((h, i) => (
          <button key={h.pos} type="button" aria-current={i === cur} onClick={() => { scrollToPos(editor, h.pos); setCur(i) }}
            className={cn('block w-full truncate rounded-md py-1 pr-2 text-left text-[12.5px] hover:bg-accent hover:text-foreground', i === cur ? 'bg-accent text-foreground' : 'text-muted-foreground')} style={{ paddingLeft: h.level === 3 ? 22 : 8 }}>
            {h.text || 'Untitled heading'}
          </button>
        ))}
      </div>
    </nav>
  )
}
