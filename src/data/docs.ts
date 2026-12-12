import type { JSONContent } from '@tiptap/react'
import { PEOPLE, PEOPLE_LIST, type PersonId } from './people'

// Block specs, as the design wrote them. Inline marks: **bold**, `code`, ==highlight==, [text](link), @Full Name.
type Spec =
  | ['p' | 'h1' | 'h2' | 'h3' | 'ul' | 'ol' | 'quote', string, string?]
  | ['todo', string, boolean, string?]
  | ['table', string[][]]
  | ['code', string]
  | ['hr']
  | ['toc']

export type Presence = [PersonId, boolean, string]
export type DocRecord = { id: string; title: string; when: string; people: Presence[]; content: JSONContent }

export const HIGHLIGHTS = [
  { key: 'yellow', name: 'Yellow', bg: 'rgba(234,179,8,.32)', ring: '#eab308' },
  { key: 'green', name: 'Green', bg: 'rgba(34,197,94,.28)', ring: '#22c55e' },
  { key: 'blue', name: 'Blue', bg: 'rgba(59,130,246,.32)', ring: '#3b82f6' },
  { key: 'pink', name: 'Pink', bg: 'rgba(236,72,153,.3)', ring: '#ec4899' },
  { key: 'purple', name: 'Purple', bg: 'rgba(168,85,247,.32)', ring: '#a855f7' },
] as const

const LINKS: Record<string, string> = { 'Canvas.dc.html': '/canvas', 'Projects.dc.html': '/projects' }
const NAME_RE = PEOPLE_LIST.map((p) => p.name).join('|')
const INLINE = new RegExp('(\\*\\*[^*]+\\*\\*|`[^`]+`|==[^=]+==|\\[[^\\]]+\\]\\([^)]+\\)|@(?:' + NAME_RE + '))', 'g')

function inline(md: string): JSONContent[] {
  return md.split(INLINE).filter(Boolean).map((x): JSONContent => {
    if (x.startsWith('**') && x.endsWith('**') && x.length > 4) return { type: 'text', text: x.slice(2, -2), marks: [{ type: 'bold' }] }
    if (x.startsWith('`') && x.endsWith('`') && x.length > 2) return { type: 'text', text: x.slice(1, -1), marks: [{ type: 'code' }] }
    if (x.startsWith('==') && x.endsWith('==') && x.length > 4) return { type: 'text', text: x.slice(2, -2), marks: [{ type: 'highlight', attrs: { color: HIGHLIGHTS[0].bg } }] }
    const lk = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(x)
    if (lk) return { type: 'text', text: lk[1], marks: [{ type: 'link', attrs: { href: LINKS[lk[2]] ?? lk[2] } }] }
    if (x[0] === '@') {
      const p = PEOPLE_LIST.find((q) => q.name === x.slice(1))
      if (p) return { type: 'mention', attrs: { id: p.id, label: p.name } }
    }
    return { type: 'text', text: x }
  })
}
const para = (text: string, hint?: string): JSONContent => ({ type: 'paragraph', attrs: hint ? { hint } : undefined, content: text ? inline(text) : undefined })
const cellPara = (t: string): JSONContent => ({ type: 'paragraph', content: t ? inline(t) : undefined })

export function toDoc(specs: Spec[]): JSONContent {
  const out: JSONContent[] = []
  for (const s of specs) {
    const last = out[out.length - 1]
    switch (s[0]) {
      case 'p': out.push(para(s[1], s[2])); break
      case 'h1': case 'h2': case 'h3': out.push({ type: 'heading', attrs: { level: Number(s[0][1]), hint: s[2] ?? null }, content: s[1] ? inline(s[1]) : undefined }); break
      case 'quote': out.push({ type: 'blockquote', content: [para(s[1], s[2])] }); break
      case 'ul': case 'ol': {
        const type = s[0] === 'ul' ? 'bulletList' : 'orderedList'
        const item = { type: 'listItem', content: [para(s[1], s[2])] }
        if (last?.type === type) last.content!.push(item)
        else out.push({ type, content: [item] })
        break
      }
      case 'todo': {
        const item = { type: 'taskItem', attrs: { checked: s[2] }, content: [para(s[1], s[3])] }
        if (last?.type === 'taskList') last.content!.push(item)
        else out.push({ type: 'taskList', content: [item] })
        break
      }
      case 'table':
        out.push({ type: 'table', content: s[1].map((r, ri) => ({ type: 'tableRow', content: r.map((c) => ({ type: ri === 0 ? 'tableHeader' : 'tableCell', content: [cellPara(c)] })) })) })
        break
      case 'code': out.push({ type: 'codeBlock', attrs: { language: 'json' }, content: s[1] ? [{ type: 'text', text: s[1] }] : undefined }); break
      case 'hr': out.push({ type: 'horizontalRule' }); break
      case 'toc': out.push({ type: 'toc' }); break
    }
  }
  return { type: 'doc', content: out }
}

const DOCS: Record<string, { id: string; title: string; when: string; people: Presence[]; blocks: Spec[] }> = {
  brief: {
    id: 'DOC-1', title: 'Smart Invoices Product Brief', when: '25 min ago',
    people: [['kofi', true, 'Rollout'], ['yuki', false, 'Success Metrics'], ['eli', false, 'Open Questions'], ['priya', false, 'Risks']],
    blocks: [
      ['p', 'Smart Invoices lets a merchant create, send and track invoices in the Trodas Pay app. @Kofi Boateng owns this brief; post questions in `#smart-invoices`.'],
      ['toc'],
      ['h2', 'Problem'],
      ['p', 'Merchants write invoices by hand or in a spreadsheet, then chase each one by phone. When a customer pays late, nobody knows until the end of the month, and cash runs short.'],
      ['p', 'What one merchant told @Eli Brooks in the interviews:'],
      ['quote', 'I spend Friday afternoons calling people who owe me. I would rather be fixing cars.'],
      ['h2', 'Goals'],
      ['ul', 'Cut invoice creation time per merchant by **30%**.'],
      ['ul', 'Have **60% of active merchants** using Smart Invoices within 30 days of general availability.'],
      ['h2', 'Scope'],
      ['h3', 'In Scope'],
      ['ul', 'Create an invoice from saved items and customers.'], ['ul', 'Send by link, SMS or email.'], ['ul', 'Automatic reminders before and after the due date.'], ['ul', 'Mobile money and card payouts.'], ['ul', 'A PDF that opens on low-data phones.'],
      ['h3', 'Out of Scope'],
      ['ul', 'Recurring subscriptions.'], ['ul', 'Invoices in more than one currency.'],
      ['h2', 'Success Metrics'],
      ['p', 'Creation time is measured per merchant, against the time the same merchant takes to write an invoice today.'],
      ['table', [['Metric', 'Target', 'Measured'], ['Invoice creation time per merchant', '30% less', 'Over the beta'], ['Active merchants using Smart Invoices', '60%', '30 days after GA'], ['Beta merchants', '150', 'From Mon 4 Jan']]],
      ['h2', 'Timeline'],
      ['ul', 'Beta to 150 merchants: **Mon 4 Jan 2027**'], ['ul', 'General availability: **Tue 19 Jan 2027**'],
      ['h2', 'Decisions'],
      ['p', 'Both are dated on the [Launch Map](Canvas.dc.html) with the notes behind them.'],
      ['ol', 'Line items reorder by drag.'], ['ol', 'Mobile money payouts ship in v1.'],
      ['h2', 'Risks'],
      ['ul', '**PDF size on low-data phones:** an invoice with a logo can take a minute to open on 2G.'],
      ['ul', '**Merchants distrusting auto-reminders:** research says a reminder without a reason gets switched off.'],
      ['ul', '**Finance overrides on late fees:** when finance changes a fee a merchant set, whose change wins is still open.'],
      ['p', 'All three are open, and each needs a call before the beta on 4 Jan.'],
      ['h2', 'Rollout'],
      ['p', 'Smart Invoices ships behind the `smart_invoices` flag. @Ama Mensah owns it; ask her before changing the cohort.'],
      ['code', '{\n  "flag": "smart_invoices",\n  "beta": { "merchants": 150, "opens": "2027-01-04" },\n  "generalAvailability": "2027-01-19"\n}'],
      ['h2', 'Open Questions'],
      ['todo', 'Agree the goals and the draft scope with every team lead', true],
      ['todo', 'Agree how creation time is measured with @Sam Patel', false],
      ['todo', 'Set the PDF size limit for low-data phones with @Ama Mensah and @Nana Owusu', false],
      ['todo', 'Decide how a reminder tells the merchant why, with @Priya Nair', false],
      ['todo', 'Agree whose change wins on a late-fee override with finance', false],
    ],
  },
  crit: {
    id: 'DOC-2', title: 'Design Crit Meeting Notes', when: '3 h ago',
    people: [['yuki', true, 'Notes'], ['nana', false, 'Action Items'], ['priya', false, 'Decisions']],
    blocks: [
      ['p', 'Mon 14 Dec 2026 · @Yuki Tanaka, @Kofi Boateng, @Nana Owusu, @Priya Nair, @Eli Brooks'],
      ['h2', 'Agenda'],
      ['ol', 'Payment link share sheet'], ['ol', 'Invoice list on small phones'], ['ol', 'Tax step in the invoice builder'],
      ['h2', 'Notes'],
      ['h3', 'Payment link'],
      ['p', 'The share sheet works, but copy-to-share sits below the fold on small phones. The screens are on the [Launch Map](Canvas.dc.html), in the Invoice Screen frame.'],
      ['h3', 'Invoice list'],
      ['p', '==Overdue totals need more weight than the paid total.== Paid invoices fold to the end of the list.'],
      ['h3', 'Tax step'],
      ['p', 'The tax step reads as optional; it is not. @Priya Nair will rewrite the heading.'],
      ['h2', 'Decisions'],
      ['ul', 'Copy-to-share moves above the fold.'], ['ul', 'Paid invoices fold into a **Paid** group at the end of the list.'],
      ['h2', 'Action Items'],
      ['todo', '@Yuki Tanaka moves copy-to-share above the fold in `#design-crit`', false],
      ['todo', '@Priya Nair rewrites the tax step heading', false],
      ['todo', '@Nana Owusu tests the invoice list on a 5-inch phone', true],
    ],
  },
  research: {
    id: 'DOC-3', title: 'Merchant Research Synthesis', when: 'Yesterday',
    people: [['eli', true, 'Findings'], ['lena', false, 'Quotes']],
    blocks: [
      ['p', 'Twelve interviews with merchants in retail, repairs and catering, run by @Eli Brooks in November.'],
      ['h2', 'Findings'],
      ['p', 'Chasing payment is the top pain, ahead of writing the invoice.'],
      ['table', [['Finding', 'Merchants'], ['Call customers to chase payment', '9 of 12'], ['Prefer mobile money to card', '7 of 12'], ['Turned off reminders they did not understand', '3 of 12']]],
      ['h2', 'Quotes'],
      ['quote', 'I spend Friday afternoons calling people who owe me.'],
      ['quote', 'If the app says why it sent a reminder, I will leave it on.'],
      ['h2', 'What It Means'],
      ['ul', 'Reminders must say **why** they were sent.'], ['ul', 'Mobile money ships in v1, not later.'],
      ['h2', 'Next Steps'],
      ['todo', 'Plan the beta diary study with 20 merchants, with @Lena Ortiz', false],
      ['todo', 'Share the findings at the Thursday product review', true],
    ],
  },
  retro: {
    id: 'DOC-4', title: 'Sprint 14 Retrospective Summary', when: '6 days ago',
    people: [['dan', true, 'Actions'], ['kofi', false, 'Lessons']],
    blocks: [
      ['p', 'Sprint 14 ran from 30 Nov to 11 Dec. Seven people joined the retro, run by @Dan Okoro.'],
      ['h2', 'Went Well'],
      ['ul', 'Payout retries landed two days early.'], ['ul', 'The invoice PDF dropped from **640 KB** to **210 KB**.'],
      ['h2', 'To Improve'],
      ['ul', 'Late-fee rules needed finance in the room from day one.'], ['ul', 'Reviews waited a day for QA sign-off.'],
      ['h2', 'Lessons'],
      ['quote', 'Design crits on Mondays kept handoffs short.'],
      ['h2', 'Actions'],
      ['todo', '@Kofi Boateng books finance for the late-fee call', false],
      ['todo', '@Dan Okoro adds a beta readiness check to standup', true],
      ['todo', '@Ama Mensah pairs with backend on payout QA', false],
    ],
  },
  plan: {
    id: 'DOC-5', title: 'Smart Invoices Launch Plan', when: '8 Dec',
    people: [['dan', true, 'Milestones'], ['lena', false, 'Checklist'], ['ama', false, 'Risks']],
    blocks: [
      ['p', 'Everything between today and GA on **Tue 19 Jan 2027**, owned by @Dan Okoro. Tasks live on the [Q4 Launch Board](Projects.dc.html).'],
      ['toc'],
      ['h2', 'Milestones'],
      ['table', [['Milestone', 'Date', 'Owner'], ['Beta opens to 150 merchants', 'Mon 4 Jan', 'Lena Ortiz'], ['Go or no go review', 'Mon 18 Jan', 'Dan Okoro'], ['General availability', 'Tue 19 Jan', 'Dan Okoro']]],
      ['h2', 'Checklist'],
      ['todo', 'Help articles published', false], ['todo', 'Beta invites sent', false], ['todo', 'Payouts tested on 2G networks', false], ['todo', 'Announcement email approved', false], ['todo', 'Late-fee rules agreed with finance', false],
      ['h2', 'Risks'],
      ['ul', 'Finance has not signed off the late-fee rules. ==This blocks the invoice builder.=='],
      ['hr'],
      ['p', 'Questions go to `#smart-invoices-launch`.'],
    ],
  },
}

export const DOC_ORDER = ['brief', 'crit', 'research', 'retro', 'plan']
export const SEED_DOCS: Record<string, DocRecord> = Object.fromEntries(
  Object.entries(DOCS).map(([k, d]) => [k, { id: d.id, title: d.title, when: d.when, people: d.people, content: toDoc(d.blocks) }]),
)

export const DOC_TEMPLATES: Record<string, { name: string; title: string; content: JSONContent }> = {
  meeting: { name: 'Meeting Notes', title: 'Untitled Meeting Notes', content: toDoc([['p', '', 'Date · Type @ to mention someone'], ['h2', 'Agenda'], ['ol', '', 'First topic'], ['h2', 'Notes'], ['p', '', 'What was said, and by whom'], ['h2', 'Decisions'], ['ul', '', 'What the group agreed'], ['h2', 'Action Items'], ['todo', '', false, 'Owner and next step']]) },
  brief: { name: 'Product Brief', title: 'Untitled Product Brief', content: toDoc([['p', '', 'One line on what this is, and who owns it'], ['h2', 'Problem'], ['p', '', 'Who has the problem, and what it costs them'], ['h2', 'Goals'], ['ul', '', 'A goal you can measure'], ['h2', 'Scope'], ['ul', '', 'What is in, and what is out'], ['h2', 'Success Metrics'], ['table', [['Metric', 'Target', 'Measured'], ['', '', '']]], ['h2', 'Open Questions'], ['todo', '', false, 'A question that needs an owner']]) },
  research: { name: 'Research Synthesis', title: 'Untitled Research Synthesis', content: toDoc([['p', '', 'Who you talked to, and when'], ['h2', 'Findings'], ['ul', '', 'What you heard, and how often'], ['h2', 'Quotes'], ['quote', '', 'A line in their words'], ['h2', 'Next Steps'], ['todo', '', false, 'What happens next']]) },
  retro: { name: 'Retrospective Summary', title: 'Untitled Retrospective Summary', content: toDoc([['p', '', 'Sprint dates, and who joined'], ['h2', 'Went Well'], ['ul', '', 'Something to keep'], ['h2', 'To Improve'], ['ul', '', 'Something to change'], ['h2', 'Actions'], ['todo', '', false, 'Owner and next step']]) },
}
// Template gallery ids → doc template keys
export const TEMPLATE_IDS: Record<string, string> = { 'blank-doc': 'blank', 'meeting-notes': 'meeting', 'product-brief': 'brief', 'research-synthesis': 'research', 'retro-summary': 'retro' }
export const BLANK_DOC: JSONContent = { type: 'doc', content: [{ type: 'paragraph' }] }

export const personName = (id: PersonId) => PEOPLE[id].name
