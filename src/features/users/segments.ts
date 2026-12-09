import type { UserSegment } from '../../data/types'

// What the Users page can be filtered to. My follow-ups comes from the CRM, the rest from the segments.
export type UserFilter = 'my_follow_ups' | UserSegment

// Counted the same as on the Dashboard, so "Do not contact" users are not hidden from these
export const ACTIVE_DAY_SEGMENTS: UserSegment[] = ['active', 'two_days', 'one_day', 'opened_3_days', 'opened_2_days', 'opened_1_day']

// Filter chips on the Users page, in display order
export const FILTERS: { id: UserFilter; label: string; hint: string; empty: string }[] = [
  {
    id: 'my_follow_ups',
    label: 'My follow-ups',
    hint: 'Users you own whose follow-up date is today or earlier, oldest first.',
    empty: 'No follow-ups due. Set a follow-up date in a user’s panel.',
  },
  {
    id: 'active',
    label: 'Active (3+ days)',
    hint: 'Logged expenses on 3 or more different days in the last 14. Same count as the Dashboard.',
    empty: 'No active users right now.',
  },
  {
    id: 'two_days',
    label: '2 days',
    hint: 'Logged expenses on exactly 2 different days in the last 14. Same count as the Dashboard.',
    empty: 'No users active on exactly 2 days.',
  },
  {
    id: 'one_day',
    label: '1 day',
    hint: 'Logged expenses on exactly 1 day in the last 14. Same count as the Dashboard.',
    empty: 'No users active on exactly 1 day.',
  },
  {
    id: 'opened_3_days',
    label: 'Opened 3+ days',
    hint: 'Opened the app on 3 or more different days in the last 14, most recent first. Same count as the Dashboard. Needs app 1.8.0 or newer.',
    empty: 'No one opened the app on 3 or more days.',
  },
  {
    id: 'opened_2_days',
    label: 'Opened 2 days',
    hint: 'Opened the app on exactly 2 different days in the last 14, most recent first. Same count as the Dashboard. Needs app 1.8.0 or newer.',
    empty: 'No one opened the app on exactly 2 days.',
  },
  {
    id: 'opened_1_day',
    label: 'Opened 1 day',
    hint: 'Opened the app on exactly 1 day in the last 14, most recent first. Same count as the Dashboard. Needs app 1.8.0 or newer.',
    empty: 'No one opened the app on exactly 1 day.',
  },
  {
    id: 'opened_today',
    label: 'Opened today',
    hint: 'Opened the app today (IST). Needs app 1.8.0 or newer.',
    empty: 'No one has opened the app today yet.',
  },
  {
    id: 'opened_7_days',
    label: 'Opened in 7 days',
    hint: 'Opened the app in the last 7 days, most recent first. Needs app 1.8.0 or newer.',
    empty: 'No one opened the app in the last 7 days.',
  },
  {
    id: 'opens_no_logs',
    label: "Opens, doesn't log",
    hint: 'Opened the app in the last 7 days but logged no expense in that time. Needs app 1.8.0 or newer.',
    empty: 'Everyone who opened the app this week also logged an expense.',
  },
  {
    id: 'stopped_opening',
    label: 'Stopped opening 7+ days',
    hint: 'Last opened the app more than 7 days ago, most recent first. Needs app 1.8.0 or newer.',
    empty: 'No one has stopped opening the app.',
  },
  {
    id: 'inactive',
    label: 'Inactive 7+ days',
    hint: 'Have logged expenses before, but none in the last 7 days. Most recently active first.',
    empty: 'No inactive users.',
  },
  {
    id: 'not_activated',
    label: 'Not activated',
    hint: 'Have never logged an expense. Newest sign-ups first.',
    empty: 'Everyone has logged at least one expense.',
  },
  {
    id: 'trial_ending',
    label: 'Trial ends in 7 days',
    hint: 'Free trials ending in the next 7 days, soonest first.',
    empty: 'No trials ending this week.',
  },
]
