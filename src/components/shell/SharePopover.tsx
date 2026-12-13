import { useState } from 'react'
import { Check, ChevronDown, Copy, Share2 } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Switch } from '@/components/ui/switch'
import { APP_URL, WORKSPACE } from '@/data/people'
import { HeaderButton } from './HeaderButton'

type Props = { title: string; noun: string; path: string; viewOnly?: boolean; onViewOnly?: (v: boolean) => void }

export function SharePopover({ title, noun, path, viewOnly, onViewOnly }: Props) {
  const [copied, setCopied] = useState(false)
  const [access, setAccess] = useState('edit')
  const [localView, setLocalView] = useState(false)
  const url = APP_URL + path
  const view = viewOnly ?? localView
  const copy = () => {
    navigator.clipboard?.writeText(url).catch(() => {})
    setCopied(true)
    setTimeout(() => setCopied(false), 1600)
  }
  return (
    <Popover>
      <PopoverTrigger render={<HeaderButton collapse />}>
        <Share2 className="size-3.5" />
        <span>Share</span>
      </PopoverTrigger>
      <PopoverContent align="end" sideOffset={8} className="w-[340px] max-w-[calc(100vw-24px)] gap-3 p-3.5 text-[13px]">
        <div>
          <div className="text-sm font-semibold">Share {title}</div>
          <div className="mt-0.5 text-muted-foreground">Anyone at {WORKSPACE} with the link.</div>
        </div>
        <div className="flex gap-1.5">
          <label className="flex h-8 min-w-0 flex-1 items-center rounded-lg bg-background px-2.5 ring-1 ring-border">
            <span className="sr-only">{noun} link</span>
            <input readOnly value={url} className="w-full bg-transparent text-[12.5px] text-foreground/80 outline-none" onFocus={(e) => e.currentTarget.select()} />
          </label>
          <HeaderButton aria-label="Copy link" onClick={copy} className="size-8 justify-center p-0">
            {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
          </HeaderButton>
        </div>
        <div className="flex items-center gap-3">
          <span className="flex-1 font-medium">Link access</span>
          <DropdownMenu>
            <DropdownMenuTrigger className="flex h-[30px] items-center gap-1.5 rounded-lg bg-background pr-2 pl-2.5 ring-1 ring-border">
              {access === 'edit' ? 'Can edit' : 'View only'}
              <ChevronDown className="size-3.5 text-muted-foreground" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-[150px]">
              <DropdownMenuRadioGroup value={access} onValueChange={(v) => setAccess(v as string)}>
                <DropdownMenuRadioItem value="edit">Can edit</DropdownMenuRadioItem>
                <DropdownMenuRadioItem value="view">View only</DropdownMenuRadioItem>
              </DropdownMenuRadioGroup>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
        <label className="flex cursor-pointer items-center gap-3">
          <span className="flex-1">
            <span className="block font-medium">View only</span>
            <span className="block text-xs text-muted-foreground">See {noun === 'Home' || noun === 'Templates' ? noun : 'the ' + noun.toLowerCase()} as viewers do.</span>
          </span>
          <Switch checked={view} onCheckedChange={(v) => (onViewOnly ? onViewOnly(v) : setLocalView(v))} />
        </label>
      </PopoverContent>
    </Popover>
  )
}
