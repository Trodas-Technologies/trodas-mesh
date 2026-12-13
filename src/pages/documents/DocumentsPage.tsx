import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { EditorContent, useEditor, useEditorState } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import { TaskItem, TaskList } from '@tiptap/extension-list'
import { TableKit } from '@tiptap/extension-table'
import TextAlign from '@tiptap/extension-text-align'
import Highlight from '@tiptap/extension-highlight'
import Mention from '@tiptap/extension-mention'
import { Placeholder } from '@tiptap/extensions'
import { ClipboardCopy, Code, Copy, Eye, FilePlus2, FileText, FolderOpen, LayoutTemplate, Link2, MoreHorizontal, Pencil, Redo2, Trash2, Type, Undo2, Eraser, Maximize2, TextCursorInput } from 'lucide-react'
import { PageLayout } from '@/components/shell/PageLayout'
import { HeaderButton } from '@/components/shell/HeaderButton'
import { DropdownMenu, DropdownMenuCheckboxItem, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuSub, DropdownMenuSubContent, DropdownMenuSubTrigger, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { APP_URL, PEOPLE } from '@/data/people'
import { BLANK_DOC, DOC_TEMPLATES, TEMPLATE_IDS } from '@/data/docs'
import { notify } from '@/lib/notify'
import { cn } from '@/lib/utils'
import { documentsRoute } from '@/router'
import { useDocs, resolveDocParam } from './docStore'
import { BlockHint, BlockKeys, CodeTokens, SlashCommand, Toc, headingsOf, mentionSuggestion, scrollToPos, type BlockKeyHandlers } from './extensions'
import { BlockGutter, BubbleToolbar, OutlineRail, SuggestMenu, blockOps, selectionBlock } from './EditorChrome'

const DEFAULT_PH: Record<string, string> = { paragraph: 'Type / for blocks, @ to mention', codeBlock: 'Code' }

export default function DocumentsPage() {
  const search = useSearch({ from: documentsRoute.id })
  const navigate = useNavigate()
  const { docs, order, cur, wide, small, set, patchDoc, addDoc } = useDocs()
  const doc = docs[cur] ?? docs[order[0]]
  const [mode, setMode] = useState<'edit' | 'view'>('edit')
  const [confirm, setConfirm] = useState<'clear' | 'del' | null>(null)
  const [menuSignal, setMenuSignal] = useState(0)
  const [linkSignal, setLinkSignal] = useState(0)
  const titleRef = useRef<HTMLTextAreaElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const handlers = useRef<BlockKeyHandlers | null>(null)
  const saveT = useRef<number>(0)
  const view = mode === 'view'

  const editor = useEditor(
    {
      extensions: [
        StarterKit.configure({ link: { openOnClick: false, autolink: true }, codeBlock: { HTMLAttributes: { spellcheck: 'false' } } }),
        TaskList,
        TaskItem.configure({ nested: false }),
        TableKit.configure({ table: { resizable: false } }),
        TextAlign.configure({ types: ['heading', 'paragraph'] }),
        Highlight.configure({ multicolor: true }),
        Mention.configure({ HTMLAttributes: { class: 'mention' }, suggestion: mentionSuggestion as never }),
        Placeholder.configure({
          includeChildren: true,
          showOnlyCurrent: false,
          showOnlyWhenEditable: false,
          placeholder: ({ editor: e, node, pos, hasAnchor }) => {
            if (node.attrs.hint) return node.attrs.hint
            if (!e.isEditable || !hasAnchor) return ''
            if (node.type.name === 'heading') return 'Heading ' + node.attrs.level
            const parent = e.state.doc.resolve(pos).parent.type.name
            if (parent === 'listItem') return 'List'
            if (parent === 'taskItem') return 'To-do'
            if (parent === 'blockquote') return 'Quote'
            return DEFAULT_PH[node.type.name] ?? ''
          },
        }),
        BlockHint,
        Toc,
        SlashCommand,
        CodeTokens,
        BlockKeys.configure({ getHandlers: () => handlers.current }),
      ],
      content: doc?.content ?? BLANK_DOC,
      editable: mode === 'edit',
      immediatelyRender: true,
      editorProps: { attributes: { class: 'mesh-prose', spellcheck: 'false' } },
      onUpdate: ({ editor: e }) => {
        window.clearTimeout(saveT.current)
        const key = cur
        saveT.current = window.setTimeout(() => patchDoc(key, { content: e.getJSON() }), 300)
      },
    },
    [cur],
  )
  useEffect(() => () => window.clearTimeout(saveT.current), [cur])
  useEffect(() => { editor?.setEditable(!view) }, [editor, view])

  // block keys need the live editor
  useEffect(() => {
    if (!editor) return
    const ops = blockOps(editor)
    handlers.current = {
      dup: () => { const b = selectionBlock(editor); return b ? ops.dup(b) : false },
      up: () => { const b = selectionBlock(editor); return b ? ops.move(b, -1) : false },
      down: () => { const b = selectionBlock(editor); return b ? ops.move(b, 1) : false },
      menu: () => { setMenuSignal((x) => x + 1); return true },
      link: () => { if (editor.state.selection.empty) return false; setLinkSignal((x) => x + 1); return true },
    }
  }, [editor])

  const hist = useEditorState({ editor, selector: ({ editor: e }) => ({ undo: !!e?.can().undo(), redo: !!e?.can().redo() }) })

  // ── deep links: ?doc= opens a doc, ?template= makes one ────────────────────
  const tplDone = useRef<string | null>(null)
  useEffect(() => {
    const t = search.template
    if (!t) { tplDone.current = null; return }
    if (tplDone.current === t) return
    tplDone.current = t
    const k = TEMPLATE_IDS[t] ?? (DOC_TEMPLATES[t] ? t : t === 'blank' ? 'blank' : null)
    if (!k) return
    const tp = k === 'blank' ? { title: 'Untitled', content: BLANK_DOC } : DOC_TEMPLATES[k]
    addDoc(tp.title, tp.content)
    setMode('edit')
    selectTitleSoon()
  }, [search.template]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (search.template) return
    const k = resolveDocParam(search.doc)
    if (k && k !== useDocs.getState().cur) set({ cur: k })
  }, [search.doc]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!doc) return
    if (search.doc !== doc.id || search.template) navigate({ to: '/documents', search: { doc: doc.id }, replace: true })
  }, [doc?.id, search.template]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!docs[cur] && order.length) set({ cur: order[0] }) }, [cur, docs, order, set])

  const selectTitleSoon = () => setTimeout(() => { titleRef.current?.focus(); titleRef.current?.select() }, 60)
  const newDoc = (title: string, content = BLANK_DOC) => { addDoc(title, content); setMode('edit'); selectTitleSoon() }
  const link = `${APP_URL}/documents?doc=${doc?.id ?? ''}`
  const copy = (text: string) => navigator.clipboard?.writeText(text).catch(() => {})
  const lastDel = useRef<{ key: string; at: number; rec: (typeof docs)[string] } | null>(null)

  const doConfirm = () => {
    if (!editor || !doc) return
    if (confirm === 'clear') {
      editor.chain().focus().selectAll().deleteSelection().run()
      notify({ title: 'Doc cleared', sub: doc.title || 'Untitled', undo: () => editor.chain().focus().undo().run() })
    } else if (confirm === 'del') {
      const at = order.indexOf(cur)
      lastDel.current = { key: cur, at, rec: doc }
      const rest = order.filter((k) => k !== cur)
      const nextDocs = { ...docs }
      delete nextDocs[cur]
      if (!rest.length) {
        set({ docs: nextDocs, order: [] })
        newDoc('Untitled')
      } else {
        set({ docs: nextDocs, order: rest, cur: rest[0] })
      }
      notify({
        title: 'Doc deleted',
        sub: doc.title || 'Untitled',
        undo: () => {
          const L = lastDel.current
          if (!L) return
          const s = useDocs.getState()
          const o = s.order.slice()
          o.splice(L.at, 0, L.key)
          s.set({ docs: { ...s.docs, [L.key]: L.rec }, order: o, cur: L.key })
          lastDel.current = null
        },
      })
    }
    setConfirm(null)
  }

  const here = doc?.people ?? []
  const goSection = (sec: string) => {
    if (!editor) return
    const h = headingsOf(editor).find((x) => x.text === sec)
    if (h) scrollToPos(editor, h.pos)
  }
  const onArticleClick = (e: React.MouseEvent) => {
    const a = (e.target as HTMLElement).closest('a[href]') as HTMLAnchorElement | null
    if (!a || !editor || a.closest('.mesh-toc')) return
    if (editor.isEditable && !(e.ctrlKey || e.metaKey)) { e.preventDefault(); return }
    e.preventDefault()
    const href = a.getAttribute('href')!
    if (href.startsWith('/')) navigate({ to: href })
    else window.open(href, '_blank', 'noopener')
  }
  const docText = () => [doc.title, editor?.getText({ blockSeparator: '\n\n' }) ?? ''].join('\n\n')
  const docMenu = useMemo(() => order.map((k) => ({ k, title: docs[k]?.title || 'Untitled', when: docs[k]?.when ?? '' })), [order, docs])

  // The title wraps on narrow screens, so its box grows to fit the text.
  const title = doc?.title
  useLayoutEffect(() => {
    const t = titleRef.current
    if (!t) return
    const fit = () => { t.style.height = '0px'; t.style.height = t.scrollHeight + 'px' }
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [title, wide, small, editor])

  if (!doc || !editor) return null

  return (
    <PageLayout
      title="Documents"
      sub={<>· {view ? 'View only' : 'Saved'}</>}
      aiScope="documents"
      scroll={false}
      left={
        here.length > 0 && (
          <span className="ml-auto max-sm:hidden">
            <DropdownMenu>
              <DropdownMenuTrigger render={<button type="button" aria-label={`On this doc, ${here.length} here`} className="flex rounded-lg px-1 py-[3px] hover:bg-accent" />}>
                {here.slice(0, 4).map(([id], i) => (
                  <span key={id} className="flex size-6 items-center justify-center rounded-full text-[9px] font-semibold text-white ring-2 ring-background" style={{ background: PEOPLE[id].color, marginLeft: i ? -6 : 0 }}>{PEOPLE[id].initials}</span>
                ))}
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64">
                <DropdownMenuGroup>
                  <DropdownMenuLabel>On This Doc · {here.length} here</DropdownMenuLabel>
                  {here.map(([id, active, sec]) => (
                    <DropdownMenuItem key={id} onClick={() => goSection(sec)} className="gap-2.5 py-1.5">
                      <span className="relative flex size-7 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-white" style={{ background: PEOPLE[id].color }}>
                        {PEOPLE[id].initials}
                        <i className="absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full ring-2 ring-popover" style={{ background: active ? '#22c55e' : '#737373' }} />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-[13px] font-medium">{PEOPLE[id].name}</span>
                        <span className="block truncate text-xs text-muted-foreground">{active ? 'Active' : 'Idle'} · {sec}</span>
                      </span>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </span>
        )
      }
      share={{ title: 'Doc', noun: 'Doc', path: `/documents?doc=${doc.id}`, viewOnly: view, onViewOnly: (v) => setMode(v ? 'view' : 'edit') }}
      actions={
        <>
          <div role="radiogroup" aria-label="Mode" className="flex rounded-lg p-0.5 ring-1 ring-foreground/12">
            <button type="button" role="radio" aria-checked={!view} aria-label="Edit" title="Edit" onClick={() => setMode('edit')} className={cn('flex size-[26px] items-center justify-center rounded-md text-muted-foreground hover:text-foreground', !view && 'bg-accent text-foreground')}><Pencil className="size-3.5" /></button>
            <button type="button" role="radio" aria-checked={view} aria-label="View" title="View" onClick={() => setMode('view')} className={cn('flex size-[26px] items-center justify-center rounded-md text-muted-foreground hover:text-foreground', view && 'bg-accent text-foreground')}><Eye className="size-3.5" /></button>
          </div>
          <div className="flex max-sm:hidden">
            <button type="button" aria-label="Undo" title="Undo · Ctrl Z" disabled={!hist?.undo || view} onClick={() => editor.chain().focus().undo().run()} className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-40"><Undo2 className="size-4" /></button>
            <button type="button" aria-label="Redo" title="Redo · Ctrl Shift Z" disabled={!hist?.redo || view} onClick={() => editor.chain().focus().redo().run()} className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-accent hover:text-foreground disabled:pointer-events-none disabled:opacity-40"><Redo2 className="size-4" /></button>
          </div>
          <span className="h-[18px] w-px bg-foreground/12 max-sm:hidden" />
          <DropdownMenu>
            <DropdownMenuTrigger render={<HeaderButton aria-label="Doc options" className="w-8 px-0" />}><MoreHorizontal className="size-4" /></DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuGroup>
                <DropdownMenuLabel>Doc</DropdownMenuLabel>
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger><FolderOpen />Open Doc</DropdownMenuSubTrigger>
                  <DropdownMenuSubContent className="w-[340px]">
                    {docMenu.map((d) => (
                      <DropdownMenuCheckboxItem key={d.k} checked={d.k === cur} onClick={() => set({ cur: d.k })}>
                        <FileText /><span className="min-w-0 flex-1 truncate">{d.title}</span><span className="text-xs text-muted-foreground">{d.when}</span>
                      </DropdownMenuCheckboxItem>
                    ))}
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
                <DropdownMenuItem onClick={() => newDoc('Untitled')}><FilePlus2 />New Doc</DropdownMenuItem>
                <DropdownMenuSub>
                  <DropdownMenuSubTrigger><LayoutTemplate />New from Template</DropdownMenuSubTrigger>
                  <DropdownMenuSubContent className="w-56">
                    {Object.values(DOC_TEMPLATES).map((t) => <DropdownMenuItem key={t.name} onClick={() => newDoc(t.title, t.content)}><FileText />{t.name}</DropdownMenuItem>)}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => navigate({ to: '/templates' })}><LayoutTemplate />Browse Templates</DropdownMenuItem>
                  </DropdownMenuSubContent>
                </DropdownMenuSub>
                <DropdownMenuItem onClick={() => { setMode('edit'); selectTitleSoon() }}><TextCursorInput />Rename</DropdownMenuItem>
                <DropdownMenuItem onClick={() => { const t = 'Copy of ' + (doc.title || 'Untitled'); newDoc(t, editor.getJSON()); notify({ title: 'Doc duplicated', sub: t }) }}><Copy />Duplicate</DropdownMenuItem>
                <DropdownMenuItem onClick={() => { copy(link); notify({ title: 'Link copied', sub: link.replace('https://', '') }) }}><Link2 />Copy Link</DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuLabel>Display</DropdownMenuLabel>
                <DropdownMenuCheckboxItem checked={wide} onCheckedChange={(v) => set({ wide: v })}><Maximize2 />Full Width</DropdownMenuCheckboxItem>
                <DropdownMenuCheckboxItem checked={small} onCheckedChange={(v) => set({ small: v })}><Type />Small Text</DropdownMenuCheckboxItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuGroup>
                <DropdownMenuLabel>Copy</DropdownMenuLabel>
                <DropdownMenuItem onClick={() => { copy(`<h1>${doc.title}</h1>\n${editor.getHTML()}`); notify({ title: 'HTML copied', sub: 'Paste it into an email or a page.' }) }}><Code />Copy HTML</DropdownMenuItem>
                <DropdownMenuItem onClick={() => { copy(docText()); notify({ title: 'Text copied', sub: 'Plain text, headings kept.' }) }}><ClipboardCopy />Copy Text</DropdownMenuItem>
              </DropdownMenuGroup>
              <DropdownMenuSeparator />
              <DropdownMenuItem disabled={view} onClick={() => setConfirm('clear')}><Eraser />Clear Doc</DropdownMenuItem>
              <DropdownMenuItem variant="destructive" onClick={() => setConfirm('del')}><Trash2 />Delete Doc</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </>
      }
    >
      <div className="relative h-full">
        <div ref={scrollRef} className="h-full overflow-y-auto">
          <main className="px-5 pt-6 pb-[220px] sm:px-6 sm:pt-8 sm:pl-20">
            <article
              ref={wrapRef}
              onClick={onArticleClick}
              className={cn('mesh-doc relative mx-auto', view && 'is-view')}
              style={{ maxWidth: wide ? '100%' : 720, fontSize: small ? 14 : 15.5 }}
            >
              <textarea
                ref={titleRef}
                rows={1}
                aria-label="Doc title"
                value={doc.title}
                readOnly={view}
                placeholder="Untitled"
                spellCheck={false}
                onChange={(e) => patchDoc(cur, { title: e.target.value.replace(/\s*\n\s*/g, ' ') })}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === 'ArrowDown') { e.preventDefault(); editor.chain().focus('start').run() }
                }}
                className="mb-[18px] block w-full resize-none overflow-hidden bg-transparent text-[1.85em] leading-[1.2] font-bold text-foreground outline-none placeholder:text-foreground/25"
              />
              <BlockGutter editor={editor} wrapRef={wrapRef} menuSignal={menuSignal} />
              <EditorContent editor={editor} />
            </article>
          </main>
        </div>
        <OutlineRail key={cur} editor={editor} scrollRef={scrollRef} />
        <BubbleToolbar editor={editor} linkSignal={linkSignal} />
        <SuggestMenu />
      </div>

      <Dialog open={!!confirm} onOpenChange={(o) => !o && setConfirm(null)}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>{confirm === 'clear' ? 'Clear this doc?' : 'Delete this doc?'}</DialogTitle>
            <DialogDescription>
              {confirm === 'clear' ? 'Every block in the doc is removed. You can undo right after.' : 'The doc is removed for everyone at Trodas Technologies, and links to it stop working.'}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirm(null)}>Cancel</Button>
            <Button variant="destructive" onClick={doConfirm}>{confirm === 'clear' ? 'Clear Doc' : 'Delete Doc'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageLayout>
  )
}
