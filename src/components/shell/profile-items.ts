import { Building, CreditCard, SlidersHorizontal, User, Users } from 'lucide-react'

export const PROFILE_ITEMS = [
  { id: 'profile', label: 'Profile', icon: User, kb: '⇧⌘P' },
  { id: 'workspace', label: 'Workspace', icon: Building, kb: '' },
  { id: 'team', label: 'Team', icon: Users, kb: '' },
  { id: 'billing', label: 'Billing', icon: CreditCard, kb: '' },
  { id: 'preferences', label: 'Preferences', icon: SlidersHorizontal, kb: '' },
] as const
