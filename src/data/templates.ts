export type TemplateKind = 'Board' | 'Doc'
export type Template = { id: string; name: string; desc: string; by: string; kind: TemplateKind; thumb: string; cats: string[] }

export const CATEGORIES = [
  { id: 'all', name: 'All templates', sub: 'Every board and doc', icon: 'grid', color: '#a78bfa', tint: 'rgba(167,139,250,.14)' },
  { id: 'brain', name: 'Brainstorming', sub: 'Ideas and clustering', icon: 'bulb', color: '#eab308', tint: 'rgba(234,179,8,.12)' },
  { id: 'meet', name: 'Meetings and workshops', sub: 'Agendas and notes', icon: 'users', color: '#38bdf8', tint: 'rgba(56,189,248,.12)' },
  { id: 'agile', name: 'Agile', sub: 'Sprints and retros', icon: 'cycle', color: '#22c55e', tint: 'rgba(34,197,94,.12)' },
  { id: 'research', name: 'Research and design', sub: 'Interviews and journeys', icon: 'scan', color: '#f87171', tint: 'rgba(248,113,113,.12)' },
  { id: 'strategy', name: 'Strategy and planning', sub: 'Briefs and roadmaps', icon: 'target', color: '#818cf8', tint: 'rgba(129,140,248,.14)' },
  { id: 'diagram', name: 'Diagramming', sub: 'Flows and processes', icon: 'flow', color: '#2dd4bf', tint: 'rgba(45,212,191,.12)' },
] as const

export const TEMPLATES: Template[] = [
  { id: 'blank-board', name: 'Blank Board', desc: 'An empty canvas with nothing on it yet.', by: 'Trodas', kind: 'Board', thumb: 'blank', cats: [] },
  { id: 'blank-doc', name: 'Blank Doc', desc: 'An empty page with nothing on it yet.', by: 'Trodas', kind: 'Doc', thumb: 'doc', cats: [] },
  { id: 'brainstorm', name: 'Brainstorm', desc: 'Gather ideas on stickies, then cluster and vote on them.', by: 'Trodas', kind: 'Board', thumb: 'sticky', cats: ['brain'] },
  { id: 'mind-map', name: 'Mind Map', desc: 'Branch one topic out into themes and details.', by: 'Trodas', kind: 'Board', thumb: 'mind', cats: ['brain', 'diagram'] },
  { id: 'workshop-agenda', name: 'Workshop Agenda', desc: 'Timebox each step of a workshop, from warm up to wrap up.', by: 'Lena', kind: 'Board', thumb: 'agenda', cats: ['meet'] },
  { id: 'retrospective', name: 'Retrospective', desc: 'What went well, what to improve, and the actions you take.', by: 'Lena', kind: 'Board', thumb: 'cols', cats: ['agile', 'meet'] },
  { id: 'kanban', name: 'Kanban Board', desc: 'Move work across To Do, Doing and Done.', by: 'Trodas', kind: 'Board', thumb: 'cols', cats: ['agile'] },
  { id: 'user-journey', name: 'User Journey Map', desc: 'Follow a user stage by stage: actions, thoughts and pains.', by: 'Eli', kind: 'Board', thumb: 'journey', cats: ['research'] },
  { id: 'flowchart', name: 'Flowchart', desc: 'Map a process with steps, decisions and outcomes.', by: 'Trodas', kind: 'Board', thumb: 'flow', cats: ['diagram'] },
  { id: 'product-roadmap', name: 'Product Roadmap', desc: 'Lay out what ships this quarter, next and later.', by: 'Kofi', kind: 'Board', thumb: 'road', cats: ['strategy'] },
  { id: 'meeting-notes', name: 'Meeting Notes', desc: 'Agenda, notes, decisions and owners in one page.', by: 'Trodas', kind: 'Doc', thumb: 'page', cats: ['meet'] },
  { id: 'product-brief', name: 'Product Brief', desc: 'The problem, the goal, the scope and how you measure it.', by: 'Kofi', kind: 'Doc', thumb: 'page', cats: ['strategy'] },
  { id: 'research-synthesis', name: 'Research Synthesis', desc: 'Turn interviews into findings, quotes and next steps.', by: 'Eli', kind: 'Doc', thumb: 'page', cats: ['research'] },
  { id: 'retro-summary', name: 'Retrospective Summary', desc: 'Write up a retro: highlights, lessons and actions.', by: 'Lena', kind: 'Doc', thumb: 'page', cats: ['agile'] },
]

const PLUS = 'width:16px;height:16px;border-radius:50%;background:var(--muted);color:var(--foreground);font:600 12px/16px Inter;text-align:center;font-style:normal'
const sq = (l: number, t: number, c: string) => `left:${l}px;top:${t}px;width:18px;height:18px;background:${c}`

// Each thumbnail is a list of absolutely positioned blocks: [css, text?]
export const THUMBS: Record<string, [string, string?][]> = {
  blank: [['inset:0', 'dots'], [`left:62px;top:34px;${PLUS}`, '+']],
  doc: [['left:34px;top:8px;width:72px;height:76px;background:var(--card);box-shadow:0 0 0 1px rgba(255,255,255,.1)'], ['left:42px;top:16px;width:30px;height:3px;background:#525252'], [`left:62px;top:38px;${PLUS}`, '+']],
  sticky: [[sq(10, 14, '#ca8a04')], [sq(32, 14, '#ca8a04')], [sq(10, 36, '#ca8a04')], [sq(32, 36, '#7c3aed')], [sq(32, 58, '#ca8a04')], [sq(90, 20, '#16a34a')], [sq(112, 20, '#16a34a')], [sq(90, 42, '#7c3aed')], [sq(112, 42, '#16a34a')]],
  mind: [
    ['left:56px;top:37px;width:28px;height:10px;border-radius:4px;background:#e5e5e5'], ['left:26px;top:22px;width:34px;height:2px;background:#eab308;transform:rotate(25deg)'], ['left:80px;top:22px;width:34px;height:2px;background:#22c55e;transform:rotate(-25deg)'],
    ['left:26px;top:60px;width:34px;height:2px;background:#a78bfa;transform:rotate(-25deg)'], ['left:80px;top:60px;width:34px;height:2px;background:#f87171;transform:rotate(25deg)'],
    ['left:8px;top:12px;width:20px;height:6px;background:#404040'], ['left:112px;top:12px;width:20px;height:6px;background:#404040'], ['left:8px;top:66px;width:20px;height:6px;background:#404040'], ['left:112px;top:66px;width:20px;height:6px;background:#404040'],
  ],
  agenda: ['#a78bfa', '#22c55e', '#eab308', '#f87171'].map((c, i) => [`left:12px;top:${12 + 16 * i}px;width:116px;height:12px;border-left:3px solid ${c};background:var(--muted)`] as [string]),
  cols: [
    ['left:10px;top:10px;width:36px;height:64px;background:#1f1f1f'], ['left:52px;top:10px;width:36px;height:64px;background:#1f1f1f'], ['left:94px;top:10px;width:36px;height:64px;background:#1f1f1f'],
    ['left:14px;top:22px;width:28px;height:10px;background:#404040'], ['left:56px;top:22px;width:28px;height:10px;background:#404040'], ['left:56px;top:36px;width:28px;height:10px;background:#404040'], ['left:98px;top:22px;width:28px;height:10px;background:#404040'],
    ['left:14px;top:14px;width:4px;height:4px;border-radius:50%;background:#22c55e'], ['left:56px;top:14px;width:4px;height:4px;border-radius:50%;background:#eab308'], ['left:98px;top:14px;width:4px;height:4px;border-radius:50%;background:#a78bfa'],
  ],
  journey: [
    ['left:10px;top:12px;width:120px;height:8px;background:#404040'], ['left:10px;top:26px;width:26px;height:14px;background:#2563eb'], ['left:42px;top:26px;width:26px;height:14px;background:#2563eb'], ['left:74px;top:26px;width:26px;height:14px;background:#2563eb'],
    ['left:106px;top:26px;width:24px;height:14px;background:#2563eb'], ['left:10px;top:46px;width:26px;height:14px;background:#ca8a04'], ['left:74px;top:46px;width:26px;height:14px;background:#ca8a04'], ['left:42px;top:66px;width:26px;height:10px;background:#dc2626'],
  ],
  flow: [
    ['left:10px;top:36px;width:26px;height:12px;border:1.5px solid #e5e5e5;border-radius:3px'], ['left:36px;top:42px;width:18px;height:1.5px;background:#e5e5e5'], ['left:58px;top:32px;width:20px;height:20px;border:1.5px solid #e5e5e5;transform:rotate(45deg)'],
    ['left:82px;top:42px;width:18px;height:1.5px;background:#e5e5e5'], ['left:102px;top:36px;width:26px;height:12px;border:1.5px solid #e5e5e5;border-radius:3px'],
  ],
  road: [['left:10px;top:12px;width:120px;height:6px;background:#404040'], ['left:10px;top:26px;width:54px;height:10px;border-radius:3px;background:#7c3aed'], ['left:40px;top:42px;width:60px;height:10px;border-radius:3px;background:#0891b2'], ['left:80px;top:58px;width:48px;height:10px;border-radius:3px;background:#16a34a']],
  page: [
    ['left:34px;top:8px;width:72px;height:76px;background:var(--card);box-shadow:0 0 0 1px rgba(255,255,255,.1)'], ['left:42px;top:16px;width:40px;height:4px;background:#d4d4d4'], ['left:42px;top:26px;width:56px;height:2px;background:#525252'], ['left:42px;top:32px;width:50px;height:2px;background:#525252'],
    ['left:42px;top:42px;width:30px;height:3px;background:#a3a3a3'], ['left:42px;top:50px;width:56px;height:2px;background:#525252'], ['left:42px;top:56px;width:44px;height:2px;background:#525252'], ['left:42px;top:64px;width:52px;height:2px;background:#525252'],
  ],
}

export function cssToStyle(css: string): Record<string, string> {
  const out: Record<string, string> = {}
  for (const part of css.split(';')) {
    const i = part.indexOf(':')
    if (i < 0) continue
    const k = part.slice(0, i).trim().replace(/-([a-z])/g, (_, c) => c.toUpperCase())
    out[k] = part.slice(i + 1).trim()
  }
  return out
}
