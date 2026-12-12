import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: 'default' | 'primary'; active?: boolean }

export const HeaderButton = forwardRef<HTMLButtonElement, Props>(function HeaderButton({ className, variant = 'default', active, ...props }, ref) {
  return (
    <button
      ref={ref}
      {...props}
      className={cn(
        'inline-flex h-[30px] shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-[13px] font-medium whitespace-nowrap transition-colors disabled:cursor-default disabled:opacity-50',
        variant === 'primary'
          ? 'border-primary bg-primary text-primary-foreground hover:bg-primary/90'
          : 'border-border bg-card hover:bg-muted aria-expanded:bg-muted',
        active && 'bg-muted',
        className,
      )}
    />
  )
})
