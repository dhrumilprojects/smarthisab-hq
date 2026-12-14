import type { UserSegment } from '../../data/types'

// What the Users page can be filtered to. My follow-ups comes from the CRM, the rest from the segments.
export type UserFilter = 'my_follow_ups' | UserSegment

// Counted the same as on the Dashboard, so "Do not contact" users are not hidden from these
export const ACTIVE_DAY_SEGMENTS: UserSegment[] = ['active', 'two_days', 'one_day', 'opened_3_days', 'opened_2_days', 'opened_1_day']

// Rows of filters on the Users page, top to bottom. The day rows show their three filters as one joined control.
export type FilterGroup = 'view' | 'logged' | 'opened' | 'attention'

export const GROUPS: { id: FilterGroup; label: string; window?: string }[] = [
  { id: 'view', label: 'View' },
  { id: 'logged', label: 'Added records', window: 'Last 14 days' },
  { id: 'opened', label: 'Opened the app', window: 'Last 14 days' },
  { id: 'attention', label: 'Needs attention' },
]

// Filters on the Users page, in display order within each row. Day-row labels are short: the row label gives the context.
export const FILTERS: { id: UserFilter; group: FilterGroup; label: string; hint: string; empty: string }[] = [
  {
    id: 'my_follow_ups',
    group: 'view',
    label: 'My follow-ups',
    hint: 'Users you own whose follow-up date is today or earlier, oldest first.',
    empty: 'No follow-ups due. Set a follow-up date in a user’s panel.',
  },
  {
    id: 'active',
    group: 'logged',
    label: '3+ days',
    hint: 'Added an expense, payment, project, vendor or labourer on 3 or more different days in the last 14. Same count as the Dashboard.',
    empty: 'No active users right now.',
  },
  {
    id: 'two_days',
    group: 'logged',
    label: '2 days',
    hint: 'Added an expense, payment, project, vendor or labourer on exactly 2 different days in the last 14. Same count as the Dashboard.',
    empty: 'No users active on exactly 2 days.',
  },
  {
    id: 'one_day',
    group: 'logged',
    label: '1 day',
    hint: 'Added an expense, payment, project, vendor or labourer on exactly 1 day in the last 14. Same count as the Dashboard.',
    empty: 'No users active on exactly 1 day.',
  },
  {
    id: 'opened_3_days',
    group: 'opened',
    label: '3+ days',
    hint: 'Opened the app on 3 or more different days in the last 14, most recent first. Same count as the Dashboard. Needs app 1.8.0 or newer.',
    empty: 'No one opened the app on 3 or more days.',
  },
  {
    id: 'opened_2_days',
    group: 'opened',
    label: '2 days',
    hint: 'Opened the app on exactly 2 different days in the last 14, most recent first. Same count as the Dashboard. Needs app 1.8.0 or newer.',
    empty: 'No one opened the app on exactly 2 days.',
  },
  {
    id: 'opened_1_day',
    group: 'opened',
    label: '1 day',
    hint: 'Opened the app on exactly 1 day in the last 14, most recent first. Same count as the Dashboard. Needs app 1.8.0 or newer.',
    empty: 'No one opened the app on exactly 1 day.',
  },
  {
    id: 'opened_today',
    group: 'opened',
    label: 'Today',
    hint: 'Opened the app today (IST). Needs app 1.8.0 or newer.',
    empty: 'No one has opened the app today yet.',
  },
  {
    id: 'opened_7_days',
    group: 'opened',
    label: 'Last 7 days',
    hint: 'Opened the app in the last 7 days, most recent first. Needs app 1.8.0 or newer.',
    empty: 'No one opened the app in the last 7 days.',
  },
  {
    id: 'opens_no_logs',
    group: 'attention',
    label: "Opens, doesn't log",
    hint: 'Opened the app in the last 7 days but added nothing (no expense, payment, project, vendor or labourer) in that time. Needs app 1.8.0 or newer.',
    empty: 'Everyone who opened the app this week also added something.',
  },
  {
    id: 'stopped_opening',
    group: 'attention',
    label: 'Stopped opening 7+ days',
    hint: 'Last opened the app more than 7 days ago, most recent first. Needs app 1.8.0 or newer.',
    empty: 'No one has stopped opening the app.',
  },
  {
    id: 'inactive',
    group: 'attention',
    label: 'Inactive 7+ days',
    hint: 'Have logged an expense before, but added nothing in the last 7 days. Most recently active first.',
    empty: 'No inactive users.',
  },
  {
    id: 'not_activated',
    group: 'attention',
    label: 'Not activated',
    hint: 'Have never logged an expense. Newest sign-ups first.',
    empty: 'Everyone has logged at least one expense.',
  },
  {
    id: 'trial_ending',
    group: 'attention',
    label: 'Trial ends in 7 days',
    hint: 'Free trials ending in the next 7 days, soonest first.',
    empty: 'No trials ending this week.',
  },
]
