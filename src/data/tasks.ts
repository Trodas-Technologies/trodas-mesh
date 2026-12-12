import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { PersonId } from './people'

export type ColKey = 'backlog' | 'todo' | 'progress' | 'review' | 'done'
export type Health = 'Not started' | 'On track' | 'At risk' | 'Blocked'
export type Priority = 'Urgent' | 'High' | 'Medium' | 'Low'
export type Tag = 'Backend' | 'Content' | 'Design' | 'Frontend' | 'Launch' | 'Mobile' | 'QA' | 'Research'
export type Task = { id: number; col: ColKey; tag: Tag; link: string; health: Health; title: string; owner: PersonId; date: string; pct: number; priority: Priority; desc: string }

export const COLS: Record<ColKey, { name: string; label: string; bg: string; line: string; dot: string }> = {
  backlog: { name: '1. Backlog', label: 'Backlog', bg: 'var(--col-backlog)', line: 'rgba(255,255,255,.08)', dot: '#737373' },
  todo: { name: '2. To Do', label: 'To Do', bg: 'rgba(234,179,8,.05)', line: 'rgba(234,179,8,.25)', dot: '#eab308' },
  progress: { name: '3. In Progress', label: 'In Progress', bg: 'var(--col-progress)', line: 'rgba(255,255,255,.12)', dot: '#3b82f6' },
  review: { name: '4. In Review', label: 'In Review', bg: 'rgba(167,139,250,.06)', line: 'rgba(167,139,250,.28)', dot: '#a78bfa' },
  done: { name: '5. Done', label: 'Done', bg: 'rgba(34,197,94,.05)', line: 'rgba(34,197,94,.25)', dot: '#22c55e' },
}
export const COL_ORDER: ColKey[] = ['backlog', 'todo', 'progress', 'review', 'done']

export const TAGS: Record<Tag, [string, string, string]> = {
  Backend: ['rgba(59,130,246,.14)', 'rgba(59,130,246,.35)', '#93c5fd'],
  Content: ['rgba(234,179,8,.12)', 'rgba(234,179,8,.32)', '#fcd34d'],
  Design: ['rgba(167,139,250,.14)', 'rgba(167,139,250,.35)', '#c4b5fd'],
  Frontend: ['rgba(99,102,241,.15)', 'rgba(99,102,241,.38)', '#a5b4fc'],
  Launch: ['rgba(244,63,94,.13)', 'rgba(244,63,94,.35)', '#fda4af'],
  Mobile: ['rgba(20,184,166,.13)', 'rgba(20,184,166,.35)', '#5eead4'],
  QA: ['rgba(249,115,22,.13)', 'rgba(249,115,22,.35)', '#fdba74'],
  Research: ['rgba(34,197,94,.12)', 'rgba(34,197,94,.32)', '#86efac'],
}
export const HEALTH_COLOR: Record<Health, string> = { 'Not started': '#737373', 'On track': '#22c55e', 'At risk': '#eab308', Blocked: '#f87171' }
export const PRIORITY_COLOR: Record<Priority, string> = { Urgent: '#f87171', High: '#fb923c', Medium: '#eab308', Low: '#a1a1a1' }

// Linked items: a Launch Map frame or a document
export const LINK_DOCS: Record<string, { title: string; key: string }> = {
  'Launch plan': { title: 'Smart Invoices Launch Plan', key: 'plan' },
  'Product brief': { title: 'Smart Invoices Product Brief', key: 'brief' },
  'Crit notes': { title: 'Design Crit Meeting Notes', key: 'crit' },
  Synthesis: { title: 'Merchant Research Synthesis', key: 'research' },
  Retro: { title: 'Sprint 14 Retrospective Summary', key: 'retro' },
}
export const LINK_FRAMES: Record<string, string> = { Goals: 'goals', 'User Flow': 'flow', 'Invoice Screen': 'screen', 'Open Questions': 'questions', Decisions: 'decisions' }

const T: [ColKey, Tag, string, Health, string, PersonId, string, number, Priority, string][] = [
  ['backlog', 'Backend', 'Goals', 'Not started', 'Track invoice creation time for the 30% goal', 'sam', '2027-01-02', 12, 'Medium', 'Log how long each beta merchant takes to create an invoice today, so the 30% goal has a baseline before the beta opens.'],
  ['backlog', 'Content', 'Launch plan', 'At risk', 'Write help articles for Smart Invoices', 'priya', '2027-01-04', 60, 'Medium', 'Six articles: create, send, remind, get paid, late fees and payouts. Two are waiting on the late-fee decision.'],
  ['backlog', 'QA', 'Invoice Screen', 'Not started', 'Fix the top beta bugs before the GA build', 'ama', '2027-01-13', 5, 'High', 'Triage the beta bug list each Monday and fix the top ten before the GA build is cut.'],
  ['backlog', 'Launch', 'Launch plan', 'Not started', 'Run the go or no go review for GA', 'dan', '2027-01-18', 4, 'High', 'Book the review with every lead, with the beta numbers and the open risks on one page.'],
  ['backlog', 'Launch', 'Launch plan', 'Not started', 'Announce Smart Invoices GA to merchants', 'lena', '2027-01-19', 6, 'Medium', 'Email, in-app banner and a short video for every active merchant on GA day.'],
  ['todo', 'QA', 'Invoice Screen', 'At risk', 'Test mobile money payouts on 2G networks', 'ama', '2026-12-17', 68, 'High', 'Run payouts on three carriers over 2G and log any that time out. Two of five test phones still fail.'],
  ['todo', 'Research', 'Synthesis', 'At risk', 'Plan a beta diary study with 20 merchants', 'eli', '2026-12-18', 62, 'Medium', 'Pick 20 merchants across trades, write the prompts and book the kickoff calls.'],
  ['todo', 'Design', 'Invoice Screen', 'Not started', 'Design the invoice template settings', 'yuki', '2026-12-21', 10, 'Medium', 'Logo, colours, payment terms and a footer note, all set once and reused on every invoice.'],
  ['progress', 'Launch', 'Launch plan', 'On track', 'Invite 150 merchants to the Smart Invoices beta', 'lena', '2026-12-18', 92, 'High', 'The 150 merchants are in the beta cohort and the invite is drafted with Priya. Send it so every merchant has it well ahead of the Jan 4 start.'],
  ['progress', 'Content', 'User Flow', 'On track', 'Write copy for each automatic reminder', 'priya', '2026-12-16', 91, 'Medium', 'Each reminder says why it was sent and when the next one goes, in one short line.'],
  ['progress', 'Backend', 'User Flow', 'On track', 'Retry failed payouts automatically', 'sam', '2026-12-19', 86, 'High', 'Retry a failed payout three times over an hour, then tell the merchant what happened.'],
  ['progress', 'Mobile', 'Open Questions', 'On track', 'Shrink the invoice PDF for low-data phones', 'nana', '2026-12-19', 88, 'Medium', 'Keep a one-page invoice under 200 KB without losing the logo or the line items.'],
  ['progress', 'Frontend', 'User Flow', 'On track', 'Show merchant edits in the finance console', 'nana', '2026-12-22', 79, 'Medium', 'Finance sees every edit a merchant makes to an invoice, with who and when.'],
  ['review', 'Design', 'Crit notes', 'On track', 'Finish payment link designs with copy-to-share', 'yuki', '2026-12-15', 94, 'High', 'Final crit changes are in. Check the share sheet on small phones, then hand off.'],
  ['review', 'Launch', 'Open Questions', 'Blocked', 'Agree late-fee rules with finance', 'kofi', 'waiting', 81, 'Urgent', 'Finance wants the final say on late fees; product wants merchants to set them. Waiting on finance since Friday.'],
  ['done', 'Research', 'Synthesis', 'On track', 'Interview merchants about how they bill today', 'eli', '2026-11-25', 100, 'Medium', 'Twelve interviews done and synthesised. Chasing payment is the top pain.'],
  ['done', 'Launch', 'Product brief', 'On track', 'Write the Smart Invoices product brief', 'kofi', '2026-11-24', 100, 'High', 'Problem, goals, scope, metrics and risks, agreed with every team lead.'],
]
export const SEED_TASKS: Task[] = T.map((t, id) => ({ id, col: t[0], tag: t[1], link: t[2], health: t[3], title: t[4], owner: t[5], date: t[6], pct: t[7], priority: t[8], desc: t[9] }))

type BoardState = { tasks: Task[]; order: ColKey[]; setTasks: (t: Task[]) => void; setOrder: (o: ColKey[]) => void }
export const useBoard = create<BoardState>()(
  persist((set) => ({ tasks: SEED_TASKS, order: COL_ORDER, setTasks: (tasks) => set({ tasks }), setOrder: (order) => set({ order }) }), { name: 'trodas.projects' }),
)

// The demo's "today" matches the launch dashboard: Tue 15 Dec 2026.
export const TODAY = new Date(Date.UTC(2026, 11, 15))
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
export function dueInfo(d: string) {
  if (d === 'waiting') return { short: 'Waiting', long: 'Waiting on finance', rel: '' }
  if (!d) return { short: 'No date', long: 'No due date', rel: '' }
  const [y, m, dd] = d.split('-').map(Number)
  const t = Date.UTC(y, m - 1, dd)
  const diff = Math.round((t - TODAY.getTime()) / 864e5)
  const dt = new Date(t)
  return {
    short: diff === 0 ? 'Today' : `${MON[m - 1]} ${dd}`,
    long: `${DAY[dt.getUTCDay()]}, ${MON[m - 1]} ${dd}, ${y}`,
    rel: diff === 0 ? 'today' : diff > 0 ? `in ${diff} ${diff === 1 ? 'day' : 'days'}` : `${-diff} ${diff === -1 ? 'day' : 'days'} ago`,
  }
}
export const isoDate = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
