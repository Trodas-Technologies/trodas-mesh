import { useEffect, useMemo, useState } from 'react'
import { Copy, Download } from 'lucide-react'
import { exportToBlob, exportToSvg } from '@excalidraw/excalidraw'
import type { ExcalidrawImperativeAPI } from '@excalidraw/excalidraw/types'
import type { ExcalidrawElement, ExcalidrawFrameLikeElement, NonDeleted } from '@excalidraw/excalidraw/element/types'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import { Button } from '@/components/ui/button'
import { notify } from '@/lib/notify'

type Props = { open: boolean; onOpenChange: (v: boolean) => void; api: ExcalidrawImperativeAPI | null; frames: { id: string; name: string }[]; selectedIds: string[] }

export function ExportDialog({ open, onOpenChange, api, frames, selectedIds }: Props) {
  const [area, setArea] = useState('whole')
  const [fmt, setFmt] = useState<'png' | 'svg'>('png')
  const [scale, setScale] = useState(2)
  const [bg, setBg] = useState(true)
  const [dark, setDark] = useState(false)
  const [editable, setEditable] = useState(true)
  const [preview, setPreview] = useState<string>('')
  const [size, setSize] = useState('')
  const hasSel = selectedIds.length > 0

  useEffect(() => { if (open && area === 'sel' && !hasSel) setArea('whole') }, [open, area, hasSel])

  const target = useMemo(() => {
    if (!api || !open) return null
    const all = api.getSceneElements() as NonDeleted<ExcalidrawElement>[]
    if (area === 'whole') return { elements: all, frame: null }
    if (area === 'sel') {
      const ids = new Set(selectedIds)
      const els = all.filter((e) => ids.has(e.id) || (e.type === 'text' && e.containerId && ids.has(e.containerId)) || (e.frameId && ids.has(e.frameId)))
      return { elements: els, frame: null }
    }
    const fr = all.find((e) => e.id === area) as ExcalidrawFrameLikeElement | undefined
    return { elements: all.filter((e) => e.id === area || e.frameId === area), frame: fr ?? null }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [api, open, area, selectedIds.join()])

  const appState = useMemo(() => ({ exportBackground: bg, exportWithDarkMode: dark, exportScale: scale, exportEmbedScene: editable, viewBackgroundColor: '#ffffff' }), [bg, dark, scale, editable])

  useEffect(() => {
    if (!target || !api) return
    let gone = false
    exportToSvg({ elements: target.elements, appState: { ...appState, exportEmbedScene: false }, files: api.getFiles(), exportPadding: 16, exportingFrame: target.frame, skipInliningFonts: true }).then((svg: SVGSVGElement) => {
      if (gone) return
      const w = parseFloat(svg.getAttribute('width') || '0'), h = parseFloat(svg.getAttribute('height') || '0')
      setSize(`${Math.round(w)} × ${Math.round(h)} px`)
      svg.setAttribute('width', '100%'); svg.setAttribute('height', '100%')
      setPreview(new XMLSerializer().serializeToString(svg))
    })
    return () => { gone = true }
  }, [target, appState, api, scale])

  const name = area === 'whole' ? 'launch-map' : area === 'sel' ? 'launch-map-selection' : `launch-map-${(frames.find((f) => f.id === area)?.name ?? area).toLowerCase().replace(/ /g, '-')}`
  const areaLabel = area === 'whole' ? 'Whole Board' : area === 'sel' ? 'Selection' : frames.find((f) => f.id === area)?.name ?? ''

  const render = async (): Promise<Blob | null> => {
    if (!target || !api) return null
    if (fmt === 'png') return exportToBlob({ elements: target.elements, appState, files: api.getFiles(), exportPadding: 16, exportingFrame: target.frame, mimeType: 'image/png' })
    const svg = await exportToSvg({ elements: target.elements, appState, files: api.getFiles(), exportPadding: 16, exportingFrame: target.frame })
    return new Blob([new XMLSerializer().serializeToString(svg)], { type: 'image/svg+xml' })
  }
  const download = async () => {
    const blob = await render()
    if (!blob) return
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `${name}.${fmt}`
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 1000)
    onOpenChange(false)
    notify({ title: `Exported ${fmt.toUpperCase()}`, sub: `${areaLabel} · ${size}` })
  }
  const copy = async () => {
    // Hand the clipboard a promise straight away: awaiting the render first
    // spends the click's user activation and the browser refuses the write.
    const blob = render().then((b) => {
      if (!b) throw new Error('Nothing to copy')
      return b
    })
    try {
      if (fmt === 'png') await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
      else await navigator.clipboard.write([new ClipboardItem({ 'text/plain': blob.then(async (b) => new Blob([await b.text()], { type: 'text/plain' })) })])
      notify({ title: `Copied as ${fmt.toUpperCase()}`, sub: areaLabel })
    } catch {
      notify({ title: 'Could not copy', sub: 'Your browser blocked the clipboard. Use Download instead.' })
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-[560px] max-w-[calc(100vw-32px)] gap-4 sm:max-w-[560px]">
        <DialogHeader>
          <DialogTitle>Export Board</DialogTitle>
          <DialogDescription>PNG for docs, SVG for sharp scaling.</DialogDescription>
        </DialogHeader>
        <div
          aria-label={`Preview of ${areaLabel}`}
          role="img"
          className="flex h-[190px] items-center justify-center overflow-hidden rounded-lg p-3 ring-1 ring-foreground/10 [&_svg]:max-h-full [&_svg]:max-w-full"
          style={{ background: bg ? (dark ? '#121212' : '#ffffff') : 'repeating-conic-gradient(#2a2a2a 0 25%, #1c1c1c 0 50%) 0 0 / 16px 16px' }}
          dangerouslySetInnerHTML={{ __html: preview }}
        />
        <div className="-mt-2 text-right text-xs text-muted-foreground">{size}</div>
        <div className="divide-y divide-foreground/8 text-[13px]">
          <Row label="Area">
            <Select value={area} onValueChange={(v) => setArea(v as string)}>
              <SelectTrigger size="sm" className="w-[180px]"><SelectValue>{areaLabel}</SelectValue></SelectTrigger>
              <SelectContent>
                <SelectItem value="whole">Whole Board</SelectItem>
                <SelectItem value="sel" disabled={!hasSel}>Selection</SelectItem>
                {frames.map((f) => <SelectItem key={f.id} value={f.id}>{f.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </Row>
          <Row label="Format">
            <ToggleGroup value={[fmt]} onValueChange={(v) => v[0] && setFmt(v[0] as 'png' | 'svg')} variant="outline" size="sm">
              <ToggleGroupItem value="png">PNG</ToggleGroupItem>
              <ToggleGroupItem value="svg">SVG</ToggleGroupItem>
            </ToggleGroup>
          </Row>
          <Row label="Scale">
            <ToggleGroup value={[String(scale)]} onValueChange={(v) => v[0] && setScale(+v[0])} variant="outline" size="sm">
              {[1, 2, 3].map((s) => <ToggleGroupItem key={s} value={String(s)}>{s}x</ToggleGroupItem>)}
            </ToggleGroup>
          </Row>
          <Row label="Background" sub="Off keeps it transparent."><Switch checked={bg} onCheckedChange={setBg} aria-label="Background" /></Row>
          <Row label="Dark" sub="Inverts the drawing for dark slides."><Switch checked={dark} onCheckedChange={setDark} aria-label="Dark" /></Row>
          <Row label="Editable" sub="Opens back as a board."><Switch checked={editable} onCheckedChange={setEditable} aria-label="Editable" /></Row>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={copy}><Copy />Copy</Button>
          <Button onClick={download}><Download />Download</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function Row({ label, sub, children }: { label: string; sub?: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-11 items-center justify-between gap-3 py-1.5">
      <div><div className="font-medium">{label}</div>{sub && <div className="text-xs text-muted-foreground">{sub}</div>}</div>
      {children}
    </div>
  )
}
