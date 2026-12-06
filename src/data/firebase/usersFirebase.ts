import {
  collection,
  doc,
  documentId,
  getCountFromServer,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  startAfter,
  where,
} from 'firebase/firestore'
import { httpsCallable } from 'firebase/functions'
import { z } from 'zod'
import type { UsersRepo } from '../users'
import { getUserActivity, getUserActivitySummary } from './activityFirebase'
import { db, functions } from './app'
import { countUserProjects, getUserReport } from './reportFirebase'
import { getUserSegments } from './segmentsFirebase'
import { toSubscription } from './subscription'
import { toUser, userSchema } from './user'

const PAGE_SIZE = 25

// Labels saved by older app versions
const LEGACY_PROFESSIONS: Record<string, string> = { Electricians: 'Electrician', Civil: 'Civil contractor' }

const detailSchema = userSchema.extend({
  profession: z.string().optional(),
  // What the user typed after picking "Other"
  otherProfession: z.string().optional(),
  // Missing for users who signed up before the tour existed
  onboardingTour: z.enum(['project', 'expense', 'income', 'review', 'done', 'skipped']).optional().catch(undefined),
})

export const firebaseUsersRepo: UsersRepo = {
  // The cursor is the last user's doc ID. Fetches one extra user to know if there's a next page.
  async getUsers(cursor) {
    const usersQuery = query(collection(db, 'users'), orderBy('createdAt', 'desc'), limit(PAGE_SIZE + 1))
    const snapshot = await getDocs(
      cursor ? query(usersQuery, startAfter(await getDoc(doc(db, 'users', cursor)))) : usersQuery,
    )
    const userDocs = snapshot.docs.slice(0, PAGE_SIZE)

    // Subscription doc IDs are user IDs. One `in` query covers the page (Firestore allows up to 30).
    const subscriptions = userDocs.length
      ? await getDocs(
          query(
            collection(db, 'subscriptions'),
            where(
              documentId(),
              'in',
              userDocs.map((userDoc) => userDoc.id),
            ),
          ),
        )
      : null

    return {
      users: userDocs.map((userDoc) =>
        toUser(userDoc.id, userDoc.data(), subscriptions?.docs.find((s) => s.id === userDoc.id)?.data()),
      ),
      nextCursor: snapshot.docs.length > PAGE_SIZE ? snapshot.docs[PAGE_SIZE - 1].id : null,
    }
  },

  // Same ordering as getUsers, so docs without createdAt are left out of the count too
  async countListedUsers() {
    return (await getCountFromServer(query(collection(db, 'users'), orderBy('createdAt')))).data().count
  },

  // Sorted here, not with orderBy, so users without createdAt are kept (they go last)
  async getAllUsers() {
    const snapshot = await getDocs(collection(db, 'users'))
    return snapshot.docs
      .map((userDoc) => toUser(userDoc.id, userDoc.data(), undefined))
      .sort((a, b) => (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0))
  },

  // Runs in a Cloud Function because the client can't delete other Auth accounts
  async deleteUser(id) {
    await httpsCallable(functions, 'hqDeleteUser')({ userId: id })
  },

  // Push goes through Expo's service, which only the server can call with our credentials
  async sendPush(id, { title, body }) {
    const result = await httpsCallable<unknown, { sent: number }>(functions, 'hqSendPush')({ userId: id, title, body })
    return result.data.sent
  },

  async broadcastPush({ title, body }) {
    // Sending to every phone can take longer than the default 70 seconds
    const call = httpsCallable<unknown, { sent: number; total: number }>(functions, 'hqBroadcastPush', { timeout: 300_000 })
    const result = await call({ title, body })
    return result.data
  },

  async getUserDetail(id) {
    const [userDoc, subscription] = await Promise.all([
      getDoc(doc(db, 'users', id)),
      getDoc(doc(db, 'subscriptions', id)),
    ])
    if (!userDoc.exists()) return null

    const user = detailSchema.catch({}).parse(userDoc.data())
    const profession = user.profession && (LEGACY_PROFESSIONS[user.profession] ?? user.profession)
    return {
      id,
      name: user.name || 'Unnamed user',
      email: user.email ?? '',
      phone: user.phoneNumber || null,
      profession: (profession === 'Other' && user.otherProfession) || profession || null,
      createdAt: user.createdAt ? new Date(user.createdAt) : null,
      subscription: toSubscription(subscription.data()),
      tourStep: user.onboardingTour ?? null,
      // Same fields the app checks before it stops asking for profile details
      missingProfile: [
        ...(user.name?.trim() ? [] : ['name' as const]),
        ...(user.phoneNumber ? [] : ['phone' as const]),
        ...(user.profession ? [] : ['profession' as const]),
      ],
      pushDevices: user.pushTokens?.length ?? 0,
    }
  },

  getUserActivitySummary,
  getUserActivity,
  getUserSegments,
  countUserProjects,
  getUserReport,
}
