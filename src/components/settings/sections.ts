import { Building, CreditCard, SlidersHorizontal, User, Users } from 'lucide-react'
import type { SettingsSection } from '@/lib/store'

export type Row =
  | { k: 'photo'; id: string; label: string; help: string; mark: string; swatch: string; ink: string; round: boolean }
  | { k: 'text'; id: string; label: string; help: string; v: string; prefix?: string; suffix?: string; badge?: string; ph?: string }
  | { k: 'area'; id: string; label: string; help: string; v: string }
  | { k: 'select'; id: string; label: string; help: string; v: string; opts: string[]; cur?: string }
  | { k: 'switch'; id: string; label: string; help: string; on: boolean }
  | { k: 'head'; label: string }

const TZ = ['GMT+0 · Accra', 'GMT+1 · Lagos', 'GMT+0 · London', 'GMT−5 · New York', 'GMT+9 · Tokyo']

export const SECTIONS: Record<SettingsSection, { title: string; sub: string; icon: typeof User; rows: Row[] }> = {
  profile: {
    title: 'Profile', sub: 'How you appear to teammates.', icon: User, rows: [
      { k: 'photo', id: 'photo', label: 'Photo', help: 'Shown on boards, docs and comments.', mark: 'JH', swatch: '#9333ea', ink: '#fafafa', round: true },
      { k: 'text', id: 'name', label: 'Full Name', help: 'Your first and last name.', v: 'Jordan Hale' },
      { k: 'text', id: 'email', label: 'Email', help: 'Where invites and summaries go.', v: 'jordan.hale@trodas.app', badge: 'Verified' },
      { k: 'text', id: 'user', label: 'Username', help: 'Teammates mention you with this.', v: 'jordan', prefix: '@' },
      { k: 'head', label: 'Public Details' },
      { k: 'select', id: 'role', label: 'Role', help: 'Shown next to your name.', v: 'Product Lead', opts: ['Product Lead', 'Product Designer', 'Engineer', 'Researcher', 'Marketing'] },
      { k: 'select', id: 'tz', label: 'Time zone', help: 'Teammates see your local time.', v: 'GMT+0 · Accra', opts: TZ },
      { k: 'text', id: 'web', label: 'Website', help: 'A link on your profile card.', v: 'trodas.app/jordan', prefix: 'https://' },
      { k: 'area', id: 'bio', label: 'Bio', help: 'A line or two about your work.', v: 'Leads Smart Invoices for Trodas Pay. Ask me about the beta.' },
    ],
  },
  workspace: {
    title: 'Workspace', sub: 'Brand, links, channel and sharing.', icon: Building, rows: [
      { k: 'photo', id: 'logo', label: 'Logo', help: 'Square, at least 128 px.', mark: 'T', swatch: '#fafafa', ink: '#0a0a0a', round: false },
      { k: 'text', id: 'wsname', label: 'Name', help: 'The name teammates see.', v: 'Trodas Technologies' },
      { k: 'text', id: 'url', label: 'URL', help: 'Where your workspace lives.', v: 'trodas', prefix: 'mesh.', suffix: '.app' },
      { k: 'text', id: 'chan', label: 'Chat Channel', help: 'Board and doc updates post here.', v: 'smart-invoices-launch', prefix: '#' },
      { k: 'select', id: 'land', label: 'Default Landing View', help: 'Where people land after sign-in.', v: 'Home', opts: ['Home', 'Canvas', 'Projects', 'Documents'] },
      { k: 'switch', id: 'linkshare', label: 'Link Sharing', help: 'Anyone in the workspace can open shared links.', on: true },
    ],
  },
  team: {
    title: 'Team', sub: 'Joining, invites and member roles.', icon: Users, rows: [
      { k: 'text', id: 'domain', label: 'Approved Domain', help: 'People with this email domain can join.', v: 'trodas.app', prefix: '@' },
      { k: 'select', id: 'drole', label: 'Default Role', help: 'Given to new members.', v: 'Editor', opts: ['Admin', 'Editor', 'Commenter', 'Viewer'] },
      { k: 'switch', id: 'joinreq', label: 'Join Requests', help: 'An admin approves people outside the domain.', on: true },
      { k: 'switch', id: 'invites', label: 'Member Invites', help: 'Members can invite teammates.', on: true },
      { k: 'select', id: 'dteam', label: 'Default Team', help: 'New members join this team.', v: 'Product', opts: ['Product', 'Design', 'Engineering', 'Marketing', 'Finance'] },
    ],
  },
  billing: {
    title: 'Billing', sub: 'Plan, invoices and AI credits.', icon: CreditCard, rows: [
      { k: 'select', id: 'plan', label: 'Plan', help: '10 seats, billed to Trodas Technologies.', v: 'Business', cur: 'Business', opts: ['Free', 'Pro', 'Business', 'Enterprise'] },
      { k: 'text', id: 'bemail', label: 'Billing Email', help: 'Invoices and receipts go here.', v: 'finance@trodas.app' },
      { k: 'text', id: 'legal', label: 'Legal Name', help: 'Shown on invoices.', v: 'Trodas Technologies Ltd.' },
      { k: 'text', id: 'tax', label: 'Tax ID', help: 'VAT or TIN, shown on invoices.', v: 'C0012345678' },
      { k: 'text', id: 'po', label: 'Purchase Order', help: 'Optional reference on each invoice.', v: '', ph: 'PO-2027-' },
      { k: 'select', id: 'credits', label: 'AI Credits', help: 'Shared across the workspace.', v: '500 credits a month', opts: ['250 credits a month', '500 credits a month', '1,000 credits a month', '2,500 credits a month'] },
      { k: 'select', id: 'cycle', label: 'Billing Cycle', help: 'Annual saves two months.', v: 'Annual', opts: ['Monthly', 'Annual'] },
      { k: 'switch', id: 'seats', label: 'Seat Approval', help: 'An admin approves new paid seats.', on: true },
    ],
  },
  preferences: {
    title: 'Preferences', sub: 'Display, boards, language and summary.', icon: SlidersHorizontal, rows: [
      { k: 'select', id: 'theme', label: 'Theme', help: 'Follows your system by default.', v: 'System', opts: ['System', 'Light', 'Dark'] },
      { k: 'switch', id: 'picker', label: 'Template Picker', help: 'Show templates when you start a board or doc.', on: true },
      { k: 'select', id: 'lang', label: 'Language', help: 'For menus, dates and numbers.', v: 'English (US)', opts: ['English (US)', 'English (UK)', 'Français', 'Español', 'Deutsch'] },
      { k: 'select', id: 'ptz', label: 'Time Zone', help: 'Due dates and reminders use it.', v: 'GMT+0 · Accra', opts: TZ },
      { k: 'select', id: 'boardbg', label: 'Board Background', help: 'The grid new boards start with.', v: 'Line grid', opts: ['Line grid', 'Dot grid', 'Plain'] },
      { k: 'select', id: 'summary', label: 'Activity Summary', help: 'A digest of what changed on your boards.', v: 'Weekday mornings', opts: ['Weekday mornings', 'Daily', 'Weekly', 'Off'] },
    ],
  },
}
