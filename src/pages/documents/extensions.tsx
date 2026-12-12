import type {} from '@tiptap/starter-kit'
import type {} from '@tiptap/extension-list'
import type {} from '@tiptap/extension-table'
import type {} from '@tiptap/extension-text-align'
import type {} from '@tiptap/extension-highlight'
import { Extension, Node, mergeAttributes, type Editor, type Range } from '@tiptap/core'
import { NodeViewWrapper, ReactNodeViewRenderer, type NodeViewProps } from '@tiptap/react'
import Suggestion, { type SuggestionKeyDownProps, type SuggestionProps } from '@tiptap/suggestion'
import { PluginKey } from '@tiptap/pm/state'
import { useEffect, useState } from 'react'
import { create } from 'zustand'
import type { LucideIcon } from 'lucide-react'
import { CheckSquare, Code2, Heading1, Heading2, Heading3, List, ListOrdered, ListTree, Minus, Quote, Table2, Type } from 'lucide-react'
import { PEOPLE_LIST, type Person } from '@/data/people'
import { cn } from '@/lib/utils'

/* ── per-block hint text (template placeholders) ─────────────────────────── */
export const BlockHint = Extension.create({
  name: 'blockHint',
  addGlobalAttributes() {
    return [{
      types: ['paragraph', 'heading'],
      attributes: {
        hint: {
          default: null,
          keepOnSplit: false,
          parseHTML: (el) => el.getAttribute('data-hint'),
          renderHTML: (a) => (a.hint ? { 'data-hint': a.hint } : {}),
        },
      },
    }]
  },
})

/* ── Contents block ──────────────────────────────────────────────────────── */
export type HeadingInfo = { pos: number; level: number; text: string }
export function headingsOf(editor: Editor): HeadingInfo[] {
  const out: HeadingInfo[] = []
  editor.state.doc.descendants((n, pos) => {
    if (n.type.name === 'heading') out.push({ pos, level: n.attrs.level, text: n.textContent })
    return n.type.name !== 'heading'
  })
  return out
}
export function domAt(editor: Editor, pos: number): HTMLElement | null {
  try {
    const n = editor.isDestroyed ? null : editor.view.nodeDOM(pos)
    return n instanceof HTMLElement ? n : null
  } catch { return null }
}
export function scrollToPos(editor: Editor, pos: number) {
  const dom = domAt(editor, pos)
  dom?.scrollIntoView({ behavior: 'smooth', block: 'start' })
}

function TocView({ editor }: NodeViewProps) {
  const [, force] = useState(0)
  useEffect(() => {
    const f = () => force((x) => x + 1)
    editor.on('update', f)
    return () => { editor.off('update', f) }
  }, [editor])
  const heads = headingsOf(editor)
  return (
    <NodeViewWrapper className="mesh-toc" contentEditable={false} data-drag-handle="">
      <nav aria-label="Contents" className="py-0.5 text-[0.86em] leading-[1.4]">
        <div className="mb-1.5 text-[0.92em] text-muted-foreground">Contents</div>
        {heads.length === 0 && <span className="text-muted-foreground/70">Add a heading to list it here.</span>}
        {heads.map((h) => (
          <a key={h.pos} href={'#h' + h.pos} onClick={(e) => { e.preventDefault(); scrollToPos(editor, h.pos) }} className={cn('block w-full py-[3px] text-left text-foreground/80 no-underline! underline-offset-[3px] hover:text-foreground hover:underline!', h.level === 3 && 'pl-3.5')}>
            {h.text || 'Untitled heading'}
          </a>
        ))}
      </nav>
    </NodeViewWrapper>
  )
}
export const Toc = Node.create({
  name: 'toc',
  group: 'block',
  atom: true,
  selectable: true,
  draggable: true,
  parseHTML: () => [{ tag: 'nav[data-type="toc"]' }],
  renderHTML: ({ HTMLAttributes }) => ['nav', mergeAttributes(HTMLAttributes, { 'data-type': 'toc' })],
  addNodeView: () => ReactNodeViewRenderer(TocView),
})

/* ── suggestion menus (slash + mention) share one small store ────────────── */
export type SlashItem = { id: string; name: string; desc: string; hint: string; icon: LucideIcon; group: 'Basic Blocks' | 'Advanced'; alias?: string; run: (e: Editor, r: Range) => void }
type SuggestState = {
  kind: 'slash' | 'mention' | null
  items: (SlashItem | Person)[]
  index: number
  rect: DOMRect | null
  command: ((item: SlashItem | Person) => void) | null
  set: (p: Partial<SuggestState>) => void
}
export const useSuggest = create<SuggestState>((set) => ({ kind: null, items: [], index: 0, rect: null, command: null, set: (p) => set(p) }))

function bridge(kind: 'slash' | 'mention') {
  return () => {
    const sync = (p: SuggestionProps<SlashItem | Person>, start: boolean) => {
      const st = useSuggest.getState()
      st.set({ kind, items: p.items, index: start ? 0 : Math.min(st.index, Math.max(0, p.items.length - 1)), rect: p.clientRect?.() ?? null, command: p.command })
    }
    return {
      onStart: (p: SuggestionProps<SlashItem | Person>) => sync(p, true),
      onUpdate: (p: SuggestionProps<SlashItem | Person>) => sync(p, false),
      onKeyDown: ({ event }: SuggestionKeyDownProps) => {
        const st = useSuggest.getState()
        if (st.kind !== kind) return false
        const n = st.items.length
        if (event.key === 'ArrowDown') { st.set({ index: n ? (st.index + 1) % n : 0 }); return true }
        if (event.key === 'ArrowUp') { st.set({ index: n ? (st.index - 1 + n) % n : 0 }); return true }
        if (event.key === 'Enter' || event.key === 'Tab') { const it = st.items[st.index]; if (it && st.command) { st.command(it); return true } return n === 0 ? false : true }
        if (event.key === 'Escape') { st.set({ kind: null }); return true }
        return false
      },
      onExit: () => useSuggest.getState().set({ kind: null, items: [], command: null }),
    }
  }
}

const lift = (e: Editor, r: Range) => e.chain().focus().deleteRange(r).clearNodes()
export const SLASH_ITEMS: SlashItem[] = [
  { id: 'p', name: 'Text', desc: 'Plain paragraph', hint: '', icon: Type, group: 'Basic Blocks', alias: 'paragraph', run: (e, r) => lift(e, r).setParagraph().run() },
  { id: 'h1', name: 'Heading 1', desc: 'Large section heading', hint: '#', icon: Heading1, group: 'Basic Blocks', run: (e, r) => lift(e, r).setHeading({ level: 1 }).run() },
  { id: 'h2', name: 'Heading 2', desc: 'Medium section heading', hint: '##', icon: Heading2, group: 'Basic Blocks', run: (e, r) => lift(e, r).setHeading({ level: 2 }).run() },
  { id: 'h3', name: 'Heading 3', desc: 'Small section heading', hint: '###', icon: Heading3, group: 'Basic Blocks', run: (e, r) => lift(e, r).setHeading({ level: 3 }).run() },
  { id: 'ul', name: 'Bullet List', desc: 'Unordered points', hint: '-', icon: List, group: 'Basic Blocks', run: (e, r) => lift(e, r).toggleBulletList().run() },
  { id: 'ol', name: 'Numbered List', desc: 'Ordered steps', hint: '1.', icon: ListOrdered, group: 'Basic Blocks', run: (e, r) => lift(e, r).toggleOrderedList().run() },
  { id: 'todo', name: 'To-do List', desc: 'Track tasks with checkboxes', hint: '[ ]', icon: CheckSquare, group: 'Basic Blocks', run: (e, r) => lift(e, r).toggleTaskList().run() },
  { id: 'quote', name: 'Quote', desc: 'Set a passage apart', hint: '>', icon: Quote, group: 'Basic Blocks', run: (e, r) => lift(e, r).toggleBlockquote().run() },
  { id: 'code', name: 'Code Block', desc: 'Monospaced snippet or command', hint: '```', icon: Code2, group: 'Basic Blocks', run: (e, r) => lift(e, r).setCodeBlock().run() },
  { id: 'hr', name: 'Divider', desc: 'A line between sections', hint: '---', icon: Minus, group: 'Basic Blocks', alias: 'line', run: (e, r) => e.chain().focus().deleteRange(r).setHorizontalRule().run() },
  { id: 'table', name: 'Table', desc: 'Rows and columns with a header', hint: '', icon: Table2, group: 'Advanced', run: (e, r) => e.chain().focus().deleteRange(r).insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run() },
  { id: 'toc', name: 'Contents', desc: 'Jump links to every heading', hint: '', icon: ListTree, group: 'Advanced', alias: 'toc', run: (e, r) => e.chain().focus().deleteRange(r).insertContent([{ type: 'toc' }, { type: 'paragraph' }]).run() },
]
export const filterSlash = (q: string) => {
  const s = q.toLowerCase().trim()
  return SLASH_ITEMS.filter((x) => !s || x.name.toLowerCase().includes(s) || x.id.startsWith(s) || (x.alias ?? '').includes(s))
}

export const SlashCommand = Extension.create({
  name: 'slashCommand',
  addProseMirrorPlugins() {
    return [
      Suggestion<SlashItem>({
        editor: this.editor,
        pluginKey: new PluginKey('slash'),
        char: '/',
        allowSpaces: false,
        startOfLine: false,
        allow: ({ state, range }) => {
          const $from = state.doc.resolve(range.from)
          return $from.parent.type.name !== 'codeBlock'
        },
        items: ({ query }) => filterSlash(query),
        command: ({ editor, range, props }) => props.run(editor, range),
        render: bridge('slash') as never,
      }),
    ]
  },
})

export const peopleFor = (q: string) => {
  const s = q.toLowerCase()
  return PEOPLE_LIST.filter((p) => !s || p.name.toLowerCase().split(' ').some((w) => w.startsWith(s)))
}
export const mentionSuggestion = {
  char: '@',
  items: ({ query }: { query: string }) => peopleFor(query),
  render: bridge('mention'),
  command: ({ editor, range, props }: { editor: Editor; range: Range; props: Person }) => {
    editor.chain().focus().insertContentAt(range, [{ type: 'mention', attrs: { id: props.id, label: props.name } }, { type: 'text', text: ' ' }]).run()
  },
}

/* ── block keys (Ctrl D, Ctrl Shift ↑/↓, Ctrl /, Ctrl K) ─────────────────── */
export type BlockKeyHandlers = { dup: () => boolean; up: () => boolean; down: () => boolean; menu: () => boolean; link: () => boolean }
export const BlockKeys = Extension.create<{ getHandlers: () => BlockKeyHandlers | null }>({
  name: 'blockKeys',
  addOptions: () => ({ getHandlers: () => null }),
  addKeyboardShortcuts() {
    const h = () => this.options.getHandlers()
    return {
      'Mod-d': () => h()?.dup() ?? false,
      'Mod-Shift-ArrowUp': () => h()?.up() ?? false,
      'Mod-Shift-ArrowDown': () => h()?.down() ?? false,
      'Mod-/': () => h()?.menu() ?? false,
      'Mod-k': () => h()?.link() ?? false,
    }
  },
})

/* ── JSON token colours in code blocks ───────────────────────────────────── */
import { Plugin } from '@tiptap/pm/state'
import { Decoration, DecorationSet } from '@tiptap/pm/view'
import type { Node as PMNode } from '@tiptap/pm/model'
function codeDecos(doc: PMNode) {
  const out: Decoration[] = []
  doc.descendants((n, pos) => {
    if (n.type.name !== 'codeBlock') return true
    const text = n.textContent
    const re = /("(?:[^"\\]|\\.)*")(\s*:)?|(\b\d+(?:\.\d+)?\b)|\b(true|false|null)\b/g
    let m: RegExpExecArray | null
    while ((m = re.exec(text))) {
      const s = pos + 1 + m.index
      if (m[1]) out.push(Decoration.inline(s, s + m[1].length, { class: m[2] ? 'tok-key' : 'tok-str' }))
      else out.push(Decoration.inline(s, s + m[0].length, { class: m[3] ? 'tok-num' : 'tok-lit' }))
    }
    return false
  })
  return DecorationSet.create(doc, out)
}
export const CodeTokens = Extension.create({
  name: 'codeTokens',
  addProseMirrorPlugins() {
    return [new Plugin({
      state: { init: (_, s) => codeDecos(s.doc), apply: (tr, old) => (tr.docChanged ? codeDecos(tr.doc) : old) },
      props: { decorations(state) { return this.getState(state) } },
    })]
  },
})
