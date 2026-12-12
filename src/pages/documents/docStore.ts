import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { JSONContent } from '@tiptap/react'
import { DOC_ORDER, SEED_DOCS, type DocRecord } from '@/data/docs'

type DocsState = {
  docs: Record<string, DocRecord>
  order: string[]
  seq: number
  cur: string
  wide: boolean
  small: boolean
  set: (p: Partial<Omit<DocsState, 'set' | 'patchDoc' | 'addDoc'>>) => void
  patchDoc: (key: string, p: Partial<DocRecord>) => void
  addDoc: (title: string, content: JSONContent) => string
}

export const useDocs = create<DocsState>()(
  persist(
    (set, get) => ({
      docs: SEED_DOCS,
      order: DOC_ORDER,
      seq: 6,
      cur: 'brief',
      wide: false,
      small: false,
      set: (p) => set(p),
      patchDoc: (key, p) => set((s) => (s.docs[key] ? { docs: { ...s.docs, [key]: { ...s.docs[key], ...p } } } : s)),
      addDoc: (title, content) => {
        const { seq, docs, order } = get()
        const key = 'd' + seq
        set({ docs: { ...docs, [key]: { id: 'DOC-' + seq, title, when: 'Just now', people: [], content } }, order: [...order, key], seq: seq + 1, cur: key })
        return key
      },
    }),
    { name: 'trodas.docs' },
  ),
)

// ?doc= accepts a doc key (brief) or its id (DOC-1)
export function resolveDocParam(v: string | undefined) {
  if (!v) return null
  const { docs } = useDocs.getState()
  if (docs[v]) return v
  return Object.keys(docs).find((k) => docs[k].id.toLowerCase() === v.toLowerCase()) ?? null
}
