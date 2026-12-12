export type AiScope = 'home' | 'projects' | 'documents' | 'templates' | 'canvas'
export type SourceKind = 'board' | 'doc' | 'task'
export type Source = { name: string; where: string; kind: SourceKind; used: boolean }
export type Answer = { q: string; lead: string; points: [string, string][]; tail: string; sources: Source[] }

const S = (name: string, where: string, kind: SourceKind, used = true): Source => ({ name, where, kind, used })

export const ANSWERS: Record<string, Answer> = {
  blocking: {
    q: 'What is blocking the beta?',
    lead: 'One task blocks the beta outright, and two more could slip past Mon 4 Jan.',
    points: [['Blocked:', 'Agree late-fee rules with finance (Kofi Boateng). Waiting on finance since Fri 11 Dec.'], ['At risk:', 'Test mobile money payouts on 2G networks (Ama Mensah), due Thu 17 Dec.'], ['At risk:', 'Plan a beta diary study with 20 merchants (Lena Ortiz), due Fri 18 Dec.']],
    tail: 'Nudging finance on late fees unblocks the Invoice Builder project.',
    sources: [S('Q4 Launch Board', 'Tasks', 'task'), S('Agree late-fee rules with finance', 'Task', 'task'), S('Smart Invoices Launch Plan', 'Doc', 'doc'), S('Launch Map', 'Board', 'board', false)],
  },
  week: {
    q: 'Summarize this week’s due tasks',
    lead: 'Five tasks are due this week, and one is due today.',
    points: [['Today:', 'finish payment link designs (Yuki Tanaka), 94% done.'], ['Wed 16 Dec:', 'write copy for each automatic reminder (Sam Patel).'], ['Thu 17 Dec:', 'test mobile money payouts on 2G networks (Ama Mensah).'], ['Fri 18 Dec:', 'plan a beta diary study, and invite 150 merchants (Lena Ortiz).']],
    tail: 'Payouts testing is the one most likely to move.',
    sources: [S('Q4 Launch Board', 'Tasks', 'task'), S('Smart Invoices Launch Plan', 'Doc', 'doc'), S('Design Crit Meeting Notes', 'Doc', 'doc', false), S('Launch Map', 'Board', 'board')],
  },
  risk: {
    q: 'Which projects are at risk, and why?',
    lead: 'Two projects are at risk and one is blocked.',
    points: [['Invoice Builder:', 'blocked on late-fee rules from finance.'], ['Mobile Money Payouts:', '2G testing found retries timing out at 30 seconds.'], ['Beta Program:', 'only 12 of 20 diary-study merchants have said yes.']],
    tail: 'Payment Links and Reminder Flows are on track for the beta.',
    sources: [S('Q4 Launch Board', 'Tasks', 'task'), S('Smart Invoices Product Brief', 'Doc', 'doc'), S('Beta Research Plan', 'Doc', 'doc'), S('Launch Map', 'Board', 'board', false)],
  },
  overdue: {
    q: 'Which cards are overdue?',
    lead: 'No card is overdue yet. One is due today and four more fall due this week.',
    points: [['Due today:', 'Payment Link Designs, In Review, Yuki Tanaka.'], ['Due Wed:', 'Reminder Copy, In Progress, Sam Patel.'], ['Due Thu:', 'Payouts on 2G, In Progress, Ama Mensah.']],
    tail: 'Late-fee rules has no date while it waits on finance.',
    sources: [S('Q4 Launch Board', 'Tasks', 'task'), S('Payment Link Designs', 'Task', 'task'), S('Smart Invoices Launch Plan', 'Doc', 'doc'), S('Launch Map', 'Board', 'board', false)],
  },
  owners: {
    q: 'Who has the most open cards?',
    lead: 'Ama Mensah and Lena Ortiz each own three open cards.',
    points: [['Ama Mensah:', 'payouts QA, payout retries, and the finance console.'], ['Lena Ortiz:', 'diary study, beta invites, and help articles.'], ['Kofi Boateng:', 'late-fee rules and creation-time tracking.']],
    tail: 'Dan Okoro’s GA cards start after the beta.',
    sources: [S('Q4 Launch Board', 'Tasks', 'task'), S('Team directory', 'Workspace', 'task'), S('Smart Invoices Launch Plan', 'Doc', 'doc'), S('Design Crit Meeting Notes', 'Doc', 'doc', false)],
  },
  open: {
    q: 'What is still open in this doc?',
    lead: 'Four of the five open questions are still open.',
    points: [['Creation time:', 'how it is measured, with Sam Patel.'], ['PDF size:', 'the limit for low-data phones, with Ama Mensah and Nana Owusu.'], ['Reminders:', 'how a reminder tells the merchant why, with Priya Nair.'], ['Late fees:', 'whose change wins on an override, with finance.']],
    tail: 'The late-fee question also blocks a task on the Q4 Launch Board.',
    sources: [S('Smart Invoices Product Brief', 'Doc', 'doc'), S('Q4 Launch Board', 'Tasks', 'task'), S('Design Crit Meeting Notes', 'Doc', 'doc', false)],
  },
  sum: {
    q: 'Summarize this doc in three lines',
    lead: 'Smart Invoices lets merchants create, send and track invoices in Trodas Pay.',
    points: [['Why:', 'merchants chase late payments by phone and find out at month end.'], ['Goal:', '30% less creation time, and 60% of active merchants within 30 days of GA.'], ['When:', 'beta to 150 merchants on Mon 4 Jan, GA on Tue 19 Jan.']],
    tail: 'Three risks and four questions are still open.',
    sources: [S('Smart Invoices Product Brief', 'Doc', 'doc'), S('Merchant Research Synthesis', 'Doc', 'doc', false)],
  },
  dates: {
    q: 'Which dates does this doc depend on?',
    lead: 'Two dates drive the brief, and both are on the launch plan.',
    points: [['Mon 4 Jan 2027:', 'beta opens to 150 merchants.'], ['Tue 19 Jan 2027:', 'general availability.'], ['Before the beta:', 'a call on each of the three risks.']],
    tail: 'The go or no go review is on Mon 18 Jan.',
    sources: [S('Smart Invoices Product Brief', 'Doc', 'doc'), S('Smart Invoices Launch Plan', 'Doc', 'doc'), S('Q4 Launch Board', 'Tasks', 'task', false)],
  },
  retro: {
    q: 'Which template fits a sprint retro?',
    lead: 'Use two: one for the session, one for the write-up.',
    points: [['Retrospective (board):', 'went well, to improve, and actions, on stickies.'], ['Retrospective Summary (doc):', 'highlights, lessons and owners, for people who missed it.'], ['Last time:', 'Sprint 14 used both, and the summary links the board.']],
    tail: 'Both sit under Agile in the categories.',
    sources: [S('Retrospective', 'Board template', 'board'), S('Retrospective Summary', 'Doc template', 'doc'), S('Sprint 14 Retrospective Summary', 'Doc', 'doc', false)],
  },
  kick: {
    q: 'What should I use for the beta kickoff?',
    lead: 'Start with Workshop Agenda, then write it up in Meeting Notes.',
    points: [['Workshop Agenda:', 'timeboxed steps, from warm up to wrap up.'], ['Meeting Notes:', 'agenda, decisions and action items with owners.'], ['Launch plan:', 'link the notes from the Smart Invoices Launch Plan.']],
    tail: 'The beta opens on Mon 4 Jan.',
    sources: [S('Workshop Agenda', 'Board template', 'board'), S('Meeting Notes', 'Doc template', 'doc'), S('Smart Invoices Launch Plan', 'Doc', 'doc', false)],
  },
  team: {
    q: 'Which templates did my team make?',
    lead: 'Four people made five of the 14 templates.',
    points: [['Lena Ortiz:', 'Workshop Agenda, Retrospective and Retrospective Summary.'], ['Eli Brooks:', 'User Journey Map and Research Synthesis.'], ['Kofi Boateng:', 'Product Roadmap and Product Brief.']],
    tail: 'Trodas made the rest.',
    sources: [S('Templates', 'Gallery', 'board')],
  },
  frames: {
    q: 'What is still open on the Launch Map?',
    lead: 'Four questions sit in the Open Questions frame, and one blocks a task.',
    points: [['Finance override:', 'who wins when finance changes a fee a merchant set (Kofi).'], ['Reminders:', 'can a merchant turn one off, and still see why it was sent (Priya).'], ['PDF size:', 'the limit for low-data phones (Nana).'], ['Line items:', 'whether drag to reorder ships in v1 (Yuki).']],
    tail: 'The finance override question blocks “Agree late-fee rules with finance”.',
    sources: [S('Launch Map', 'Board', 'board'), S('Q4 Launch Board', 'Tasks', 'task'), S('Design Crit Meeting Notes', 'Doc', 'doc', false)],
  },
  decided: {
    q: 'What has the team decided so far?',
    lead: 'Three decisions are dated on the board.',
    points: [['Line items:', 'reorder by drag (Yuki, 7 Dec).'], ['Beta size:', '150 merchants from Mon 4 Jan.'], ['Payouts:', 'mobile money payouts ship in v1 (Ama).']],
    tail: 'All three are also in the Product Brief.',
    sources: [S('Launch Map', 'Board', 'board'), S('Smart Invoices Product Brief', 'Doc', 'doc')],
  },
  flowgap: {
    q: 'Where does the invoice flow lose merchants?',
    lead: 'The flow breaks at the network check, before the invoice is sent.',
    points: [['No signal:', 'the invoice is saved offline, but the merchant is not told it is waiting.'], ['Preview:', 'the PDF is too heavy for 2G, so previews time out.'], ['Send:', 'there is no copy-to-share fallback when SMS fails.']],
    tail: 'The red note in User Flow says the same: merchants miss queued invoices.',
    sources: [S('Launch Map', 'Board', 'board'), S('Merchant Research Synthesis', 'Doc', 'doc'), S('Q4 Launch Board', 'Tasks', 'task', false)],
  },
  custom: {
    q: '',
    lead: 'Here is what the launch workspace says about that.',
    points: [['Board:', 'the Launch Map frames the work as goals, flow, screens and open questions.'], ['Tasks:', '17 cards, 2 done, 1 blocked, beta on Mon 4 Jan.'], ['Docs:', 'the Product Brief holds 3 open questions.']],
    tail: 'Ask about a project, person or date for a closer answer.',
    sources: [S('Q4 Launch Board', 'Tasks', 'task'), S('Smart Invoices Product Brief', 'Doc', 'doc'), S('Launch Map', 'Board', 'board'), S('Beta Research Plan', 'Doc', 'doc', false)],
  },
}

export const SCOPE: Record<AiScope, { intro: string; keys: string[] }> = {
  home: { intro: 'Ask about the Smart Invoices launch', keys: ['blocking', 'week', 'risk'] },
  projects: { intro: 'Ask about the Q4 Launch Board', keys: ['overdue', 'blocking', 'owners'] },
  documents: { intro: 'Ask about this doc', keys: ['open', 'sum', 'dates'] },
  templates: { intro: 'Ask about templates', keys: ['retro', 'kick', 'team'] },
  canvas: { intro: 'Ask about the Launch Map', keys: ['frames', 'decided', 'flowgap'] },
}
