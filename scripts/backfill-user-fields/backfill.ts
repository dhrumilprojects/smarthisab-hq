// One-off: fills users/{uid}.email and .createdAt from the Auth account when the doc has none.
// Docs created by a partial merge (app opens, tour step) miss these, which hides them from HQ lists and charts.
// This script WRITES. It is a dry run unless you pass --apply.
// Usage: node scripts/backfill-user-fields/backfill.ts [--apply] [--uid <uid>]

import { parseArgs } from 'node:util'
import { applicationDefault, initializeApp } from 'firebase-admin/app'
import { getAuth } from 'firebase-admin/auth'
import { getFirestore } from 'firebase-admin/firestore'

const { values: args } = parseArgs({
  options: { apply: { type: 'boolean', default: false }, uid: { type: 'string' } },
})

initializeApp({ credential: applicationDefault() })
const db = getFirestore()
const auth = getAuth()

const docs = args.uid ? [await db.doc(`users/${args.uid}`).get()] : (await db.collection('users').get()).docs

let changed = 0
for (const userDoc of docs) {
  if (!userDoc.exists) continue
  const hasEmail = typeof userDoc.get('email') === 'string' && userDoc.get('email')
  const hasCreatedAt = typeof userDoc.get('createdAt') === 'string' && userDoc.get('createdAt')
  if (hasEmail && hasCreatedAt) continue

  const authUser = await auth.getUser(userDoc.id).catch(() => null)
  if (!authUser) {
    console.log(`skip ${userDoc.id}: no Auth account`)
    continue
  }
  // The app stores createdAt as an ISO string
  const update = {
    ...(!hasEmail && authUser.email ? { email: authUser.email } : {}),
    ...(!hasCreatedAt ? { createdAt: new Date(authUser.metadata.creationTime).toISOString() } : {}),
  }
  if (Object.keys(update).length === 0) continue
  console.log(`${args.apply ? 'set' : 'would set'} ${userDoc.id}`, update)
  if (args.apply) await userDoc.ref.update(update)
  changed++
}
console.log(`\n${docs.length} users, ${changed} ${args.apply ? 'updated' : 'to update'}`)
