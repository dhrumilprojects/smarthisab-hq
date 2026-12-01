// Read-only: lists users whose createdAt is missing or not a string, and counts today's signups.
import { applicationDefault, initializeApp } from 'firebase-admin/app'
import { getFirestore } from 'firebase-admin/firestore'
initializeApp({ credential: applicationDefault() })
const docs = (await getFirestore().collection('users').get()).docs
const bad = docs.filter((d) => typeof d.get('createdAt') !== 'string')
console.log(docs.length, 'users;', bad.length, 'without string createdAt')
for (const d of bad.slice(0, 40)) console.log(d.id, JSON.stringify(d.get('createdAt')), Object.keys(d.data()).join(','))
const today = new Date(); today.setHours(0,0,0,0)
console.log('today (>= local midnight):', docs.filter((d) => d.get('createdAt') >= today.toISOString()).length, 'since', today.toISOString())
