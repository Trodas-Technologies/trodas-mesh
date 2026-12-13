import { useMemo, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { LayoutGrid, Lightbulb, RefreshCw, ScanSearch, Search, Target, Users, Workflow } from 'lucide-react'
import { PageLayout } from '@/components/shell/PageLayout'
import { HeaderButton } from '@/components/shell/HeaderButton'
import { Pill } from '@/components/shell/Badge'
import { CATEGORIES, TEMPLATES, THUMBS, cssToStyle, type Template } from '@/data/templates'
import { useUi } from '@/lib/store'
import { cn } from '@/lib/utils'

const CAT_ICON = { grid: LayoutGrid, bulb: Lightbulb, users: Users, cycle: RefreshCw, scan: ScanSearch, target: Target, flow: Workflow }

export function Thumb({ kind, className }: { kind: string; className?: string }) {
  return (
    <span aria-hidden className={cn('relative block h-[84px] w-[140px] shrink-0 overflow-hidden rounded-lg bg-[#0f0f0f] ring-1 ring-foreground/10', className)}>
      {THUMBS[kind].map(([css, text], i) => (
        <i
          key={i}
          className={cn('absolute block', text === 'dots' && 'bg-[radial-gradient(rgba(255,255,255,.22)_1px,transparent_1.5px)] bg-[length:10px_10px]')}
          style={cssToStyle(css)}
        >
          {text && text !== 'dots' ? text : null}
        </i>
      ))}
    </span>
  )
}

export function templateLink(t: Template) {
  return t.kind === 'Doc'
    ? ({ to: '/documents', search: { template: t.id } } as const)
    : ({ to: '/canvas', search: { template: t.id } } as const)
}

export function TemplatesPage() {
  const [cat, setCat] = useState('all')
  const [q, setQ] = useState('')
  const openSettings = useUi((s) => s.openSettings)

  const list = useMemo(() => {
    const query = q.trim().toLowerCase()
    const catName = (id: string) => CATEGORIES.find((c) => c.id === id)?.name ?? ''
    return TEMPLATES.filter(
      (t) => (cat === 'all' || t.cats.includes(cat)) && (!query || `${t.name} ${t.desc} ${t.kind} ${t.cats.map(catName).join(' ')}`.toLowerCase().includes(query)),
    )
  }, [cat, q])

  return (
    <PageLayout
      title="Templates"
      aiScope="templates"
      share={{ title: 'Templates', noun: 'Templates', path: '/templates' }}
      actions={
        <HeaderButton variant="primary" onClick={() => openSettings('billing')}>
          Upgrade
          <span className="inline-flex h-[18px] items-center rounded-md bg-green-600 px-1.5 text-[10.5px] font-medium text-white max-sm:hidden">Now</span>
        </HeaderButton>
      }
    >
      <div className="flex flex-wrap items-start gap-3 p-3 md:gap-4 md:p-4">
        <aside aria-label="Categories" className="-mx-3 flex w-[calc(100%+24px)] gap-1.5 overflow-x-auto px-3 pb-1 md:-mx-4 md:w-[calc(100%+32px)] md:px-4 [scrollbar-width:none] lg:mx-0 lg:w-auto lg:max-w-[320px] lg:flex-[1_1_260px] lg:flex-col lg:gap-0.5 lg:overflow-visible lg:px-0 lg:pb-0" role="radiogroup">
          <div className="px-2 pt-1 pb-2 text-xs font-medium text-muted-foreground max-lg:hidden">Categories</div>
          {CATEGORIES.map((c) => {
            const Icon = CAT_ICON[c.icon]
            return (
              <button
                key={c.id}
                role="radio"
                aria-checked={cat === c.id}
                onClick={() => setCat(c.id)}
                className={cn(
                  'flex shrink-0 items-center gap-2.5 rounded-[10px] p-2 text-left hover:bg-foreground/5 max-lg:gap-2 max-lg:py-1.5 max-lg:pr-3 max-lg:pl-1.5 max-lg:ring-1 max-lg:ring-foreground/10',
                  cat === c.id && 'bg-foreground/5 max-lg:bg-foreground/10 max-lg:ring-foreground/25',
                )}
              >
                <span className="flex size-[30px] shrink-0 items-center justify-center rounded-lg ring-1 ring-foreground/8 max-lg:size-6 max-lg:rounded-md" style={{ background: c.tint, color: c.color }}><Icon className="size-4 max-lg:size-3.5" /></span>
                <span><span className="block text-[13px] font-medium whitespace-nowrap">{c.name}</span><span className="block text-xs text-muted-foreground max-lg:hidden">{c.sub}</span></span>
              </button>
            )
          })}
        </aside>

        <section aria-label="Template list" className="flex min-w-0 flex-[999_1_100%] flex-col gap-2.5 lg:flex-[999_1_560px]">
          <label className="flex h-9 items-center gap-2 rounded-lg bg-card px-2.5 text-muted-foreground ring-1 ring-foreground/10 focus-within:ring-ring">
            <Search className="size-3.5" />
            <span className="sr-only">Search templates</span>
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search boards, docs or categories..." className="flex-1 bg-transparent text-[13px] text-foreground outline-none" />
          </label>
          {list.map((t) => (
            <Link
              key={t.id}
              {...templateLink(t)}
              aria-label={(t.kind === 'Doc' ? 'Create a doc from ' : 'Add to the board: ') + t.name}
              className="flex items-center gap-4 rounded-xl bg-card p-2 ring-1 ring-foreground/10 hover:bg-[#1f1f1f] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-muted-foreground"
            >
              <Thumb kind={t.thumb} />
              <span className="flex min-w-0 flex-1 flex-col gap-1.5">
                <span className="flex items-center justify-between gap-2"><span className="font-semibold">{t.name}</span><Pill>{t.by}</Pill></span>
                <span className="text-[13px] text-muted-foreground">{t.desc}</span>
                <span><Pill tone={t.kind === 'Doc' ? 'violet' : 'neutral'}>{t.kind}</Pill></span>
              </span>
            </Link>
          ))}
          {list.length === 0 && <div className="rounded-xl px-4 py-12 text-center text-muted-foreground ring-1 ring-foreground/10">No templates match. Try another word or category.</div>}
          <div className="pt-2 pb-4 text-center text-xs text-muted-foreground">{list.length === 1 ? '1 template' : list.length + ' templates'}</div>
        </section>
      </div>
    </PageLayout>
  )
}
