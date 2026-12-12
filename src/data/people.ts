export type PersonId = 'kofi' | 'ama' | 'lena' | 'sam' | 'yuki' | 'dan' | 'priya' | 'eli' | 'nana'

export type Person = { id: PersonId; name: string; initials: string; color: string; role: string }

export const PEOPLE: Record<PersonId, Person> = {
  kofi: { id: 'kofi', name: 'Kofi Boateng', initials: 'KB', color: '#2563eb', role: 'Product lead' },
  ama: { id: 'ama', name: 'Ama Mensah', initials: 'AM', color: '#db2777', role: 'QA lead' },
  lena: { id: 'lena', name: 'Lena Ortiz', initials: 'LO', color: '#0891b2', role: 'Product marketing manager' },
  sam: { id: 'sam', name: 'Sam Patel', initials: 'SP', color: '#ea580c', role: 'Backend engineer' },
  yuki: { id: 'yuki', name: 'Yuki Tanaka', initials: 'YT', color: '#7c3aed', role: 'Product designer' },
  dan: { id: 'dan', name: 'Dan Okoro', initials: 'DO', color: '#16a34a', role: 'Launch manager' },
  priya: { id: 'priya', name: 'Priya Nair', initials: 'PN', color: '#ca8a04', role: 'Content designer' },
  eli: { id: 'eli', name: 'Eli Brooks', initials: 'EB', color: '#0d9488', role: 'UX researcher' },
  nana: { id: 'nana', name: 'Nana Owusu', initials: 'NO', color: '#dc2626', role: 'Frontend engineer' },
}

export const PEOPLE_LIST = Object.values(PEOPLE)

export const ME = { name: 'Jordan Hale', initials: 'JH', email: 'jordan.hale@trodas.app', color: '#9333ea' }
export const WORKSPACE = 'Trodas Technologies'
export const APP_URL = 'https://mesh.trodas.app'
