import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearch } from '@tanstack/react-router'
import { CaptureUpdateAction, Excalidraw, Footer, MainMenu, convertToExcalidrawElements, getSceneVersion, loadFromBlob, newElementWith, serializeAsJSON } from '@excalidraw/excalidraw'
import '@excalidraw/excalidraw/index.css'
import type { AppState, ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types'
import type { ExcalidrawElement, ExcalidrawFrameElement, OrderedExcalidrawElement } from '@excalidraw/excalidraw/element/types'
import type { ExcalidrawElementSkeleton } from '@excalidraw/excalidraw/data/transform'
import {
  ArrowRight, BookOpen, ChevronLeft, ChevronRight, Download, Expand, FolderOpen, Grid3x3, Info, Keyboard, Lightbulb, Link2, ListChecks, Lock, Magnet, MessageSquare,
  PanelRight, Save, Search, Sparkles, Text, Trash2,
} from 'lucide-react'
import { PageLayout } from '@/components/shell/PageLayout'
import { HeaderButton } from '@/components/shell/HeaderButton'
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { PEOPLE, ME, type PersonId } from '@/data/people'
import { notify } from '@/lib/notify'
import { useUi } from '@/lib/store'
import { cn } from '@/lib/utils'
import { AI_ACTIONS, FRAME_META, PERSONAL_LIBRARY, aiResult, boundsOf, buildTemplateFrame, seedElements, templateName, uid, type AiActionId, type Swatch } from './scene'
import { BoardPanel, type FrameRow, type PanelTab, type Version } from './BoardPanel'
import { ExportDialog } from './ExportDialog'
import { ShortcutsDialog } from './ShortcutsDialog'
import { BoardViews, type BoardView } from './Views'

;(window as unknown as { EXCALIDRAW_ASSET_PATH: string }).EXCALIDRAW_ASSET_PATH = '/'

const SCENE_KEY = 'trodas.canvas.scene'
const META_KEY = 'trodas.canvas.meta'
type Snapshot = readonly ExcalidrawElement[]
type CustomLib = { name: string; elements: ExcalidrawElement[] }
type Meta = { versions: { name: string; when: string; snapshot: Snapshot }[]; working: Snapshot | null; current: string; libGone: string[]; custom: CustomLib[] }

const SEED_VERSIONS: Version[] = [
  { name: 'Beta Review Ready', who: 'Jordan', when: 'Today 11:40', color: ME.color, kind: 'save' },
  { name: 'Before Beta Review', who: 'Yuki', when: 'Today 11:20', color: PEOPLE.yuki.color, kind: 'save' },
  { name: 'Flow Agreed', who: 'Kofi', when: 'Mon 16:40', color: PEOPLE.kofi.color, kind: 'save' },
  { name: 'Kickoff Draft', who: 'Ama', when: 'Fri 09:30', color: PEOPLE.ama.color, kind: 'plus' },
]
const PRESENCE: { id: PersonId; state: string; frame: string; away?: boolean }[] = [
  { id: 'yuki', state: 'Active', frame: 'screen' },
  { id: 'kofi', state: 'Active', frame: 'goals' },
  { id: 'ama', state: 'Idle', frame: 'flow' },
  { id: 'eli', state: 'Away', frame: 'questions', away: true },
]
const AI_ICON: Record<string, typeof Lightbulb> = { bulb: Lightbulb, expand: Expand, msg: MessageSquare, tasks: ListChecks, summary: Text, link: Link2, arrow: ArrowRight, search: Search }

function loadJSON<T>(key: string, fallback: T): T {
  try { const v = localStorage.getItem(key); return v ? (JSON.parse(v) as T) : fallback } catch { return fallback }
}
const nowLabel = () => new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false })

function useResolvedTheme() {
  const theme = useUi((s) => s.theme)
  const [sys, setSys] = useState(() => matchMedia('(prefers-color-scheme: dark)').matches)
  useEffect(() => {
    const m = matchMedia('(prefers-color-scheme: dark)')
    const on = () => setSys(m.matches)
    m.addEventListener('change', on)
    return () => m.removeEventListener('change', on)
  }, [])
  return theme === 'system' ? (sys ? 'dark' : 'light') : theme
}

const withProps = (e: ExcalidrawElement, p: Record<string, unknown>) => newElementWith(e, p as never) as ExcalidrawElement

/** Turns skeletons into elements; arrows that point at elements already on the board are bound by hand. */
function materialize(sk: ExcalidrawElementSkeleton[], scene: readonly ExcalidrawElement[]) {
  const own = new Set(sk.map((s) => s.id))
  const binds: { arrow: string; start?: string; end?: string }[] = []
  const clean = sk.map((s) => {
    if (s.type !== 'arrow') return s
    const a = s as ExcalidrawElementSkeleton & { start?: { id?: string }; end?: { id?: string } }
    const start = a.start?.id && !own.has(a.start.id) ? a.start.id : undefined
    const end = a.end?.id && !own.has(a.end.id) ? a.end.id : undefined
    if (!start && !end) return s
    binds.push({ arrow: s.id!, start, end })
    const copy = { ...a }
    if (start) delete copy.start
    if (end) delete copy.end
    return copy as ExcalidrawElementSkeleton
  })
  let made = convertToExcalidrawElements(clean, { regenerateIds: false }) as ExcalidrawElement[]
  const touched = new Map<string, ExcalidrawElement>()
  for (const b of binds) {
    made = made.map((e) => e.id !== b.arrow ? e : withProps(e, {
      ...(b.start ? { startBinding: { elementId: b.start, focus: 0, gap: 6 } } : {}),
      ...(b.end ? { endBinding: { elementId: b.end, focus: 0, gap: 6 } } : {}),
    }))
    for (const t of [b.start, b.end]) {
      if (!t) continue
      const base = touched.get(t) ?? scene.find((e) => e.id === t)
      if (base) touched.set(t, withProps(base, { boundElements: [...(base.boundElements ?? []), { id: b.arrow, type: 'arrow' }] }))
    }
  }
  return { made, touched }
}

function cloneAt(els: readonly ExcalidrawElement[], cx: number, cy: number) {
  const b = boundsOf(els.filter((e) => !(e.type === 'text' && e.containerId)))!
  const map = new Map(els.map((e) => [e.id, uid('lib')]))
  const dx = cx - b.x - b.w / 2, dy = cy - b.y - b.h / 2
  return els.map((e) => {
    const c = JSON.parse(JSON.stringify(e)) as Record<string, unknown> & ExcalidrawElement
    Object.assign(c, { id: map.get(e.id), x: e.x + dx, y: e.y + dy, frameId: null, seed: Math.floor(Math.random() * 2 ** 31), version: 1, versionNonce: 0, index: null })
    if (e.type === 'text' && e.containerId) Object.assign(c, { containerId: map.get(e.containerId) ?? null })
    if (e.boundElements) Object.assign(c, { boundElements: e.boundElements.filter((x) => map.has(x.id)).map((x) => ({ ...x, id: map.get(x.id)! })) })
    for (const k of ['startBinding', 'endBinding'] as const) {
      const bd = (e as unknown as Record<string, { elementId: string } | null>)[k]
      if (bd) Object.assign(c, { [k]: map.has(bd.elementId) ? { ...bd, elementId: map.get(bd.elementId) } : null })
    }
    return c as ExcalidrawElement
  })
}

// Notes are measured when they are built, so the hand-drawn font must be loaded first.
let fontReady: Promise<void> | null = null
function handFontReady() {
  fontReady ??= (async () => {
    try {
      const face = new FontFace('Excalifont', 'url(/fonts/Excalifont/Excalifont-Regular-a88b72a24fb54c9f94e3b5fdaa7481c9.woff2)', { unicodeRange: 'U+20-7e,U+a0-ff,U+2013-2014,U+2018-201e,U+2022,U+2026' })
      document.fonts.add(await face.load())
    } catch { /* falls back to Excalidraw's own loading */ }
  })()
  return fontReady
}

const isLive = (e: ExcalidrawElement) => !e.isDeleted
const countable = (e: ExcalidrawElement) => isLive(e) && e.type !== 'frame' && !(e.type === 'text' && e.containerId)

export default function CanvasPage() {
  const search = useSearch({ from: '/canvas' })
  const navigate = useNavigate()
  const theme = useResolvedTheme()
  const setAiOpen = useUi((s) => s.setAiOpen)

  const [api, setApi] = useState<ExcalidrawImperativeAPI | null>(null)
  const [elements, setElements] = useState<readonly ExcalidrawElement[]>([])
  const [sel, setSel] = useState<string[]>([])
  const [modes, setModes] = useState({ grid: true, snap: false, view: false, zoom: 1 })
  const [saved, setSaved] = useState<'Saved' | 'Saving…'>('Saved')
  const [view, setView] = useState<BoardView>('board')
  const [panel, setPanel] = useState(() => matchMedia('(min-width: 768px)').matches)
  const [tab, setTab] = useState<PanelTab>('frames')
  const [findQ, setFindQ] = useState('')
  const [exportOpen, setExportOpen] = useState(false)
  const [keysOpen, setKeysOpen] = useState(false)
  const [activeFrame, setActiveFrame] = useState<string | null>(null)
  const [meta, setMeta] = useState<Meta>(() => loadJSON<Meta>(META_KEY, { versions: [], working: null, current: 'Working Copy', libGone: [], custom: [] }))
  const findRef = useRef<HTMLInputElement>(null)
  const fileRef = useRef<HTMLInputElement>(null)
  const lastVersion = useRef(-1)
  const saveTimer = useRef<number | undefined>(undefined)

  useEffect(() => { localStorage.setItem(META_KEY, JSON.stringify(meta)) }, [meta])

  const initialData = useMemo(() => async () => {
    await handFontReady()
    const stored = loadJSON<ExcalidrawElement[] | null>(SCENE_KEY, null)
    return {
      elements: stored && stored.length ? stored : seedElements(),
      appState: { viewBackgroundColor: '#ffffff', gridModeEnabled: true, gridSize: 20, currentItemFontFamily: 5, currentItemRoughness: 1 } as Partial<AppState>,
      scrollToContent: true,
    }
  }, [])

  // ── scene → React state ──────────────────────────────────────────────────
  const onChange = useCallback((els: readonly OrderedExcalidrawElement[], app: AppState) => {
    const v = getSceneVersion(els)
    if (v !== lastVersion.current) {
      const first = lastVersion.current === -1
      lastVersion.current = v
      setElements(els)
      if (!first) {
        setSaved('Saving…')
        window.clearTimeout(saveTimer.current)
        saveTimer.current = window.setTimeout(() => {
          try { localStorage.setItem(SCENE_KEY, JSON.stringify(els.filter(isLive))) } catch { /* storage full */ }
          setSaved('Saved')
        }, 600)
      }
    }
    const ids = Object.keys(app.selectedElementIds).filter((k) => app.selectedElementIds[k])
    setSel((prev) => (prev.length === ids.length && prev.every((x, i) => x === ids[i]) ? prev : ids))
    setModes((m) => (m.grid === app.gridModeEnabled && m.snap === app.objectsSnapModeEnabled && m.view === app.viewModeEnabled && m.zoom === app.zoom.value ? m : { grid: app.gridModeEnabled, snap: app.objectsSnapModeEnabled, view: app.viewModeEnabled, zoom: app.zoom.value }))
  }, [])

  const live = useMemo(() => elements.filter(isLive), [elements])
  const frameEls = useMemo(() => live.filter((e): e is ExcalidrawFrameElement => e.type === 'frame'), [live])
  const frames: FrameRow[] = useMemo(
    () => frameEls.map((f) => ({ id: f.id, name: f.name ?? 'Frame', icon: (FRAME_META[f.id]?.icon ?? 'layers') as FrameRow['icon'], count: live.filter((e) => e.frameId === f.id && countable(e)).length })),
    [frameEls, live],
  )
  const total = useMemo(() => live.filter(countable).length, [live])
  const frameOfSel = useMemo(() => {
    if (!sel.length) return null
    const e = live.find((x) => x.id === sel[0])
    return e ? (e.type === 'frame' ? e.id : e.frameId) : null
  }, [sel, live])
  const currentFrame = frameOfSel ?? activeFrame

  // ── board actions ────────────────────────────────────────────────────────
  const goTo = useCallback((id: string, select = true) => {
    if (!api) return
    const el = api.getSceneElements().find((e) => e.id === id)
    if (!el) return
    setView('board')
    if (el.type === 'frame') setActiveFrame(id)
    if (select) api.updateScene({ appState: { selectedElementIds: { [id]: true } }, captureUpdate: CaptureUpdateAction.NEVER })
    api.scrollToContent(el, el.type === 'frame' ? { fitToViewport: true, viewportZoomFactor: 0.8, animate: true, duration: 400 } : { fitToContent: true, animate: true, duration: 400 })
  }, [api])

  const stepFrame = useCallback((d: number) => {
    if (!frames.length) return
    const i = frames.findIndex((f) => f.id === currentFrame)
    const n = frames[(i < 0 ? (d > 0 ? 0 : frames.length - 1) : (i + d + frames.length) % frames.length)]
    goTo(n.id)
  }, [frames, currentFrame, goTo])

  const fitAll = useCallback(() => {
    if (!api) return
    setActiveFrame(null)
    api.updateScene({ appState: { selectedElementIds: {} }, captureUpdate: CaptureUpdateAction.NEVER })
    api.scrollToContent(undefined, { fitToViewport: true, viewportZoomFactor: 0.9, animate: true, duration: 400 })
  }, [api])

  const removeIds = useCallback((ids: Set<string>, restore?: Map<string, ExcalidrawElement>) => {
    if (!api) return
    api.updateScene({
      elements: api.getSceneElementsIncludingDeleted().map((e) => (ids.has(e.id) ? newElementWith(e, { isDeleted: true }) : restore?.has(e.id) ? newElementWith(e, { boundElements: restore.get(e.id)!.boundElements }) : e)),
      captureUpdate: CaptureUpdateAction.IMMEDIATELY,
    })
  }, [api])

  /** Adds elements, selects and zooms to them; returns an undo for the toast. */
  const addElements = useCallback((made: ExcalidrawElement[], touched = new Map<string, ExcalidrawElement>(), selectIds?: string[]) => {
    if (!api) return () => {}
    const before = new Map<string, ExcalidrawElement>()
    const scene = api.getSceneElementsIncludingDeleted().map((e) => {
      const t = touched.get(e.id)
      if (t) before.set(e.id, e)
      return t ?? e
    })
    const pick = selectIds ?? made.filter((e) => !(e.type === 'text' && e.containerId)).map((e) => e.id)
    api.updateScene({ elements: [...scene, ...made], appState: { selectedElementIds: Object.fromEntries(pick.map((i) => [i, true])) }, captureUpdate: CaptureUpdateAction.IMMEDIATELY })
    setView('board')
    requestAnimationFrame(() => api.scrollToContent(made, { fitToContent: true, animate: true, duration: 400 }))
    const ids = new Set(made.map((e) => e.id))
    return () => removeIds(ids, before)
  }, [api, removeIds])

  const addTemplate = useCallback((id: string) => {
    if (!api) return
    const made = buildTemplateFrame(id, api.getSceneElements()) as ExcalidrawElement[]
    const fr = made.find((e) => e.type === 'frame')!
    const undo = addElements(made, undefined, [fr.id])
    setActiveFrame(fr.id)
    setTab('frames')
    notify({ title: 'Template added', sub: templateName(id), undo })
  }, [api, addElements])

  const runAi = useCallback((id: AiActionId) => {
    if (!api) return
    const action = AI_ACTIONS.find((a) => a.id === id)!
    const all = api.getSceneElements()
    const app = api.getAppState()
    const picked = all.filter((e) => app.selectedElementIds[e.id])
    if (action.needsSel && !picked.length) {
      notify({ title: 'Select something first', sub: `${action.name} works on what you select on the board.`, icon: <Info className="size-4 shrink-0 text-muted-foreground" /> })
      return
    }
    const anchorEl = picked.find((e) => e.type !== 'frame' && e.type !== 'arrow' && !(e.type === 'text' && e.containerId)) ?? null
    const r = aiResult(id, boundsOf(picked), anchorEl?.id ?? null, all)
    if ('none' in r) {
      notify({ title: r.none, sub: r.sub, icon: <Info className="size-4 shrink-0 text-muted-foreground" /> })
      return
    }
    const { made, touched } = materialize(r.sk, all)
    const undo = addElements(made, touched)
    notify({ title: r.title, sub: 'Drafted by Trodas assistant', undo, icon: <Sparkles className="size-4 shrink-0 text-violet-400" /> })
  }, [api, addElements])

  const center = useCallback(() => {
    const a = api!.getAppState()
    return { x: -a.scrollX + a.width / 2 / a.zoom.value, y: -a.scrollY + a.height / 2 / a.zoom.value }
  }, [api])

  const personal = useMemo(() => [
    ...PERSONAL_LIBRARY.filter((l) => !meta.libGone.includes(l.name)).map((l) => ({ name: l.name, shapes: l.shapes, swatch: l.swatch })),
    ...meta.custom.map((c) => ({ name: c.name, shapes: 'From the board', swatch: 'v' as Swatch })),
  ], [meta])

  const insertLib = useCallback((name: string) => {
    if (!api) return
    const c = center()
    const builtIn = PERSONAL_LIBRARY.find((l) => l.name === name)
    let made: ExcalidrawElement[]
    if (builtIn) {
      const sk = builtIn.build(0, 0)
      const els = materialize(sk, []).made
      made = cloneAt(els, c.x, c.y)
    } else {
      const custom = meta.custom.find((x) => x.name === name)
      if (!custom) return
      made = cloneAt(custom.elements, c.x, c.y)
    }
    const undo = addElements(made)
    notify({ title: 'Inserted from library', sub: `${name} · placed at the center of the board`, undo })
  }, [api, center, meta.custom, addElements])

  const removeLib = useCallback((name: string) => {
    const isCustom = meta.custom.some((c) => c.name === name)
    const prev = meta
    setMeta((m) => (isCustom ? { ...m, custom: m.custom.filter((c) => c.name !== name) } : { ...m, libGone: [...m.libGone, name] }))
    notify({ title: 'Removed from library', sub: name, undo: () => setMeta(prev) })
  }, [meta])

  const addSelToLib = useCallback(() => {
    if (!api) return
    const app = api.getAppState()
    const all = api.getSceneElements()
    const ids = new Set(Object.keys(app.selectedElementIds).filter((k) => app.selectedElementIds[k]))
    const frameIds = new Set(all.filter((e) => ids.has(e.id) && e.type === 'frame').map((e) => e.id))
    const picked = all.filter((e) => e.type !== 'frame' && (ids.has(e.id) || (e.type === 'text' && e.containerId && ids.has(e.containerId)) || (e.frameId && frameIds.has(e.frameId))))
    if (!picked.length) return
    const label = picked.find((e) => e.type === 'text') as { text?: string; originalText?: string } | undefined
    let name = (label?.originalText ?? label?.text ?? 'Selection').replace(/\s+/g, ' ').trim().slice(0, 48) || 'Selection'
    let n = 2
    while (personal.some((p) => p.name === name)) name = `${name.replace(/ \d+$/, '')} ${n++}`
    setMeta((m) => ({ ...m, custom: [...m.custom, { name, elements: JSON.parse(JSON.stringify(picked)) }] }))
    setTab('library')
    notify({ title: 'Added to library', sub: name })
  }, [api, personal])

  const snapshot = useCallback(() => (api ? (JSON.parse(JSON.stringify(api.getSceneElements())) as ExcalidrawElement[]) : []), [api])

  const saveVersion = useCallback((name: string) => {
    setMeta((m) => ({ ...m, versions: [{ name, when: `Today ${nowLabel()}`, snapshot: snapshot() }, ...m.versions.filter((v) => v.name !== name)] }))
    notify({ title: 'Version saved', sub: name })
  }, [snapshot])

  const restoreVersion = useCallback((name: string) => {
    if (!api) return
    const working = meta.current === 'Working Copy' ? snapshot() : meta.working
    const target: Snapshot | null = name === 'Working Copy' ? meta.working : (meta.versions.find((v) => v.name === name)?.snapshot ?? seedElements())
    if (!target) return
    const keep = new Set(target.map((e) => e.id))
    const gone = api.getSceneElementsIncludingDeleted().filter((e) => !keep.has(e.id)).map((e) => newElementWith(e, { isDeleted: true }))
    api.updateScene({ elements: [...(target as ExcalidrawElement[]), ...gone], appState: { selectedElementIds: {} }, captureUpdate: CaptureUpdateAction.IMMEDIATELY })
    setMeta((m) => ({ ...m, working, current: name }))
    requestAnimationFrame(() => api.scrollToContent(undefined, { fitToViewport: true, viewportZoomFactor: 0.9, animate: true }))
    notify({ title: `Restored ${name}`, sub: name === 'Working Copy' ? 'Back to your latest changes.' : 'Your working copy was saved first.' })
  }, [api, meta, snapshot])

  const versions: Version[] = useMemo(() => [
    { name: 'Working Copy', who: 'Jordan', when: 'Just now', color: ME.color, kind: 'pencil' },
    ...meta.versions.map((v) => ({ name: v.name, who: 'Jordan', when: v.when, color: ME.color, kind: 'save' as const })),
    ...SEED_VERSIONS.filter((s) => !meta.versions.some((v) => v.name === s.name)),
  ], [meta.versions])

  // ── files ────────────────────────────────────────────────────────────────
  const saveFile = useCallback(() => {
    if (!api) return
    const json = serializeAsJSON(api.getSceneElements(), api.getAppState(), api.getFiles(), 'local')
    const a = document.createElement('a')
    a.href = URL.createObjectURL(new Blob([json], { type: 'application/json' }))
    a.download = 'launch-map.excalidraw'
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
    notify({ title: 'Board saved to file', sub: 'launch-map.excalidraw' })
  }, [api])

  const openFile = useCallback(async (file: File) => {
    if (!api) return
    try {
      const prev = api.getSceneElementsIncludingDeleted()
      const data = await loadFromBlob(file, null, null)
      const keep = new Set(data.elements.map((e) => e.id))
      api.updateScene({ elements: [...data.elements, ...prev.filter((e) => !keep.has(e.id)).map((e) => newElementWith(e, { isDeleted: true }))], captureUpdate: CaptureUpdateAction.IMMEDIATELY })
      if (data.files) api.addFiles(Object.values(data.files))
      requestAnimationFrame(() => api.scrollToContent(undefined, { fitToViewport: true, viewportZoomFactor: 0.9 }))
      notify({ title: 'Board opened', sub: file.name })
    } catch {
      notify({ title: 'Could not open that file', sub: 'Pick a .excalidraw or .json board file.', icon: <Info className="size-4 shrink-0 text-red-400" /> })
    }
  }, [api])

  const clearBoard = useCallback(() => {
    if (!api) return
    const ids = new Set(api.getSceneElements().map((e) => e.id))
    if (!ids.size) return
    removeIds(ids)
    const restore = () => api.updateScene({ elements: api.getSceneElementsIncludingDeleted().map((e) => (ids.has(e.id) ? newElementWith(e, { isDeleted: false }) : e)), captureUpdate: CaptureUpdateAction.IMMEDIATELY })
    notify({ title: 'Board cleared', sub: `${ids.size} elements removed`, undo: restore })
  }, [api, removeIds])

  const setMode = useCallback((k: 'gridModeEnabled' | 'objectsSnapModeEnabled' | 'viewModeEnabled', v: boolean) => {
    api?.updateScene({ appState: { [k]: v } as Pick<AppState, typeof k>, captureUpdate: CaptureUpdateAction.NEVER })
  }, [api])

  const openFind = useCallback(() => {
    setPanel(true)
    setTab('frames')
    setView('board')
    findRef.current?.focus()
    requestAnimationFrame(() => { findRef.current?.focus(); findRef.current?.select() })
  }, [])

  // ── find on canvas ───────────────────────────────────────────────────────
  const hits = useMemo(() => {
    const q = findQ.trim().toLowerCase()
    if (!q) return []
    const names = new Map(frameEls.map((f) => [f.id, f.name ?? 'Frame']))
    return live
      .filter((e) => e.type === 'text')
      .map((e) => {
        const t = e as ExcalidrawElement & { text: string; originalText?: string; containerId: string | null }
        const host = t.containerId ? live.find((x) => x.id === t.containerId) : null
        return { id: host?.id ?? t.id, text: (t.originalText ?? t.text).replace(/\n/g, ' · '), frame: names.get((host ?? t).frameId ?? '') ?? 'Board' }
      })
      .filter((h) => h.text.toLowerCase().includes(q) || h.frame.toLowerCase().includes(q))
  }, [findQ, live, frameEls])

  useEffect(() => {
    if (!api || !findQ.trim()) return
    api.updateScene({ appState: { selectedElementIds: Object.fromEntries(hits.map((h) => [h.id, true])) }, captureUpdate: CaptureUpdateAction.NEVER })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api, hits.map((h) => h.id).join()])

  const fitted = useRef(false)
  useEffect(() => {
    if (!api || fitted.current || !elements.length) return
    fitted.current = true
    if (!search.frame && !search.template) api.scrollToContent(undefined, { fitToViewport: true, viewportZoomFactor: 0.9 })
  }, [api, elements.length, search.frame, search.template])

  // ── deep links: ?frame= and ?template= ───────────────────────────────────
  useEffect(() => {
    if (!api || (!search.frame && !search.template)) return
    const t = window.setTimeout(() => {
      if (search.frame) goTo(search.frame)
      if (search.template) addTemplate(search.template)
      navigate({ to: '/canvas', search: {}, replace: true })
    }, 250)
    return () => window.clearTimeout(t)
  }, [api, search.frame, search.template, goTo, addTemplate, navigate])

  // ── keyboard ─────────────────────────────────────────────────────────────
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      const typing = t instanceof Element && t.closest('input, textarea, [contenteditable="true"]')
      if (document.querySelector('[role="dialog"][data-open], [role="menu"]')) return
      const mod = e.ctrlKey || e.metaKey
      let hit = true
      if (mod && !e.shiftKey && e.key.toLowerCase() === 'f') openFind()
      else if (mod && e.key === '\\') setPanel((p) => !p)
      else if (mod && !e.shiftKey && e.key.toLowerCase() === 'j') setAiOpen(!useUi.getState().aiOpen)
      else if (mod && e.shiftKey && e.key.toLowerCase() === 'e') setExportOpen(true)
      else if (mod && !e.shiftKey && e.key.toLowerCase() === 's') saveFile()
      else if (mod && !e.shiftKey && e.key.toLowerCase() === 'o') fileRef.current?.click()
      else if (typing) hit = false
      else if (e.key === '?' && !mod) setKeysOpen(true)
      else if (e.key === '[' && !mod && !e.altKey) stepFrame(-1)
      else if (e.key === ']' && !mod && !e.altKey) stepFrame(1)
      else if (e.altKey && e.code === 'Digit1') setView('board')
      else if (e.altKey && e.code === 'Digit2') setView('outline')
      else hit = false
      if (hit) { e.preventDefault(); e.stopPropagation() }
    }
    const onShortcuts = () => setKeysOpen(true)
    window.addEventListener('keydown', onKey, true)
    window.addEventListener('mesh:shortcuts', onShortcuts)
    return () => { window.removeEventListener('keydown', onKey, true); window.removeEventListener('mesh:shortcuts', onShortcuts) }
  }, [openFind, saveFile, stepFrame, setAiOpen])

  const outline = useMemo(() => frameEls.map((f) => ({
    id: f.id,
    name: f.name ?? 'Frame',
    lines: live.filter((e) => e.type === 'text' && e.frameId === f.id && !live.some((a) => a.type === 'arrow' && a.id === (e as unknown as { containerId: string | null }).containerId)).map((e) => { const t = e as unknown as { text: string; originalText?: string }; return (t.originalText ?? t.text) }).map((s) => s.replace(/\n/g, ' · ')),
  })), [frameEls, live])

  const hasSel = sel.length > 0
  const frameIndex = frames.findIndex((f) => f.id === currentFrame)
  const navLabel = frameIndex >= 0 ? frames[frameIndex].name : `${frames.length} Frames`

  return (
    <PageLayout
      title="Canvas"
      sub={<>· Launch Map · {saved}</>}
      aiScope="canvas"
      scroll={false}
      share={{ title: 'Board', noun: 'Board', path: '/board/launch-map', viewOnly: modes.view, onViewOnly: (v) => setMode('viewModeEnabled', v) }}
      left={
        <>
          <div role="tablist" aria-label="Board views" className="ml-3 hidden items-center gap-0.5 rounded-lg bg-card p-0.5 ring-1 ring-foreground/10 md:flex">
            {(['board', 'outline', 'comments', 'activity'] as const).map((v) => (
              <button key={v} role="tab" aria-selected={view === v} onClick={() => setView(v)} className={cn('h-[24px] rounded-md px-2.5 text-xs font-medium capitalize', view === v ? 'bg-muted text-foreground' : 'text-muted-foreground hover:text-foreground')}>
                {v}
              </button>
            ))}
          </div>
          <Presence onGo={goTo} />
        </>
      }
      actions={
        <>
          <HeaderButton collapse onClick={() => setExportOpen(true)} title="Export image — Ctrl Shift E"><Download className="size-3.5" /><span>Export</span></HeaderButton>
          <HeaderButton aria-label="Board panel" title="Board panel — Ctrl \" aria-pressed={panel} active={panel} onClick={() => setPanel(!panel)} className="w-[30px] justify-center p-0"><PanelRight className="size-4" /></HeaderButton>
        </>
      }
      afterAi={
        panel ? (
          <BoardPanel
            tab={tab} setTab={setTab} onClose={() => setPanel(false)}
            frames={frames} total={total} active={currentFrame} onFrame={goTo} onWhole={fitAll}
            findQ={findQ} setFindQ={setFindQ} findRef={findRef} hits={hits} onHit={(id) => goTo(id)}
            lib={personal} hasSel={hasSel} onTemplate={addTemplate} onInsert={insertLib} onRemove={removeLib} onAddSel={addSelToLib}
            versions={versions} current={meta.current} onSave={saveVersion} onRestore={restoreVersion}
          />
        ) : null
      }
    >
      <div className="mesh-canvas absolute inset-0">
        <Excalidraw
          excalidrawAPI={setApi}
          initialData={initialData}
          onChange={onChange}
          theme={theme === 'dark' ? 'dark' : 'light'}
          name="Launch Map"
          UIOptions={{ canvasActions: { toggleTheme: null, export: false, saveAsImage: false, loadScene: false, saveToActiveFile: false, clearCanvas: false, changeViewBackgroundColor: true } }}
          renderTopRightUI={() => (
            <button
              className="mesh-lib-btn"
              onClick={() => { setPanel(true); setTab('library') }}
              aria-label="Library"
              title="Library"
            >
              <BookOpen size={16} />
              <span>Library</span>
            </button>
          )}
        >
          <MainMenu>
            <MainMenu.Group title="Board">
              <MainMenu.Item icon={<FolderOpen size={16} />} shortcut="Ctrl+O" onSelect={() => fileRef.current?.click()}>Open File</MainMenu.Item>
              <MainMenu.Item icon={<Save size={16} />} shortcut="Ctrl+S" onSelect={saveFile}>Save to File</MainMenu.Item>
              <MainMenu.Item icon={<Trash2 size={16} />} onSelect={clearBoard}>Clear Board</MainMenu.Item>
            </MainMenu.Group>
            <MainMenu.Separator />
            <MainMenu.Group title="AI">
              {AI_ACTIONS.map((a) => {
                const Icon = AI_ICON[a.icon]
                const off = a.needsSel && !hasSel
                return (
                  <MainMenu.Item key={a.id} icon={<Icon size={16} />} className={off ? 'mesh-off' : undefined} aria-disabled={off} title={off ? 'Select something on the board first' : undefined} onSelect={() => runAi(a.id)}>
                    {a.name}
                  </MainMenu.Item>
                )
              })}
            </MainMenu.Group>
            <MainMenu.Separator />
            <MainMenu.Item icon={<Search size={16} />} shortcut="Ctrl+F" onSelect={openFind}>Find on Canvas</MainMenu.Item>
            <MainMenu.Item icon={<Keyboard size={16} />} shortcut="?" onSelect={() => setKeysOpen(true)}>Keyboard Shortcuts</MainMenu.Item>
            <MainMenu.Separator />
            <MainMenu.DefaultItems.ChangeCanvasBackground />
          </MainMenu>
          <Footer>
            <div className="mesh-footer">
              <FooterBtn label="Previous frame — [" onClick={() => stepFrame(-1)}><ChevronLeft size={15} /></FooterBtn>
              <DropdownMenu>
                <DropdownMenuTrigger className="mesh-fbtn mesh-fnav" title="Frames">{navLabel}</DropdownMenuTrigger>
                <DropdownMenuContent side="top" align="center" className="w-[200px]">
                  <DropdownMenuGroup>
                    <DropdownMenuLabel>Frames</DropdownMenuLabel>
                    <DropdownMenuItem onClick={fitAll}>Whole Board</DropdownMenuItem>
                    {frames.map((f) => <DropdownMenuItem key={f.id} onClick={() => goTo(f.id)}>{f.name}{f.id === currentFrame && <span className="ml-auto text-xs">✓</span>}</DropdownMenuItem>)}
                  </DropdownMenuGroup>
                </DropdownMenuContent>
              </DropdownMenu>
              <FooterBtn label="Next frame — ]" onClick={() => stepFrame(1)}><ChevronRight size={15} /></FooterBtn>
              <i className="mesh-fsep" />
              <FooterBtn label="Zoom to fit — Shift 1" onClick={fitAll}><Expand size={14} /></FooterBtn>
              <FooterBtn label="Grid — Ctrl '" on={modes.grid} onClick={() => setMode('gridModeEnabled', !modes.grid)}><Grid3x3 size={14} /></FooterBtn>
              <FooterBtn label="Snap to objects — Alt S" on={modes.snap} onClick={() => setMode('objectsSnapModeEnabled', !modes.snap)}><Magnet size={14} /></FooterBtn>
              <FooterBtn label="View only — Alt R" on={modes.view} onClick={() => setMode('viewModeEnabled', !modes.view)}><Lock size={14} /></FooterBtn>
            </div>
          </Footer>
        </Excalidraw>
        {view !== 'board' && <BoardViews view={view} outline={outline} onOpen={(id) => goTo(id)} />}
      </div>
      <input ref={fileRef} type="file" accept=".excalidraw,.json,application/json" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) openFile(f); e.target.value = '' }} />
      <ExportDialog open={exportOpen} onOpenChange={setExportOpen} api={api} frames={frames.map((f) => ({ id: f.id, name: f.name }))} selectedIds={sel} />
      <ShortcutsDialog open={keysOpen} onOpenChange={setKeysOpen} />
    </PageLayout>
  )
}

function FooterBtn({ label, on, onClick, children }: { label: string; on?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger render={<button className={cn('mesh-fbtn', on && 'is-on')} aria-label={label.split(' — ')[0]} aria-pressed={on} onClick={onClick} />}>{children}</TooltipTrigger>
      <TooltipContent side="top">{label}</TooltipContent>
    </Tooltip>
  )
}

function Presence({ onGo }: { onGo: (frame: string) => void }) {
  const here = PRESENCE.filter((p) => !p.away)
  const away = PRESENCE.filter((p) => p.away)
  const row = (p: (typeof PRESENCE)[number]) => {
    const person = PEOPLE[p.id]
    return (
      <DropdownMenuItem key={p.id} onClick={() => onGo(p.frame)} className="gap-2.5 py-1.5">
        <span className="relative flex size-6 shrink-0 items-center justify-center rounded-full text-[9px] font-semibold text-white" style={{ background: person.color, opacity: p.away ? 0.6 : 1 }}>
          {person.initials}
          <i className="absolute -right-0.5 -bottom-0.5 size-2 rounded-full ring-2 ring-popover" style={{ background: p.away ? '#737373' : p.state === 'Idle' ? '#eab308' : '#22c55e' }} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[13px]">Go to {person.name}</span>
          <span className="block text-xs text-muted-foreground">{p.away ? 'Away' : `${p.state} · ${FRAME_META[p.frame].name}`}</span>
        </span>
      </DropdownMenuItem>
    )
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger aria-label="On this board, 3 here, 1 away" className="ml-auto flex items-center rounded-full p-0.5 hover:bg-muted aria-expanded:bg-muted">
        {PRESENCE.map((p, i) => (
          <span key={p.id} className="flex size-6 items-center justify-center rounded-full text-[9px] font-semibold text-white ring-2 ring-background" style={{ background: PEOPLE[p.id].color, marginLeft: i ? -6 : 0, opacity: p.away ? 0.6 : 1 }}>
            {PEOPLE[p.id].initials}
          </span>
        ))}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-[250px]">
        <DropdownMenuGroup>
          <DropdownMenuLabel>On This Board</DropdownMenuLabel>
          {here.map(row)}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel>Away</DropdownMenuLabel>
          {away.map(row)}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
