import type { AnnouncementStatus } from '../../data/types'

// Screens a button may open. Must match CTA_ROUTES in the app's lib/whats-new.ts:
// the app drops a button whose route isn't in its own list.
export const CTA_ROUTES = [
  { route: '/', label: 'Home' },
  { route: '/(tabs)/projects', label: 'Projects tab' },
  { route: '/(tabs)/people', label: 'People tab' },
  { route: '/(tabs)/settings', label: 'Settings tab' },
  { route: '/dues', label: 'Dues' },
  { route: '/new-project', label: 'New project' },
  { route: '/notification-settings', label: 'Reminder settings' },
  { route: '/profile-settings', label: 'Profile settings' },
]

export const STATUS_LABEL: Record<AnnouncementStatus, string> = {
  draft: 'Draft',
  live: 'Live',
  archived: 'Archived',
}

export const STATUS_TONE = { draft: 'warning', live: 'success', archived: 'neutral' } as const

// "1.10.0" → [1, 10, 0]. Same comparison as the app.
export function isVersion(value: string) {
  return /^\d+\.\d+\.\d+$/.test(value)
}

export function isVersionOlder(a: string, b: string) {
  const x = a.split('.').map(Number)
  const y = b.split('.').map(Number)
  for (let i = 0; i < 3; i++) {
    if (x[i] !== y[i]) return x[i] < y[i]
  }
  return false
}
