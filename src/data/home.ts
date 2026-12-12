export type Health = 'ns' | 'ar' | 'ot' | 'bl'
export const HEALTH: Record<Health, { label: string; color: string; w: number; so: number }> = {
  ns: { label: 'Not started', color: '#737373', w: 2.5, so: 0.45 },
  ar: { label: 'At risk', color: '#eab308', w: 2, so: 0.9 },
  ot: { label: 'On track', color: '#22c55e', w: 1.5, so: 0.6 },
  bl: { label: 'Blocked', color: '#f87171', w: 2, so: 0.9 },
}

// name, work left %, health, tag, time left to due, due date
export const RUNWAY: [string, number, Health, string, string, string][] = [
  ['Go or no go', 96, 'ns', 'Launch', 'Due in 34d', 'Mon 18 Jan'], ['Beta bugs', 95, 'ns', 'QA', 'Due in 29d', 'Wed 13 Jan'], ['GA announcement', 94, 'ns', 'Launch', 'Due in 35d', 'Tue 19 Jan'],
  ['Template settings', 90, 'ns', 'Design', 'Due in 6d', 'Mon 21 Dec'], ['Creation time', 88, 'ns', 'Backend', 'Due in 18d', 'Sat 2 Jan'], ['Help articles', 40, 'ar', 'Content', 'Due in 20d', 'Mon 4 Jan'],
  ['Diary study', 38, 'ar', 'Research', 'Due in 3d', 'Fri 18 Dec'], ['Payouts QA', 32, 'ar', 'QA', 'Due in 2d', 'Thu 17 Dec'], ['Finance console', 21, 'ot', 'Frontend', 'Due in 7d', 'Tue 22 Dec'],
  ['Late-fee rules', 19, 'bl', 'Launch', 'Waiting on finance', '—'], ['Payout retries', 14, 'ot', 'Backend', 'Due in 4d', 'Sat 19 Dec'], ['PDF size', 12, 'ot', 'Mobile', 'Due in 4d', 'Sat 19 Dec'],
  ['Reminder copy', 9, 'ot', 'Content', 'Due in 1d', 'Wed 16 Dec'], ['Beta invites', 8, 'ot', 'Launch', 'Due in 3d', 'Fri 18 Dec'], ['Payment links', 6, 'ot', 'Design', 'Due today', 'Tue 15 Dec'],
]
export const DUE_Y = [416, 384, 448, 256, 320, 352, 128, 96, 288, 480, 192, 224, 64, 160, 32]
export const MS_Y = [448, 416, 480, 32, 64, 96, 128, 160, 192, 224, 256, 288, 320, 352, 384]
// label, health, work left, runway index
export const DUE_R: [string, Health, number, number][] = [['Today', 'ot', 6, 14], ['1d', 'ot', 9, 12], ['2d', 'ar', 32, 7], ['3d', 'ar', 38, 6], ['3d', 'ot', 8, 13], ['4d', 'ot', 14, 10], ['4d', 'ot', 12, 11], ['6d', 'ns', 90, 3], ['7d', 'ot', 21, 8], ['18d', 'ns', 88, 4], ['20d', 'ar', 40, 5], ['29d', 'ns', 95, 1], ['34d', 'ns', 96, 0], ['35d', 'ns', 94, 2], ['Waiting', 'bl', 19, 9]]
export const MS_R: [string, Health, number, number][] = [['20d', 'ns', 90, 3], ['20d', 'ns', 88, 4], ['20d', 'ar', 40, 5], ['20d', 'ar', 38, 6], ['20d', 'ar', 32, 7], ['20d', 'ot', 21, 8], ['20d', 'bl', 19, 9], ['20d', 'ot', 14, 10], ['20d', 'ot', 12, 11], ['20d', 'ot', 9, 12], ['20d', 'ot', 8, 13], ['20d', 'ot', 6, 14], ['35d', 'ns', 95, 1], ['35d', 'ns', 96, 0], ['35d', 'ns', 94, 2]]

export const WEEK = ['Mon 14 Dec', 'Tue 15 Dec', 'Wed 16 Dec', 'Thu 17 Dec', 'Fri 18 Dec', 'Sat 19 Dec', 'Sun 20 Dec']

export type Project = { name: string; sub: string; icon: string; tone: string; lead: string; pct: number; due: string; open: number; status: string; statusTone: string; week: Record<number, [string, string]> }

export const PROJECTS: Project[] = [
  { name: 'Invoice Builder', sub: 'Line items and tax rules', icon: 'receipt', tone: 'red', lead: 'kofi', pct: 80, due: 'Due Dec 22', open: 2, status: 'Blocked', statusTone: 'red', week: {} },
  { name: 'Mobile Money Payouts', sub: 'Payouts on slow networks', icon: 'wallet', tone: 'yellow', lead: 'ama', pct: 55, due: 'Due Dec 17', open: 3, status: 'At risk', statusTone: 'yellow', week: { 3: ['Test mobile money payouts on 2G networks', '#eab308'] } },
  { name: 'Beta Program', sub: '150 merchants, a diary study', icon: 'flask', tone: 'yellow', lead: 'lena', pct: 57, due: 'Due Dec 18', open: 4, status: 'At risk', statusTone: 'yellow', week: { 4: ['Plan a beta diary study; invite 150 merchants', '#eab308'] } },
  { name: 'Payment Links', sub: 'Share a link, get paid', icon: 'link', tone: 'green', lead: 'yuki', pct: 98, due: 'Due today', open: 1, status: 'On track', statusTone: 'green', week: { 1: ['Finish payment link designs', '#22c55e'] } },
  { name: 'Reminder Flows', sub: 'Reminders that say why', icon: 'bell', tone: 'green', lead: 'sam', pct: 89, due: 'Due Dec 16', open: 2, status: 'On track', statusTone: 'green', week: { 2: ['Write copy for each automatic reminder', '#22c55e'] } },
  { name: 'GA Launch', sub: 'Bug fixes, review, announce', icon: 'rocket', tone: 'violet', lead: 'dan', pct: 5, due: 'Due Jan 19', open: 3, status: 'Not started', statusTone: 'violet', week: {} },
]

export type QueueItem = { title: string; sub: string; verb: string; done: string; icon: string; color: string; toast: string; toastSub: string }
export const QUEUE: QueueItem[] = [
  { title: '1 blocked task', sub: 'late-fee rules with finance', verb: 'Nudge', done: 'Nudged', icon: 'alert', color: '#f87171', toast: 'Finance nudged', toastSub: 'Kofi will hear back on late-fee rules' },
  { title: '1 due today', sub: 'payment link designs', verb: 'Check', done: 'Checked', icon: 'calclock', color: '#eab308', toast: 'Payment links checked', toastSub: 'Yuki is on track for today' },
  { title: '3 open questions', sub: 'Smart Invoices Product Brief', verb: 'Answer', done: 'Answered', icon: 'msg', color: '#a78bfa', toast: 'Questions answered', toastSub: '3 answers added to the Product Brief' },
  { title: 'Beta invite draft', sub: '150 merchants, Lena with Priya', verb: 'Approve', done: 'Approved', icon: 'mail', color: '#22c55e', toast: 'Beta invite approved', toastSub: 'Sends to 150 merchants on Mon 4 Jan' },
  { title: '3 crit actions', sub: 'Design Crit Meeting Notes', verb: 'Assign', done: 'Assigned', icon: 'clip', color: 'var(--foreground)', toast: 'Crit actions assigned', toastSub: 'Yuki, Sam and Ama each have one' },
  { title: '4 checklist items', sub: 'Smart Invoices Launch Plan', verb: 'Review', done: 'Reviewed', icon: 'clip', color: '#22c55e', toast: 'Checklist reviewed', toastSub: '4 items marked in the Launch Plan' },
]
