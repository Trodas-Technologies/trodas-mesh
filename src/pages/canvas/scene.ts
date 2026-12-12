import { convertToExcalidrawElements } from '@excalidraw/excalidraw'
import type { ExcalidrawElementSkeleton } from '@excalidraw/excalidraw/data/transform'
import type { ExcalidrawElement } from '@excalidraw/excalidraw/element/types'

// Excalidraw's own palette. In dark theme the canvas inverts it into the deep
// amber / navy / maroon notes the design shows.
export const SWATCH = {
  a: { bg: '#ffec99', stroke: '#f08c00' },
  b: { bg: '#a5d8ff', stroke: '#1971c2' },
  r: { bg: '#ffc9c9', stroke: '#e03131' },
  v: { bg: '#d0bfff', stroke: '#6741d9' },
  g: { bg: '#b2f2bb', stroke: '#2f9e44' },
  n: { bg: '#e9ecef', stroke: '#868e96' },
  o: { bg: 'transparent', stroke: '#1e1e1e' },
} as const
export type Swatch = keyof typeof SWATCH

type Sk = ExcalidrawElementSkeleton
let seq = 0
export const uid = (p = 'el') => `${p}-${Date.now().toString(36)}-${(seq++).toString(36)}`

export function note(id: string, x: number, y: number, w: number, h: number, c: Swatch, text: string, fontSize = 20): Sk {
  return {
    type: 'rectangle', id, x, y, width: w, height: h,
    backgroundColor: SWATCH[c].bg, strokeColor: SWATCH[c].stroke, fillStyle: 'solid', strokeWidth: 1, roughness: 1,
    roundness: { type: 3 },
    label: { text, fontSize, strokeColor: '#1e1e1e' },
  } as Sk
}
const box = (id: string, x: number, y: number, w: number, h: number, text: string): Sk => note(id, x, y, w, h, 'o', text, 20)
const diamond = (id: string, x: number, y: number, w: number, h: number, text: string): Sk =>
  ({ type: 'diamond', id, x, y, width: w, height: h, strokeColor: '#1e1e1e', backgroundColor: 'transparent', strokeWidth: 1, roughness: 1, label: { text, fontSize: 20 } }) as Sk
const text = (id: string, x: number, y: number, t: string, fontSize = 16, color = '#868e96'): Sk => ({ type: 'text', id, x, y, text: t, fontSize, strokeColor: color }) as Sk
export function arrow(id: string, from: string, to: string, x: number, y: number, w: number, h: number, opts: { label?: string; dashed?: boolean; color?: string } = {}): Sk {
  return {
    type: 'arrow', id, x, y, width: w, height: h, points: [[0, 0], [w, h]],
    strokeColor: opts.color ?? '#1e1e1e', strokeWidth: 1, roughness: 1, strokeStyle: opts.dashed ? 'dashed' : 'solid',
    start: { id: from }, end: { id: to },
    ...(opts.label ? { label: { text: opts.label, fontSize: 16 } } : {}),
  } as Sk
}
const frame = (id: string, name: string, x: number, y: number, w: number, h: number, children: string[]): Sk =>
  ({ type: 'frame', id, name, x, y, width: w, height: h, children }) as Sk

// ── The Launch Map board ────────────────────────────────────────────────────
export type FrameId = 'goals' | 'flow' | 'screen' | 'questions' | 'decisions'
export const FRAME_META: Record<string, { name: string; icon: string }> = {
  goals: { name: 'Goals', icon: 'target' },
  flow: { name: 'User Flow', icon: 'flow' },
  screen: { name: 'Invoice Screen', icon: 'phone' },
  questions: { name: 'Open Questions', icon: 'msg' },
  decisions: { name: 'Decisions', icon: 'flag' },
}

const O = 100 // keep frames off x/y 0, which the converter treats as "unset"

export function seedSkeleton(): Sk[] {
  const G = { x: O, y: O }, F = { x: O + 480, y: O }, S = { x: O, y: O + 640 }, Q = { x: O + 780, y: O + 640 }, D = { x: O + 1460, y: O + 640 }
  return [
    note('g1', G.x + 36, G.y + 44, 324, 108, 'a', 'Merchants chase invoices by hand'),
    note('g2', G.x + 36, G.y + 184, 324, 108, 'b', 'Goal: 30% less time to create an invoice'),
    note('g3', G.x + 36, G.y + 324, 324, 128, 'b', 'Adoption: 60% of merchants by 30 days after GA'),
    frame('goals', 'Goals', G.x, G.y, 400, 500, ['g1', 'g2', 'g3']),

    box('f-start', F.x + 40, F.y + 80, 192, 72, 'Start invoice'),
    box('f-items', F.x + 304, F.y + 80, 192, 72, 'Add items'),
    diamond('f-tax', F.x + 560, F.y + 56, 200, 120, 'Tax set?'),
    box('f-preview', F.x + 840, F.y + 80, 184, 72, 'Preview'),
    box('f-send', F.x + 1096, F.y + 80, 144, 72, 'Send'),
    box('f-rules', F.x + 566, F.y + 300, 188, 72, 'Tax rules'),
    note('f1', F.x + 40, F.y + 280, 260, 104, 'r', 'Merchants miss silent late fees'),
    text('f-cap', F.x + 40, F.y + 480, 'Merchant app, Smart Invoices beta'),
    arrow('f-a1', 'f-start', 'f-items', F.x + 236, F.y + 116, 64, 0),
    arrow('f-a2', 'f-items', 'f-tax', F.x + 500, F.y + 116, 56, 0),
    arrow('f-a3', 'f-tax', 'f-preview', F.x + 764, F.y + 116, 72, 0, { label: 'Yes' }),
    arrow('f-a4', 'f-preview', 'f-send', F.x + 1028, F.y + 116, 64, 0),
    arrow('f-a5', 'f-tax', 'f-rules', F.x + 660, F.y + 180, 0, 116, { label: 'No' }),
    arrow('f-a6', 'f-rules', 'f-preview', F.x + 758, F.y + 336, 170, -180),
    frame('flow', 'User Flow', F.x, F.y, 1280, 540, ['f-start', 'f-items', 'f-tax', 'f-preview', 'f-send', 'f-rules', 'f1', 'f-cap', 'f-a1', 'f-a2', 'f-a3', 'f-a4', 'f-a5', 'f-a6']),

    { type: 'rectangle', id: 'i-phone', x: S.x + 32, y: S.y + 32, width: 224, height: 432, strokeColor: '#1e1e1e', backgroundColor: 'transparent', strokeWidth: 2, roughness: 0, roundness: { type: 3 } } as Sk,
    text('i-title', S.x + 52, S.y + 60, "Today's invoices", 18, '#1e1e1e'),
    { type: 'rectangle', id: 'i-row1', x: S.x + 52, y: S.y + 104, width: 184, height: 44, strokeColor: '#ced4da', backgroundColor: '#f1f3f5', fillStyle: 'solid', roughness: 0, roundness: { type: 3 } } as Sk,
    { type: 'rectangle', id: 'i-row2', x: S.x + 52, y: S.y + 160, width: 184, height: 44, strokeColor: '#ced4da', backgroundColor: '#f1f3f5', fillStyle: 'solid', roughness: 0, roundness: { type: 3 } } as Sk,
    { type: 'rectangle', id: 'i-row3', x: S.x + 52, y: S.y + 216, width: 184, height: 44, strokeColor: '#ffc9c9', backgroundColor: '#fff5f5', fillStyle: 'solid', roughness: 0, roundness: { type: 3 } } as Sk,
    { type: 'rectangle', id: 'i-send', x: S.x + 52, y: S.y + 396, width: 184, height: 44, strokeColor: '#1e1e1e', backgroundColor: '#1e1e1e', fillStyle: 'solid', roughness: 0, roundness: { type: 3 }, label: { text: 'Send invoice', fontSize: 16, strokeColor: '#ffffff' } } as Sk,
    note('i1', S.x + 292, S.y + 40, 372, 92, 'a', 'Show paid and unpaid at a glance'),
    note('i2', S.x + 292, S.y + 156, 372, 92, 'b', 'Paid invoices fold to the end'),
    note('i3', S.x + 292, S.y + 272, 372, 92, 'r', 'Overdue totals are easy to miss'),
    { type: 'ellipse', id: 'i-more', x: S.x + 292, y: S.y + 388, width: 64, height: 40, strokeColor: '#868e96', backgroundColor: '#e9ecef', fillStyle: 'solid', roughness: 0, label: { text: '+3', fontSize: 16 } } as Sk,
    frame('screen', 'Invoice Screen', S.x, S.y, 700, 500, ['i-phone', 'i-title', 'i-row1', 'i-row2', 'i-row3', 'i-send', 'i1', 'i2', 'i3', 'i-more']),

    note('q1', Q.x + 32, Q.y + 36, 256, 132, 'a', 'Finance override wins?\nKofi'),
    note('q2', Q.x + 312, Q.y + 36, 256, 132, 'a', 'Undo a reminder in one tap?\nYuki'),
    note('q3', Q.x + 32, Q.y + 200, 256, 132, 'b', 'Will merchants trust auto-reminders?\nEli'),
    note('q4', Q.x + 312, Q.y + 200, 256, 132, 'v', 'PDF fits low-data phones?\nAma'),
    frame('questions', 'Open Questions', Q.x, Q.y, 600, 380, ['q1', 'q2', 'q3', 'q4']),

    note('d1', D.x + 28, D.y + 36, 284, 116, 'g', 'Line items reorder by drag\nYuki, Fri'),
    note('d2', D.x + 28, D.y + 172, 284, 116, 'g', 'Beta: 150 merchants from Mon 4 Jan'),
    note('d3', D.x + 28, D.y + 308, 284, 116, 'g', 'Mobile money payouts ship in v1\nAma'),
    frame('decisions', 'Decisions', D.x, D.y, 340, 460, ['d1', 'd2', 'd3']),
  ]
}

export function seedElements() {
  return convertToExcalidrawElements(seedSkeleton(), { regenerateIds: false })
}

// ── Board templates (added to the board as a new frame) ────────────────────
type Bounds = { x: number; y: number }

const TEMPLATE_BUILDERS: Record<string, { name: string; build: (o: Bounds, p: string) => { sk: Sk[]; children: string[]; w: number; h: number } }> = {
  'blank-board': { name: 'Blank Board', build: () => ({ sk: [], children: [], w: 800, h: 500 }) },
  brainstorm: {
    name: 'Brainstorm',
    build: (o, p) => {
      const t = ['How might we get paid faster?', 'Quick win', 'Bold bet', 'Wild idea', 'Borrow from another team', 'Fix one pain']
      const sk = t.map((s, i) => note(`${p}-${i}`, o.x + 40 + (i % 3) * 360, o.y + 44 + Math.floor(i / 3) * 144, 320, 108, i === 0 ? 'v' : 'a', s))
      return { sk, children: sk.map((s) => s.id!), w: 1120, h: 340 }
    },
  },
  'mind-map': {
    name: 'Mind Map',
    build: (o, p) => {
      const c = note(`${p}-c`, o.x + 380, o.y + 200, 240, 80, 'n', 'Smart Invoices')
      const br: [string, Swatch, number, number][] = [['Reminders', 'a', 60, 60], ['Payouts', 'g', 700, 60], ['Tax rules', 'v', 60, 340], ['Late fees', 'r', 700, 340]]
      const sk: Sk[] = [c]
      br.forEach(([t, col, x, y], i) => {
        sk.push(note(`${p}-${i}`, o.x + x, o.y + y, 220, 80, col, t))
        const left = x < 380, top = y < 200
        const sx = o.x + (left ? 372 : 628), sy = o.y + (top ? 196 : 284)
        const ex = o.x + x + (left ? 228 : -8), ey = o.y + y + (top ? 88 : -8)
        sk.push(arrow(`${p}-l${i}`, `${p}-c`, `${p}-${i}`, sx, sy, ex - sx, ey - sy))
      })
      return { sk, children: sk.map((s) => s.id!), w: 1000, h: 480 }
    },
  },
  'workshop-agenda': {
    name: 'Workshop Agenda',
    build: (o, p) => {
      const rows: [string, Swatch][] = [['Warm up · 10 min', 'v'], ['Share findings · 20 min', 'g'], ['Ideate · 25 min', 'a'], ['Wrap up and owners · 15 min', 'r']]
      const sk = rows.map(([t, c], i) => note(`${p}-${i}`, o.x + 40, o.y + 44 + i * 104, 640, 84, c, t))
      return { sk, children: sk.map((s) => s.id!), w: 720, h: 480 }
    },
  },
  retrospective: {
    name: 'Retrospective',
    build: (o, p) => columns(o, p, [['What went well', 'g', ['Beta invites went out on time']], ['What to improve', 'a', ['Late-fee rules took too long']], ['Actions', 'v', ['Agree owners before kickoff']]]),
  },
  kanban: {
    name: 'Kanban Board',
    build: (o, p) => columns(o, p, [['To Do', 'n', ['Draft help articles']], ['Doing', 'a', ['Payout retries']], ['Done', 'g', ['Payment link designs']]]),
  },
  'user-journey': {
    name: 'User Journey Map',
    build: (o, p) => {
      const stages = ['Create', 'Send', 'Remind', 'Get paid']
      const sk: Sk[] = []
      stages.forEach((s, i) => {
        sk.push(note(`${p}-s${i}`, o.x + 40 + i * 260, o.y + 44, 230, 60, 'b', s))
        sk.push(note(`${p}-a${i}`, o.x + 40 + i * 260, o.y + 128, 230, 90, 'a', ['Adds line items', 'Shares a link', 'Reminder goes out', 'Mobile money lands'][i], 18))
      })
      sk.push(note(`${p}-pain`, o.x + 300, o.y + 244, 230, 90, 'r', 'Pain: unclear why a reminder was sent', 18))
      return { sk, children: sk.map((s) => s.id!), w: 1100, h: 380 }
    },
  },
  flowchart: {
    name: 'Flowchart',
    build: (o, p) => {
      const sk: Sk[] = [
        box(`${p}-1`, o.x + 40, o.y + 80, 180, 72, 'Start'),
        diamond(`${p}-2`, o.x + 300, o.y + 56, 200, 120, 'Decision?'),
        box(`${p}-3`, o.x + 580, o.y + 80, 180, 72, 'Outcome'),
      ]
      sk.push(arrow(`${p}-a1`, `${p}-1`, `${p}-2`, o.x + 224, o.y + 116, 72, 0), arrow(`${p}-a2`, `${p}-2`, `${p}-3`, o.x + 504, o.y + 116, 72, 0, { label: 'Yes' }))
      return { sk, children: sk.map((s) => s.id!), w: 800, h: 240 }
    },
  },
  'product-roadmap': {
    name: 'Product Roadmap',
    build: (o, p) => {
      const sk: Sk[] = [
        text(`${p}-h1`, o.x + 40, o.y + 40, 'Now', 20, '#1e1e1e'), text(`${p}-h2`, o.x + 380, o.y + 40, 'Next', 20, '#1e1e1e'), text(`${p}-h3`, o.x + 720, o.y + 40, 'Later', 20, '#1e1e1e'),
        note(`${p}-1`, o.x + 40, o.y + 84, 300, 72, 'v', 'Smart Invoices beta'),
        note(`${p}-2`, o.x + 380, o.y + 84, 300, 72, 'b', 'Mobile money payouts'),
        note(`${p}-3`, o.x + 720, o.y + 84, 300, 72, 'g', 'Installment plans'),
      ]
      return { sk, children: sk.map((s) => s.id!), w: 1060, h: 200 }
    },
  },
}

function columns(o: Bounds, p: string, cols: [string, Swatch, string[]][]) {
  const sk: Sk[] = []
  cols.forEach(([title, c, cards], i) => {
    const x = o.x + 40 + i * 340
    sk.push({ type: 'rectangle', id: `${p}-col${i}`, x, y: o.y + 40, width: 310, height: 360, strokeColor: '#ced4da', backgroundColor: '#f8f9fa', fillStyle: 'solid', roughness: 0, roundness: { type: 3 } } as Sk)
    sk.push(text(`${p}-t${i}`, x + 20, o.y + 60, title, 20, '#1e1e1e'))
    cards.forEach((t, k) => sk.push(note(`${p}-c${i}${k}`, x + 20, o.y + 104 + k * 104, 270, 84, c, t, 18)))
  })
  return { sk, children: sk.map((s) => s.id!), w: 40 + cols.length * 340, h: 440 }
}

export const BOARD_TEMPLATE_IDS = Object.keys(TEMPLATE_BUILDERS)
export function templateName(id: string) {
  return TEMPLATE_BUILDERS[id]?.name ?? 'Brainstorm'
}

export function buildTemplateFrame(id: string, existing: readonly ExcalidrawElement[]) {
  const t = TEMPLATE_BUILDERS[id] ?? TEMPLATE_BUILDERS.brainstorm
  const live = existing.filter((e) => !e.isDeleted)
  const maxY = live.reduce((m, e) => Math.max(m, e.y + e.height), O)
  const o = { x: O, y: maxY + 160 }
  const p = uid('tpl')
  const { sk, children, w, h } = t.build(o, p)
  const fid = p + '-frame'
  // a blank frame needs a child for the converter to keep its size
  return convertToExcalidrawElements([...sk, frame(fid, t.name, o.x, o.y, w, h, children)], { regenerateIds: false })
}

// ── Personal library ───────────────────────────────────────────────────────
export type LibItem = { name: string; shapes: string; swatch: Swatch; build: (x: number, y: number) => Sk[] }
export const PERSONAL_LIBRARY: LibItem[] = [
  { name: 'Idea', shapes: '1 shape', swatch: 'a', build: (x, y) => [note(uid('lib'), x, y, 240, 100, 'a', 'Idea')] },
  { name: 'Note', shapes: '1 shape', swatch: 'b', build: (x, y) => [note(uid('lib'), x, y, 240, 100, 'b', 'Note')] },
  { name: 'Finding', shapes: '1 shape', swatch: 'g', build: (x, y) => [note(uid('lib'), x, y, 240, 100, 'g', 'Finding')] },
  { name: 'Question', shapes: '1 shape', swatch: 'v', build: (x, y) => [note(uid('lib'), x, y, 240, 100, 'v', 'Question?')] },
  { name: 'Task', shapes: '1 shape', swatch: 'n', build: (x, y) => [note(uid('lib'), x, y, 260, 72, 'n', '☐ Task')] },
  {
    name: 'Decision', shapes: '2 shapes', swatch: 'g',
    build: (x, y) => {
      const id = uid('lib')
      return [note(id, x, y, 260, 100, 'g', 'Decision'), text(id + '-by', x, y + 112, 'Owner, date', 16)]
    },
  },
  {
    name: 'Phone Screen', shapes: '2 shapes', swatch: 'o',
    build: (x, y) => {
      const id = uid('lib')
      return [
        { type: 'rectangle', id, x, y, width: 220, height: 420, strokeColor: '#1e1e1e', backgroundColor: 'transparent', strokeWidth: 2, roughness: 0, roundness: { type: 3 } } as Sk,
        text(id + '-t', x + 20, y + 24, 'Screen title', 18, '#1e1e1e'),
      ]
    },
  },
]

// ── AI actions ─────────────────────────────────────────────────────────────
export type AiActionId = 'generate' | 'expand' | 'followup' | 'tasks' | 'summarize' | 'relations' | 'connections' | 'research'
export const AI_ACTIONS: { id: AiActionId; name: string; icon: string; needsSel: boolean }[] = [
  { id: 'generate', name: 'Generate Idea', icon: 'bulb', needsSel: true },
  { id: 'expand', name: 'Expand Idea', icon: 'expand', needsSel: true },
  { id: 'followup', name: 'Follow-up Questions', icon: 'msg', needsSel: true },
  { id: 'tasks', name: 'Convert to Tasks', icon: 'tasks', needsSel: true },
  { id: 'summarize', name: 'Summarize Selection', icon: 'summary', needsSel: true },
  { id: 'relations', name: 'Find Relationships', icon: 'link', needsSel: true },
  { id: 'connections', name: 'Suggest Connections', icon: 'arrow', needsSel: false },
  { id: 'research', name: 'Research Summary', icon: 'search', needsSel: false },
]

type Box = { x: number; y: number; w: number; h: number }
export function boundsOf(els: readonly ExcalidrawElement[]): Box | null {
  if (!els.length) return null
  const x = Math.min(...els.map((e) => e.x)), y = Math.min(...els.map((e) => e.y))
  return { x, y, w: Math.max(...els.map((e) => e.x + e.width)) - x, h: Math.max(...els.map((e) => e.y + e.height)) - y }
}

/** Returns the skeletons to add for an AI action, or a reason when nothing is added. */
export function aiResult(id: AiActionId, sel: Box | null, anchorId: string | null, all: readonly ExcalidrawElement[]): { sk: Sk[]; title: string } | { none: string; sub: string } {
  const has = (eid: string) => all.some((e) => e.id === eid && !e.isDeleted)
  const p = uid('ai')
  const b = sel ?? { x: 0, y: 0, w: 0, h: 0 }
  const row = (texts: string[], c: Swatch, y: number, size = 18) => texts.map((t, i) => note(`${p}-${i}`, b.x + i * 280, y, 260, 92, c, t, size))
  const link = (sk: Sk[]) => anchorId ? sk.map((s, i) => arrow(`${p}-l${i}`, anchorId, s.id!, b.x + b.w / 2, b.y, (s.x as number) + 130 - b.x - b.w / 2, (s.y as number) + 92 - b.y, { dashed: true, color: '#6741d9' })) : []
  switch (id) {
    case 'generate': {
      const sk = ['Pay by phone number', 'Split one invoice into installments', 'Thank-you note after payment'].map((t, i) => note(`${p}-${i}`, b.x + b.w + 80, b.y + i * 112, 280, 92, 'a', t, 18))
      return { sk, title: '3 ideas drafted' }
    }
    case 'expand': {
      const sk = row(['Remind before the due date', 'Show why a reminder was sent', 'Let merchants pause reminders'], 'b', b.y + b.h + 100)
      return { sk: [...sk, ...(anchorId ? sk.map((s, i) => arrow(`${p}-l${i}`, anchorId, s.id!, b.x + b.w / 2, b.y + b.h, (s.x as number) + 130 - b.x - b.w / 2, (s.y as number) - b.y - b.h, { dashed: true, color: '#1971c2' })) : [])], title: 'Idea expanded into 3 notes' }
    }
    case 'followup': {
      const sk = row(['Who sets the late fee?', 'What if a payout fails twice?', 'Can a customer dispute a line?'], 'v', b.y - 200)
      return { sk: [...sk, ...link(sk)], title: '3 questions added' }
    }
    case 'tasks': {
      const sk = ['☐ Agree late-fee owner', '☐ Set the payout retry limit', '☐ Write dispute flow copy'].map((t, i) => note(`${p}-${i}`, b.x + b.w + 80, b.y + i * 88, 300, 72, 'n', t, 18))
      return { sk, title: '3 tasks drafted' }
    }
    case 'summarize':
      return { sk: [note(`${p}-s`, b.x + b.w + 80, b.y, 340, 170, 'b', 'Summary\n4 open questions, 3 owners\nTrust in auto-reminders is the risk\nPDF size needs a limit', 18)], title: 'Summary drafted' }
    case 'relations':
      return { none: 'No new relationships', sub: 'Nothing here relates closely enough to link.' }
    case 'connections': {
      const pairs: [string, string, string][] = [['f-rules', 'd1', 'informs'], ['i3', 'q4', 'raises'], ['g2', 'i1', 'sums up']]
      const live = pairs.filter(([a, c]) => has(a) && has(c))
      if (!live.length) return { none: 'No new connections', sub: 'The notes these would join are no longer on the board.' }
      const at = (eid: string) => all.find((e) => e.id === eid)!
      const sk = live.map(([a, c, label], i) => {
        const A = at(a), C = at(c)
        const ax = A.x + A.width / 2, ay = A.y + A.height, cx = C.x + C.width / 2, cy = C.y
        return arrow(`${p}-${i}`, a, c, ax, ay, cx - ax, cy - ay, { dashed: true, label, color: '#6741d9' })
      })
      return { sk, title: `${sk.length} connection${sk.length > 1 ? 's' : ''} suggested` }
    }
    case 'research': {
      const right = all.filter((e) => !e.isDeleted).reduce((m, e) => Math.max(m, e.x + e.width), 0)
      return {
        sk: [note(`${p}-r`, right + 120, O + 640, 380, 240, 'b', 'Research summary\nOne tap beats hand-made invoices\nGoal: 30% less time per invoice\n4 open Qs, 3 decisions\nNext: settle the late-fee owner', 18)],
        title: 'Research summary added',
      }
    }
  }
}
