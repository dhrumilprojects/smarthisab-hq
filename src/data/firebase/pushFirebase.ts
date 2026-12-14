import { collection, getDocs, limit, orderBy, query, Timestamp, where } from 'firebase/firestore'
import { httpsCallable } from 'firebase/functions'
import { z } from 'zod'
import type { PushRepo } from '../push'
import { RECORD_COLLECTIONS } from './activityFirebase'
import { db, functions } from './app'

const DAY = 24 * 60 * 60 * 1000

// Written only by the Cloud Functions in the app repo (functions/src/index.ts)
const campaignSchema = z.object({
  title: z.string(),
  body: z.string(),
  audience: z.enum([
    'all',
    'active',
    'two_days',
    'one_day',
    'opened_today',
    'opened_7_days',
    'opens_no_logs',
    'stopped_opening',
    'user',
    'activation_24h',
  ]),
  userId: z.string().nullable().catch(null),
  userName: z.string().nullable().catch(null),
  sentBy: z.string(),
  // Missing for a moment while the server write is pending
  sentAt: z.instanceof(Timestamp).nullable().catch(null),
  users: z.number(),
  phones: z.number(),
  sent: z.number().nullable(),
  opened: z.number(),
})

const recipientSchema = z.object({
  name: z.string(),
  phones: z.number(),
  openedAt: z.instanceof(Timestamp).nullable().catch(null),
})

// Set on users/{uid} by the Cloud Functions at the planned send time (SMA-112)
const activationSchema = z.object({
  activationPushResult: z.enum(['sent', 'held_back']),
  activationPushScheduledFor: z.instanceof(Timestamp),
})

// What the user added in the 24 hours after the planned send time
async function addedAfter(userId: string, plannedAt: Timestamp) {
  const end = Timestamp.fromMillis(plannedAt.toMillis() + DAY)
  const added = await Promise.all(
    RECORD_COLLECTIONS.map(async (name) => {
      // Same index as the user's activity log: userId, then createdAt newest first
      const snapshot = await getDocs(
        query(
          collection(db, name),
          where('userId', '==', userId),
          where('createdAt', '>=', plannedAt),
          where('createdAt', '<', end),
          orderBy('createdAt', 'desc'),
        ),
      )
      // Payments against an expense are money paid out, not client payments
      const docs = name === 'payments' ? snapshot.docs.filter((d) => !d.get('expenseId')) : snapshot.docs
      return { name, any: docs.length > 0 }
    }),
  )
  return {
    finished: end.toMillis() <= Date.now(),
    addedExpenseOrIncome: added.some(({ name, any }) => any && (name === 'expenses' || name === 'payments')),
    addedAnything: added.some(({ any }) => any),
  }
}

export const firebasePushRepo: PushRepo = {
  // Sends through a Cloud Function: only the server may call Expo, and it saves the history
  async sendCampaign(audience, userIds, { title, body }) {
    // Sending to every phone can take longer than the default 70 seconds
    const send = httpsCallable<unknown, { sent: number; total: number }>(functions, 'hqSendPushCampaign', {
      timeout: 300_000,
    })
    return (await send({ audience, userIds, title, body })).data
  },

  async getCampaigns() {
    const snapshot = await getDocs(query(collection(db, 'push_campaigns'), orderBy('sentAt', 'desc'), limit(50)))
    return snapshot.docs.flatMap((campaignDoc) => {
      const parsed = campaignSchema.safeParse(campaignDoc.data())
      if (!parsed.success) return []
      return [{ id: campaignDoc.id, ...parsed.data, sentAt: parsed.data.sentAt?.toDate() ?? new Date() }]
    })
  },

  async getRecipients(pushId) {
    const snapshot = await getDocs(collection(db, 'push_campaigns', pushId, 'recipients'))
    return snapshot.docs
      .flatMap((recipientDoc) => {
        const parsed = recipientSchema.safeParse(recipientDoc.data())
        if (!parsed.success) return []
        return [{ userId: recipientDoc.id, ...parsed.data, openedAt: parsed.data.openedAt?.toDate() ?? null }]
      })
      .sort(
        (a, b) =>
          (b.openedAt?.getTime() ?? 0) - (a.openedAt?.getTime() ?? 0) || a.name.localeCompare(b.name),
      )
  },

  async getActivationResults() {
    const snapshot = await getDocs(
      query(collection(db, 'users'), where('activationPushResult', 'in', ['sent', 'held_back'])),
    )
    return Promise.all(
      snapshot.docs.flatMap((userDoc) => {
        const parsed = activationSchema.safeParse(userDoc.data())
        if (!parsed.success) return []
        const { activationPushResult, activationPushScheduledFor } = parsed.data
        return [
          addedAfter(userDoc.id, activationPushScheduledFor).then((added) => ({
            userId: userDoc.id,
            group: activationPushResult,
            plannedAt: activationPushScheduledFor.toDate(),
            ...added,
          })),
        ]
      }),
    )
  },
}
