import type { PushAudience, PushCampaign } from '../../data/types'

// Who a push can go to from the Push page. The groups match the Users page chips.
export const AUDIENCES: { id: Exclude<PushAudience, 'user'>; label: string; hint: string }[] = [
  { id: 'all', label: 'All users', hint: 'Everyone who has signed up.' },
  { id: 'active', label: 'Active (3+ days)', hint: 'Added an expense, payment, project, vendor or labourer on 3 or more different days in the last 14.' },
  { id: 'two_days', label: '2 days', hint: 'Added an expense, payment, project, vendor or labourer on exactly 2 different days in the last 14.' },
  { id: 'one_day', label: '1 day', hint: 'Added an expense, payment, project, vendor or labourer on exactly 1 day in the last 14.' },
  { id: 'opened_today', label: 'Opened today', hint: 'Opened the app today (IST).' },
  { id: 'opened_7_days', label: 'Opened in 7 days', hint: 'Opened the app in the last 7 days.' },
  { id: 'opens_no_logs', label: "Opens, doesn't log", hint: 'Opened the app in the last 7 days but added nothing in that time.' },
  { id: 'stopped_opening', label: 'Stopped opening 7+ days', hint: 'Last opened the app more than 7 days ago.' },
]

export function audienceLabel(audience: PushCampaign['audience']) {
  if (audience === 'activation_24h') return 'New, nothing added (auto)'
  return AUDIENCES.find((a) => a.id === audience)?.label ?? 'One user'
}

// "12 (30%)" of the users it went to
export function openedText(campaign: PushCampaign) {
  if (campaign.users === 0) return '—'
  return `${campaign.opened} (${Math.round((campaign.opened / campaign.users) * 100)}%)`
}

// "40 of 42", or "Sending…" until Expo has answered
export function sentText(campaign: PushCampaign) {
  return campaign.sent === null ? 'Sending…' : `${campaign.sent} of ${campaign.phones}`
}
