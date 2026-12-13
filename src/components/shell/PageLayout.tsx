import type { ReactNode } from 'react'
import { Sparkles } from 'lucide-react'
import type { AiScope } from '@/data/ai'
import { AskAiPanel } from '@/components/ai/AskAiPanel'
import { useUi } from '@/lib/store'
import { HeaderButton } from './HeaderButton'
import { MobileNav } from './MobileNav'
import { SharePopover } from './SharePopover'
import { cn } from '@/lib/utils'

type Props = {
  title: ReactNode
  sub?: ReactNode
  left?: ReactNode
  actions?: ReactNode
  share?: { title: string; noun: string; path: string; viewOnly?: boolean; onViewOnly?: (v: boolean) => void }
  aiScope: AiScope
  children: ReactNode
  scroll?: boolean
  afterAi?: ReactNode
  bodyClassName?: string
}

export function PageLayout({ title, sub, left, actions, share, aiScope, children, scroll = true, afterAi, bodyClassName }: Props) {
  const aiOpen = useUi((s) => s.aiOpen)
  const setAiOpen = useUi((s) => s.setAiOpen)
  return (
    <div className="flex h-dvh min-w-0 flex-1 flex-col">
      <header className="z-20 flex h-12 shrink-0 items-center gap-1.5 border-b border-border bg-background px-3 md:gap-2 md:px-4">
        <MobileNav />
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <h1 className="truncate text-sm font-semibold">{title}</h1>
          {sub && <span className="truncate text-xs text-muted-foreground/70 max-sm:hidden">{sub}</span>}
          {left}
        </div>
        <HeaderButton collapse aria-pressed={aiOpen} active={aiOpen} onClick={() => setAiOpen(!aiOpen)}>
          <Sparkles className="size-3.5" />
          <span>Ask AI</span>
        </HeaderButton>
        {share && <SharePopover {...share} />}
        {actions}
      </header>
      <div className="relative flex min-h-0 flex-1">
        <div className={cn('relative min-w-0 flex-1', scroll ? 'overflow-auto' : 'overflow-hidden', bodyClassName)}>{children}</div>
        {afterAi}
        {aiOpen && <AskAiPanel scope={aiScope} />}
      </div>
    </div>
  )
}
