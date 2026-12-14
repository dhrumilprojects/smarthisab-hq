import type { ActivationResult, PushAudience, PushCampaign, PushRecipient } from './types'

// Push notifications HQ sends to app users, and their history
export type PushRepo = {
  // Sends to every phone of the given users and saves it in the history. Users marked "Do not contact" are
  // left out. `total` is how many phones it was meant for, `sent` how many it went to. Admins only.
  sendCampaign(
    audience: Exclude<PushAudience, 'user'>,
    userIds: string[],
    message: { title: string; body: string },
  ): Promise<{ sent: number; total: number }>
  // The latest 50, newest first
  getCampaigns(): Promise<PushCampaign[]>
  // Everyone the push went to: who opened it first (latest first), then by name
  getRecipients(pushId: string): Promise<PushRecipient[]>
  // Everyone in the new-user push test who was sent the push or held back, with what they added after
  getActivationResults(): Promise<ActivationResult[]>
}
