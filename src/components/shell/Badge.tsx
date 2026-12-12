import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

export type Tone = 'neutral' | 'red' | 'yellow' | 'green' | 'violet' | 'blue'

const TONES: Record<Tone, string> = {
  neutral: 'bg-muted border-foreground/12 text-foreground/90',
  red: 'bg-red-400/12 border-red-400/30 text-red-300',
  yellow: 'bg-yellow-500/12 border-yellow-500/30 text-amber-300',
  green: 'bg-green-500/12 border-green-500/30 text-green-300',
  violet: 'bg-violet-400/14 border-violet-400/35 text-violet-300',
  blue: 'bg-blue-500/14 border-blue-500/35 text-blue-300',
}
export const TONE_ICON: Record<Tone, string> = {
  neutral: 'bg-muted text-foreground',
  red: 'bg-red-400/12 text-red-400',
  yellow: 'bg-yellow-500/12 text-yellow-500',
  green: 'bg-green-500/12 text-green-500',
  violet: 'bg-violet-400/14 text-violet-400',
  blue: 'bg-blue-500/14 text-blue-400',
}

export function Pill({ tone = 'neutral', className, children, dot }: { tone?: Tone; className?: string; children: ReactNode; dot?: string }) {
  return (
    <span className={cn('inline-flex h-5 items-center gap-1 rounded-md border px-1.5 text-[11.5px] font-medium whitespace-nowrap [&_svg]:size-3', TONES[tone], className)}>
      {dot && <i className="size-1.5 rounded-full" style={{ background: dot }} />}
      {children}
    </span>
  )
}

export function Card({ className, children, ...rest }: React.HTMLAttributes<HTMLElement> & { children: ReactNode }) {
  return <section {...rest} className={cn('rounded-[14px] bg-card ring-1 ring-foreground/10', className)}>{children}</section>
}
