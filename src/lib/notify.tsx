import { toast } from 'sonner'
import { CircleCheck, X } from 'lucide-react'
import type { ReactNode } from 'react'

type NotifyOptions = { title: string; sub?: string; undo?: () => void; icon?: ReactNode; duration?: number }

export function notify({ title, sub, undo, icon, duration = 6000 }: NotifyOptions) {
  return toast.custom(
    (id) => (
      <div role="status" className="flex w-[330px] max-w-[calc(100vw-32px)] items-center gap-2.5 rounded-xl bg-popover p-3 text-popover-foreground shadow-[0_12px_32px_rgba(0,0,0,.45)] ring-1 ring-foreground/10">
        {icon ?? <CircleCheck className="size-4 shrink-0 text-green-500" />}
        <span className="min-w-0 flex-1 text-[13px]">
          <b className="block font-semibold">{title}</b>
          {sub && <span className="text-xs text-muted-foreground">{sub}</span>}
        </span>
        {undo && (
          <button
            className="h-[26px] shrink-0 rounded-lg border border-border bg-card px-2.5 text-xs font-medium hover:bg-muted"
            onClick={() => { undo(); toast.dismiss(id) }}
          >
            Undo
          </button>
        )}
        <button aria-label="Dismiss" className="flex size-[22px] shrink-0 items-center justify-center rounded-md text-muted-foreground/70 hover:bg-muted hover:text-foreground" onClick={() => toast.dismiss(id)}>
          <X className="size-3" />
        </button>
      </div>
    ),
    { duration },
  )
}
