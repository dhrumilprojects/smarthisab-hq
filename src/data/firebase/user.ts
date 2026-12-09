import { Timestamp } from 'firebase/firestore'
import { z } from 'zod'
import type { User } from '../types'
import { toSubscription } from './subscription'

// When the user last opened the app: first open of each IST day (app 1.8.0+, SMA-34).
// Early builds wrote an ISO string, so accept either.
export const lastActiveSchema = z
  .union([z.instanceof(Timestamp).transform((value) => value.toDate()), z.iso.datetime({ offset: true }).transform((value) => new Date(value))])
  .nullable()
  .catch(null)

export const userSchema = z.object({
  name: z.string().optional(),
  email: z.string().optional(),
  phoneNumber: z.string().optional(),
  createdAt: z.string().optional(),
  // Expo push tokens, one per phone (app SMA-66)
  pushTokens: z.array(z.string()).optional().catch(undefined),
  lastActiveAt: lastActiveSchema.optional(),
  // App version at the last open, written with lastActiveAt
  lastAppVersion: z.string().optional().catch(undefined),
  // Saved by app 2.0.0+ (SMA-75). Missing or unknown means Hindi (Hinglish).
  language: z.enum(['hi-Latn', 'en']).optional().catch(undefined),
})

// A `users` doc plus its `subscriptions` doc (same ID) as the User the table shows
export function toUser(id: string, data: unknown, subscriptionData: unknown): User {
  const user = userSchema.catch({}).parse(data)
  return {
    id,
    name: user.name || 'Unnamed user',
    email: user.email ?? '',
    phone: user.phoneNumber || null,
    createdAt: user.createdAt ? new Date(user.createdAt) : null,
    subscription: toSubscription(subscriptionData),
    pushDevices: user.pushTokens?.length ?? 0,
    lastActiveAt: user.lastActiveAt ?? null,
    appVersion: user.lastAppVersion || null,
    language: user.language ?? 'hi-Latn',
  }
}
