import { useState } from 'react'
import { Search } from 'lucide-react'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Keys } from '@/components/shell/Kbd'

type K = [string, string[]]
export const KEY_GROUPS: [string, K[]][] = [
  ['Tools', [['Hand', ['H']], ['Selection', ['V']], ['Rectangle', ['R']], ['Diamond', ['D']], ['Ellipse', ['O']], ['Arrow', ['A']], ['Line', ['L']], ['Draw', ['P']], ['Text', ['T']], ['Image', ['9']], ['Eraser', ['E']], ['Frame', ['F']], ['Laser pointer', ['K']], ['Keep tool active', ['Q']]]],
  ['Editing', [['Undo', ['Ctrl', 'Z']], ['Redo', ['Ctrl', 'Shift', 'Z']], ['Cut', ['Ctrl', 'X']], ['Copy', ['Ctrl', 'C']], ['Paste', ['Ctrl', 'V']], ['Paste as plain text', ['Ctrl', 'Shift', 'V']], ['Select all', ['Ctrl', 'A']], ['Duplicate', ['Ctrl', 'D']], ['Delete', ['Del']], ['Group', ['Ctrl', 'G']], ['Ungroup', ['Ctrl', 'Shift', 'G']], ['Send backward', ['Ctrl', '[']], ['Bring forward', ['Ctrl', ']']], ['Send to back', ['Ctrl', 'Shift', '[']], ['Bring to front', ['Ctrl', 'Shift', ']']], ['Align left', ['Ctrl', 'Shift', '←']], ['Align right', ['Ctrl', 'Shift', '→']], ['Align top', ['Ctrl', 'Shift', '↑']], ['Align bottom', ['Ctrl', 'Shift', '↓']], ['Flip horizontal', ['Shift', 'H']], ['Flip vertical', ['Shift', 'V']], ['Add link', ['Ctrl', 'K']], ['Copy styles', ['Ctrl', 'Alt', 'C']], ['Paste styles', ['Ctrl', 'Alt', 'V']], ['Lock or unlock', ['Ctrl', 'Shift', 'L']], ['Nudge 1 px', ['←', '→']], ['Nudge 10 px', ['Shift', '←']], ['Edit text', ['Enter']], ['Finish editing', ['Esc']], ['Larger text', ['Ctrl', 'Shift', '>']], ['Smaller text', ['Ctrl', 'Shift', '<']], ['Copy as PNG', ['Shift', 'Alt', 'C']], ['Find on Canvas', ['Ctrl', 'F']], ['Save to file', ['Ctrl', 'S']], ['Open file', ['Ctrl', 'O']], ['Export image', ['Ctrl', 'Shift', 'E']]]],
  ['View', [['Zoom in', ['Ctrl', '+']], ['Zoom out', ['Ctrl', '−']], ['Reset zoom', ['Ctrl', '0']], ['Zoom to fit', ['Shift', '1']], ['Zoom to selection', ['Shift', '2']], ['Previous frame', ['[']], ['Next frame', [']']], ['Pan', ['Space', 'Drag']], ['Scroll sideways', ['Shift', 'Wheel']], ['Toggle grid', ['Ctrl', "'"]], ['Snap to objects', ['Alt', 'S']], ['View only', ['Alt', 'R']], ['Zen mode', ['Alt', 'Z']], ['Board panel', ['Ctrl', '\\']], ['Ask AI', ['Ctrl', 'J']], ['Stats for nerds', ['Alt', '/']], ['Command palette', ['Ctrl', '/']], ['Keyboard shortcuts', ['?']], ['Close menus', ['Esc']], ['Switch to Outline', ['Alt', '2']]]],
]
const TOTAL = KEY_GROUPS.reduce((a, g) => a + g[1].length, 0)

export function ShortcutsDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const [q, setQ] = useState('')
  const kq = q.trim().toLowerCase()
  const groups = KEY_GROUPS.map(([name, items]) => [name, items.filter(([n, k]) => !kq || n.toLowerCase().includes(kq) || k.join(' ').toLowerCase().includes(kq))] as const).filter(([, i]) => i.length)
  const shown = groups.reduce((a, g) => a + g[1].length, 0)
  return (
    <Dialog open={open} onOpenChange={(v) => { onOpenChange(v); if (!v) setQ('') }}>
      <DialogContent className="flex max-h-[80vh] w-[640px] max-w-[calc(100vw-32px)] flex-col gap-3 p-0 sm:max-w-[640px]">
        <DialogHeader className="px-5 pt-5">
          <DialogTitle>Keyboard Shortcuts</DialogTitle>
          <DialogDescription>Work the board from the keyboard.</DialogDescription>
        </DialogHeader>
        <div className="flex items-center gap-2 px-5">
          <label className="flex h-9 flex-1 items-center gap-2 rounded-lg bg-muted/50 px-2.5 text-muted-foreground ring-1 ring-foreground/10 focus-within:ring-ring">
            <Search className="size-3.5" />
            <span className="sr-only">Search shortcuts</span>
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search shortcuts" className="flex-1 bg-transparent text-[13px] text-foreground outline-none" />
          </label>
          <span className="text-xs whitespace-nowrap text-muted-foreground">{kq ? `${shown} of ${TOTAL}` : `${TOTAL} shortcuts`}</span>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5">
          {groups.length === 0 && <div className="py-10 text-center text-[13px] text-muted-foreground">No shortcuts match.</div>}
          {groups.map(([name, items]) => (
            <section key={name} className="mt-3">
              <h3 className="mb-1 flex items-center justify-between text-xs font-medium text-muted-foreground">{name}<span>{items.length}</span></h3>
              <div className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
                {items.map(([n, k]) => (
                  <div key={n} className="flex h-8 items-center justify-between border-b border-foreground/6 text-[13px]">
                    {n}
                    <Keys keys={k} />
                  </div>
                ))}
              </div>
            </section>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  )
}
