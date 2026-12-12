export type Shortcut = { name: string; keys: string[] }

export const SHORTCUTS: Record<string, { title: string; keys: Shortcut[]; more?: string }> = {
  '/home': {
    title: 'Home shortcuts',
    keys: [
      { name: 'Trace next task', keys: [']'] },
      { name: 'Trace previous task', keys: ['['] },
      { name: 'Clear trace', keys: ['Esc'] },
      { name: 'Time left to due date', keys: ['D'] },
      { name: 'Time left to milestone', keys: ['M'] },
    ],
  },
  '/templates': {
    title: 'Template shortcuts',
    keys: [
      { name: 'Next template', keys: ['Tab'] },
      { name: 'Previous template', keys: ['⇧', 'Tab'] },
      { name: 'Open template', keys: ['Enter'] },
    ],
  },
  '/canvas': {
    title: 'Canvas shortcuts',
    keys: [
      { name: 'Selection', keys: ['V'] },
      { name: 'Hand', keys: ['H'] },
      { name: 'Zoom in', keys: ['Ctrl', '+'] },
      { name: 'Zoom out', keys: ['Ctrl', '−'] },
      { name: 'Zoom to fit', keys: ['⇧', '1'] },
      { name: 'Previous frame', keys: ['['] },
      { name: 'Next frame', keys: [']'] },
      { name: 'Undo', keys: ['Ctrl', 'Z'] },
    ],
    more: 'See all 70 shortcuts',
  },
  '/projects': {
    title: 'Board shortcuts',
    keys: [
      { name: 'Open card', keys: ['Enter'] },
      { name: 'Pick up card or column', keys: ['Space'] },
      { name: 'Move right', keys: ['→'] },
      { name: 'Move left', keys: ['←'] },
      { name: 'Move card down', keys: ['↓'] },
      { name: 'Move card up', keys: ['↑'] },
      { name: 'Drop', keys: ['Space'] },
      { name: 'Cancel move', keys: ['Esc'] },
    ],
  },
  '/documents': {
    title: 'Doc shortcuts',
    keys: [
      { name: 'Insert block', keys: ['/'] },
      { name: 'Mention a teammate', keys: ['@'] },
      { name: 'Bold', keys: ['Ctrl', 'B'] },
      { name: 'Italic', keys: ['Ctrl', 'I'] },
      { name: 'Link', keys: ['Ctrl', 'K'] },
      { name: 'Block actions', keys: ['Ctrl', '/'] },
      { name: 'Move block up', keys: ['Ctrl', '⇧', '↑'] },
      { name: 'Move block down', keys: ['Ctrl', '⇧', '↓'] },
      { name: 'Duplicate block', keys: ['Ctrl', 'D'] },
    ],
  },
}
