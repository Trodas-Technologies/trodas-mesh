import { cn } from '@/lib/utils'

export function Keys({ keys, className }: { keys: string[]; className?: string }) {
  return (
    <span className={cn('flex gap-1', className)}>
      {keys.map((k, i) => (
        <kbd key={i} className="h-5 min-w-5 rounded bg-muted px-1.5 text-center font-sans text-[11px] leading-5 font-medium text-foreground/80 shadow-[inset_0_-1px_0_rgba(255,255,255,.08)]">
          {k}
        </kbd>
      ))}
    </span>
  )
}
