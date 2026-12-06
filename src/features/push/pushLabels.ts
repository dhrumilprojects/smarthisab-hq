import type { PushAudience, PushCampaign } from '../../data/types'

// Who a push can go to from the Push page. The activity groups match the Users page chips.
export const AUDIENCES: { id: Exclude<PushAudience, 'user'>; label: string; hint: string }[] = [
  { id: 'all', label: 'All users', hint: 'Everyone who has signed up.' },
  { id: 'active', label: 'Active (3+ days)', hint: 'Logged expenses on 3 or more different days in the last 14.' },
  { id: 'two_days', label: '2 days', hint: 'Logged expenses on exactly 2 different days in the last 14.' },
  { id: 'one_day', label: '1 day', hint: 'Logged expenses on exactly 1 day in the last 14.' },
]

export function audienceLabel(audience: PushAudience) {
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
