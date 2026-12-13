import { useEffect, useRef, useState } from 'react'
import { create } from 'zustand'
import { ArrowUp, Check, ChevronDown, Copy, ExternalLink, FileText, MessageSquarePlus, PanelRightClose, RefreshCw, Settings2, Shapes, SquareCheck, Sparkles, ThumbsUp, Trash2 } from 'lucide-react'
import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Switch } from '@/components/ui/switch'
import { ANSWERS, SCOPE, type AiScope, type SourceKind } from '@/data/ai'
import { WORKSPACE } from '@/data/people'
import { useUi } from '@/lib/store'
import { cn } from '@/lib/utils'

type Turn = { key: string; q?: string; vote?: 'up' | 'down'; again?: number; copied?: boolean; open?: boolean }

type AiState = {
  chats: Partial<Record<AiScope, Turn[]>>
  reading: boolean
  setChat: (scope: AiScope, turns: Turn[]) => void
  setReading: (v: boolean) => void
}

export const useAi = create<AiState>((set) => ({
  chats: {},
  reading: true,
  setChat: (scope, turns) => set((s) => ({ chats: { ...s.chats, [scope]: turns } })),
  setReading: (reading) => set({ reading }),
}))

const KIND_ICON: Record<SourceKind, typeof FileText> = { board: Shapes, doc: FileText, task: SquareCheck }

export function AskAiPanel({ scope }: { scope: AiScope }) {
  const setAiOpen = useUi((s) => s.setAiOpen)
  const { chats, reading, setChat, setReading } = useAi()
  const conf = SCOPE[scope]
  const chat = chats[scope] ?? [{ key: conf.keys[0] }]
  const [draft, setDraft] = useState('')
  const [thinking, setThinking] = useState(false)
  const end = useRef<HTMLDivElement>(null)

  useEffect(() => { end.current?.scrollIntoView({ block: 'end', behavior: 'smooth' }) }, [chat.length, thinking])

  const update = (i: number, patch: Partial<Turn>) => setChat(scope, chat.map((t, n) => (n === i ? { ...t, ...patch } : t)))
  const ask = (key: string, q?: string) => {
    setThinking(true)
    const next = [...chat, { key, q }]
    setChat(scope, next)
    setTimeout(() => setThinking(false), 650)
  }
  const send = () => {
    const q = draft.trim()
    if (!q) return
    setDraft('')
    ask('custom', q)
  }
  const transcript = () =>
    chat
      .map((t) => {
        const a = ANSWERS[t.key]
        return `Q: ${t.q ?? a.q}\nA: ${a.lead}\n${a.points.map((p, i) => `${i + 1}. ${p[0]} ${p[1]}`).join('\n')}\n${a.tail}`
      })
      .join('\n\n')

  const asked = chat.filter((t) => t.key !== 'custom').map((t) => t.key)
  const suggest = conf.keys.filter((k) => !asked.includes(k))

  return (
    <aside aria-label="Ask AI" className="flex h-full w-[360px] max-w-full shrink-0 flex-col border-l border-border bg-background text-sm max-md:absolute max-md:inset-0 max-md:z-30 max-md:w-full max-md:border-l-0">
      <div className="flex h-11 shrink-0 items-center gap-0.5 border-b border-border/80 pr-2 pl-3.5">
        <span className="flex-1 font-semibold">Ask AI</span>
        <IconBtn label="New question" onClick={() => setChat(scope, [])}><MessageSquarePlus /></IconBtn>
        <DropdownMenu>
          <DropdownMenuTrigger render={<IconBtn label="Assistant settings" />}>
            <Settings2 />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60">
            <DropdownMenuGroup>
              <DropdownMenuLabel>Answers</DropdownMenuLabel>
              <DropdownMenuItem closeOnClick={false} onClick={() => setReading(!reading)}>
                <span className="flex-1">
                  <span className="block">Show reading</span>
                  <span className="block text-[11px] text-muted-foreground">The boards, docs and tasks it read</span>
                </span>
                <Switch checked={reading} tabIndex={-1} />
              </DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuLabel>Conversation</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => navigator.clipboard?.writeText(transcript()).catch(() => {})}>
                <Copy /> Copy transcript
              </DropdownMenuItem>
              <DropdownMenuItem variant="destructive" onClick={() => setChat(scope, [])}>
                <Trash2 /> Clear conversation
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
        <IconBtn label="Hide the assistant" onClick={() => setAiOpen(false)}><PanelRightClose /></IconBtn>
      </div>

      <div className="flex min-h-0 flex-1 flex-col gap-3.5 overflow-auto p-3.5">
        {chat.length === 0 && (
          <div className="mt-auto flex flex-col gap-2.5">
            <span className="flex size-8 items-center justify-center rounded-[10px] bg-muted"><Sparkles className="size-4" /></span>
            <div className="font-semibold">{conf.intro}</div>
            <div className="text-[13px] text-muted-foreground">It reads the boards, docs and tasks in {WORKSPACE}, and says which ones it used.</div>
          </div>
        )}
        {chat.map((t, n) => {
          const a = ANSWERS[t.key]
          const last = n === chat.length - 1
          const used = a.sources.filter((s) => s.used).length
          return (
            <div key={n} className="flex flex-col gap-2">
              {n === 0 && (
                <div className="flex items-center gap-2.5 text-[11px] text-muted-foreground/70"><i className="h-px flex-1 bg-foreground/12" />Today<i className="h-px flex-1 bg-foreground/12" /></div>
              )}
              <div className="max-w-[85%] self-end rounded-xl bg-muted px-3 py-2 text-[13px]">{t.q ?? a.q}</div>
              {last && thinking ? (
                <div className="flex items-center gap-2 text-xs text-muted-foreground"><Sparkles className="size-3.5 animate-pulse" />Reading the workspace…</div>
              ) : (
                <>
                  {reading && (
                    <>
                      <button onClick={() => update(n, { open: !t.open })} aria-expanded={!!t.open} className="flex items-center gap-1.5 self-start text-xs text-muted-foreground hover:text-foreground">
                        <ExternalLink className="size-[13px]" />Read {a.sources.length} items · Used {used}
                        <ChevronDown className={cn('size-3 transition-transform', t.open && 'rotate-180')} />
                      </button>
                      {t.open && (
                        <div className="flex flex-col gap-1.5 rounded-[10px] bg-card/60 px-2.5 py-2 ring-1 ring-foreground/6">
                          {a.sources.map((s) => {
                            const Icon = KIND_ICON[s.kind]
                            return (
                              <div key={s.name} className={cn('flex items-center gap-2 text-xs', !s.used && 'opacity-45')}>
                                <Icon className="size-[13px]" /><span className="flex-1 font-medium">{s.name}</span><span className="text-muted-foreground/70">{s.where}</span>
                              </div>
                            )
                          })}
                        </div>
                      )}
                    </>
                  )}
                  <div className="rounded-xl bg-card p-3 text-[13px] leading-[1.55] ring-1 ring-foreground/8">
                    <p className="mb-2 font-medium">{a.lead}</p>
                    {a.points.map((p, i) => (
                      <div key={i} className="mb-1.5 flex gap-2.5"><span className="w-3 shrink-0 text-muted-foreground">{i + 1}</span><span><b className="font-semibold">{p[0]}</b> {p[1]}</span></div>
                    ))}
                    <p className="mt-1.5 text-muted-foreground">{a.tail}</p>
                  </div>
                  <div className="flex items-center gap-0.5">
                    <IconBtn small label="This answer helped" pressed={t.vote === 'up'} onClick={() => update(n, { vote: t.vote === 'up' ? undefined : 'up' })} className={t.vote === 'up' ? 'text-green-300' : ''}><ThumbsUp /></IconBtn>
                    <IconBtn small label="This answer missed" pressed={t.vote === 'down'} onClick={() => update(n, { vote: t.vote === 'down' ? undefined : 'down' })} className={t.vote === 'down' ? 'text-red-300' : ''}><ThumbsUp className="rotate-180" /></IconBtn>
                    <IconBtn small label="Copy answer" onClick={() => { navigator.clipboard?.writeText(a.lead + '\n' + a.points.map((p) => p.join(' ')).join('\n')).catch(() => {}); update(n, { copied: true }) }}>{t.copied ? <Check /> : <Copy />}</IconBtn>
                    <IconBtn small label="Answer again" onClick={() => update(n, { again: (t.again ?? 0) + 1, copied: false })}><RefreshCw /></IconBtn>
                    <span className="ml-1.5 text-[11px] text-muted-foreground/70">
                      {t.copied ? 'Copied' : t.vote === 'up' ? 'Thanks, noted' : t.vote === 'down' ? 'Thanks, it will try harder' : t.again ? `Answered again · ${t.again + 1} of ${t.again + 1}` : ''}
                    </span>
                  </div>
                </>
              )}
            </div>
          )
        })}
        {!thinking && suggest.length > 0 && (
          <div className="flex flex-col gap-0.5">
            {suggest.map((k) => (
              <button key={k} onClick={() => ask(k)} className="flex items-center gap-1.5 py-1 text-left text-xs text-muted-foreground hover:text-foreground">
                <Sparkles className="size-3" />{ANSWERS[k].q}
              </button>
            ))}
          </div>
        )}
        <div ref={end} />
      </div>

      <div className="shrink-0 p-3">
        <label className="block rounded-xl bg-card px-3 py-2.5 ring-1 ring-foreground/12">
          <span className="sr-only">Ask a question</span>
          <input
            value={draft}
            maxLength={1000}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Enter') send() }}
            placeholder={`Ask about ${WORKSPACE}`}
            className="w-full bg-transparent text-[13px] outline-none placeholder:text-muted-foreground"
          />
          <span className="mt-2 flex items-center justify-between text-[11px] text-muted-foreground/70">
            {draft.length} / 1000
            <button aria-label="Send question" onClick={send} disabled={!draft.trim()} className="flex size-[26px] items-center justify-center rounded-full bg-primary text-primary-foreground disabled:opacity-40">
              <ArrowUp className="size-3.5" />
            </button>
          </span>
        </label>
      </div>
    </aside>
  )
}

function IconBtn({ label, children, onClick, small, pressed, className, ...rest }: { label: string; children?: React.ReactNode; onClick?: () => void; small?: boolean; pressed?: boolean; className?: string } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...rest}
      aria-label={label}
      title={label}
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        'inline-flex shrink-0 items-center justify-center rounded-[7px] text-muted-foreground hover:bg-muted hover:text-foreground aria-expanded:bg-muted [&_svg]:size-3.5',
        small ? 'size-[26px] [&_svg]:size-[13px]' : 'size-7',
        className,
      )}
    >
      {children}
    </button>
  )
}
