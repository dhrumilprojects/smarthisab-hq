import { collection, getCountFromServer, getDocs, query, Timestamp, where, type QueryDocumentSnapshot } from 'firebase/firestore'
import { z } from 'zod'
import type { ActiveDayBuckets, User, UserSegments } from '../types'
import { RECORD_COLLECTIONS } from './activityFirebase'
import { db } from './app'
import { toUser } from './user'

const DAY = 24 * 60 * 60 * 1000
const IST_OFFSET = 5.5 * 60 * 60 * 1000
// Records newer than this are read in one query per collection. Older expenses are only checked with a count.
const WINDOW_DAYS = 60
const ACTIVE_WINDOW_DAYS = 14

// Only who and when. Zod drops amounts and names.
const recordSchema = z.object({ userId: z.string(), createdAt: z.instanceof(Timestamp) })

// UTC getters on a shifted Date read IST wall-clock values (IST has no daylight saving)
function istDay(ms: number) {
  return new Date(ms + IST_OFFSET).toISOString().slice(0, 10)
}

// Every record users added since `since`: projects, expenses, all payments (client payments and bills paid),
// vendors and labourers. Uses the server `createdAt`, not an expense's `date`, which users backdate.
async function getRecentRecords(since: number) {
  const snapshots = await Promise.all(
    RECORD_COLLECTIONS.map((name) => getDocs(query(collection(db, name), where('createdAt', '>=', Timestamp.fromMillis(since))))),
  )
  return snapshots.flatMap((snapshot, i) =>
    snapshot.docs.flatMap((record) => {
      const parsed = recordSchema.safeParse(record.data())
      return parsed.success
        ? [{ collection: RECORD_COLLECTIONS[i], userId: parsed.data.userId, time: parsed.data.createdAt.toMillis() }]
        : []
    }),
  )
}

// Entry times of each user's records
function timesByUser(records: { userId: string; time: number }[]) {
  const times: Record<string, number[]> = {}
  for (const record of records) (times[record.userId] ??= []).push(record.time)
  return times
}

// Distinct IST days with any record in the last 14 days. Shared by the Users segments and the Dashboard.
// The user's Activity tab counts the same records (getUserActivitySummary).
export function activeDayCount(times: number[], now: number) {
  return new Set(times.filter((time) => time >= now - ACTIVE_WINDOW_DAYS * DAY).map(istDay)).size
}

// IST dates the user opened the app, newest last (app 1.8.0+, SMA-34). The app keeps the last 14.
const openDaysSchema = z.object({ activeDays: z.array(z.string()).catch([]) }).catch({ activeDays: [] })

// Distinct IST days the user opened the app in the last 14. Same window as activeDayCount.
function openDayCount(userData: unknown, now: number) {
  const since = istDay(now - ACTIVE_WINDOW_DAYS * DAY)
  return openDaysSchema.parse(userData).activeDays.filter((day) => day >= since).length
}

// Users by number of active days. Shared by the Dashboard counts and the Users chips, so they always agree.
export function activeBucket(days: number) {
  if (days >= 3) return 'active'
  if (days === 2) return 'two_days'
  if (days === 1) return 'one_day'
  return null
}

// IDs of app accounts that belong to HQ staff (test and internal accounts), matched by email
function staffIdsIn(userDocs: QueryDocumentSnapshot[], staffDocs: QueryDocumentSnapshot[]) {
  const staffEmails = staffDocs.map((staff) => staff.id.toLowerCase())
  return userDocs
    .filter((userDoc) => staffEmails.includes(toUser(userDoc.id, userDoc.data(), null).email.toLowerCase()))
    .map((userDoc) => userDoc.id)
}

// Newest sign-up first. Users without a sign-up date go last.
function bySignup(a: User, b: User) {
  return (b.createdAt?.getTime() ?? 0) - (a.createdAt?.getTime() ?? 0)
}

export async function getUserSegments(): Promise<UserSegments> {
  const now = Date.now()
  const [userDocs, subscriptionDocs, staffDocs, records] = await Promise.all([
    getDocs(collection(db, 'users')),
    getDocs(collection(db, 'subscriptions')),
    getDocs(collection(db, 'hq_users')),
    getRecentRecords(now - WINDOW_DAYS * DAY),
  ])

  // Subscription doc IDs are user IDs
  const subscriptions = Object.fromEntries(subscriptionDocs.docs.map((subscription) => [subscription.id, subscription.data()]))
  const users = userDocs.docs.map((userDoc) => toUser(userDoc.id, userDoc.data(), subscriptions[userDoc.id]))

  const times = timesByUser(records)
  const lastRecord = (user: User) => Math.max(...times[user.id])
  // HQ staff aren't counted in the active-day buckets, same as on the Dashboard
  const staffIds = staffIdsIn(userDocs.docs, staffDocs.docs)
  const bucket = (user: User) => (staffIds.includes(user.id) ? null : activeBucket(activeDayCount(times[user.id], now)))

  // Activated means logged an expense at least once (SMA-26). Users with none in the window get a count.
  const expenseInWindow = Object.fromEntries(
    records.filter((record) => record.collection === 'expenses').map((record) => [record.userId, true]),
  )
  const noRecentExpense = users.filter((user) => !expenseInWindow[user.id])
  const loggedBefore = await Promise.all(
    noRecentExpense.map(
      async (user) =>
        (await getCountFromServer(query(collection(db, 'expenses'), where('userId', '==', user.id)))).data().count > 0,
    ),
  )
  const notActivated = noRecentExpense.filter((_, i) => !loggedBefore[i])
  // Activated, but added nothing in the last 7 days
  const lapsed = users.filter(
    (user) => !notActivated.includes(user) && !times[user.id]?.some((time) => time >= now - 7 * DAY),
  )

  const recent = users.filter((user) => times[user.id])
  // App opens. HQ staff are left out, as in the active-day buckets.
  const lastOpened = (user: User) => user.lastActiveAt?.getTime() ?? 0
  const openers = users.filter((user) => user.lastActiveAt && !staffIds.includes(user.id)).sort((a, b) => lastOpened(b) - lastOpened(a))
  const openedThisWeek = openers.filter((user) => lastOpened(user) >= now - 7 * DAY)
  // Days the app was opened, counted like the active days above
  const openDays = Object.fromEntries(userDocs.docs.map((userDoc) => [userDoc.id, openDayCount(userDoc.data(), now)]))
  const openBucket = (user: User) => (staffIds.includes(user.id) ? null : activeBucket(openDays[user.id]))
  const trialEndsAt = (user: User) => user.subscription?.endsAt.getTime() ?? 0

  return {
    // Most recent record first
    active: recent.filter((user) => bucket(user) === 'active').sort((a, b) => lastRecord(b) - lastRecord(a)),
    two_days: recent.filter((user) => bucket(user) === 'two_days').sort((a, b) => lastRecord(b) - lastRecord(a)),
    one_day: recent.filter((user) => bucket(user) === 'one_day').sort((a, b) => lastRecord(b) - lastRecord(a)),
    // Most recently opened first
    opened_3_days: openers.filter((user) => openBucket(user) === 'active'),
    opened_2_days: openers.filter((user) => openBucket(user) === 'two_days'),
    opened_1_day: openers.filter((user) => openBucket(user) === 'one_day'),
    opened_today: openers.filter((user) => istDay(lastOpened(user)) === istDay(now)),
    opened_7_days: openedThisWeek,
    opens_no_logs: openedThisWeek.filter((user) => !times[user.id]?.some((time) => time >= now - 7 * DAY)),
    stopped_opening: openers.filter((user) => lastOpened(user) < now - 7 * DAY),
    // Most recently lapsed first, then those who stopped before the window
    inactive: [
      ...lapsed.filter((user) => times[user.id]).sort((a, b) => lastRecord(b) - lastRecord(a)),
      ...lapsed.filter((user) => !times[user.id]).sort(bySignup),
    ],
    not_activated: notActivated.sort(bySignup),
    // Soonest first
    trial_ending: users
      .filter((user) => user.subscription?.plan === 'trial' && trialEndsAt(user) > now && trialEndsAt(user) <= now + 7 * DAY)
      .sort((a, b) => trialEndsAt(a) - trialEndsAt(b)),
  }
}

// IDs of app accounts that belong to HQ staff (test and internal accounts), matched by email
export async function getStaffUserIds() {
  const [userDocs, staffDocs] = await Promise.all([getDocs(collection(db, 'users')), getDocs(collection(db, 'hq_users'))])
  return staffIdsIn(userDocs.docs, staffDocs.docs)
}

// Users by number of active days. HQ staff are left out. Users with no active days are not counted.
export async function getActiveDayBuckets(): Promise<ActiveDayBuckets> {
  const now = Date.now()
  const [staffIds, records] = await Promise.all([getStaffUserIds(), getRecentRecords(now - ACTIVE_WINDOW_DAYS * DAY)])
  const times = timesByUser(records.filter((record) => !staffIds.includes(record.userId)))

  const buckets = Object.values(times).map((userTimes) => activeBucket(activeDayCount(userTimes, now)))
  return {
    active: buckets.filter((bucket) => bucket === 'active').length,
    twoDays: buckets.filter((bucket) => bucket === 'two_days').length,
    oneDay: buckets.filter((bucket) => bucket === 'one_day').length,
  }
}

// Users by number of days they opened the app. HQ staff are left out. Users with no open days are not counted.
export async function getOpenDayBuckets(): Promise<ActiveDayBuckets> {
  const now = Date.now()
  const [userDocs, staffDocs] = await Promise.all([getDocs(collection(db, 'users')), getDocs(collection(db, 'hq_users'))])
  const staffIds = staffIdsIn(userDocs.docs, staffDocs.docs)

  const buckets = userDocs.docs
    .filter((userDoc) => !staffIds.includes(userDoc.id))
    .map((userDoc) => activeBucket(openDayCount(userDoc.data(), now)))
  return {
    active: buckets.filter((bucket) => bucket === 'active').length,
    twoDays: buckets.filter((bucket) => bucket === 'two_days').length,
    oneDay: buckets.filter((bucket) => bucket === 'one_day').length,
  }
}
