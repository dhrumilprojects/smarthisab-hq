import {
  collection,
  doc,
  documentId,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore'
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage'
import { z } from 'zod'
import type { AnnouncementsRepo } from '../announcements'
import { db, storage } from './app'

// The app (lib/announcements.ts in the app repo) reads the same fields. Change both together.
const date = z
  .instanceof(Timestamp)
  .transform((value) => value.toDate())
  .nullable()
  .catch(null)

const announcementSchema = z.object({
  status: z.enum(['draft', 'live', 'archived']).catch('draft'),
  minAppVersion: z.string(),
  maxAppVersion: z.string().nullable().catch(null),
  priority: z.number().catch(0),
  startAt: date,
  endAt: date,
  slides: z.array(
    z.object({
      title: z.string(),
      body: z.string(),
      titleEn: z.string().nullable().catch(null),
      bodyEn: z.string().nullable().catch(null),
      imageUrl: z.string().nullable().catch(null),
    }),
  ),
  cta: z
    .object({ label: z.string(), labelEn: z.string().nullable().catch(null), route: z.string() })
    .nullable()
    .catch(null),
  updatedAt: date,
  updatedBy: z.string().nullable().catch(null),
})

// Written by the app (lib/announcements.ts) when it shows the carousel and when the user leaves it
const viewerSchema = z.object({
  appVersion: z.string().catch(''),
  shownAt: date,
  result: z.enum(['cta', 'close']).nullable().catch(null),
  slideIndex: z.number().nullable().catch(null),
  slideCount: z.number().nullable().catch(null),
})

const announcements = collection(db, 'announcements')

// Firestore's limit for an `in` query
const IN_LIMIT = 30

async function getUserNames(ids: string[]) {
  const names: Record<string, string> = {}
  for (let i = 0; i < ids.length; i += IN_LIMIT) {
    const chunk = ids.slice(i, i + IN_LIMIT)
    const snapshot = await getDocs(query(collection(db, 'users'), where(documentId(), 'in', chunk)))
    for (const userDoc of snapshot.docs) names[userDoc.id] = String(userDoc.get('name') || '')
  }
  return names
}

export const firebaseAnnouncementsRepo: AnnouncementsRepo = {
  async getAnnouncements() {
    const snapshot = await getDocs(query(announcements, orderBy('updatedAt', 'desc')))
    return snapshot.docs.flatMap((announcementDoc) => {
      const parsed = announcementSchema.safeParse(announcementDoc.data())
      return parsed.success ? [{ id: announcementDoc.id, ...parsed.data }] : []
    })
  },

  async saveAnnouncement(id, input, editorEmail) {
    const ref = id ? doc(announcements, id) : doc(announcements)
    await setDoc(
      ref,
      {
        ...input,
        // Only What's new carousels exist so far. The app skips kinds and templates it doesn't know.
        kind: 'whats_new',
        template: 'carousel',
        ...(id ? {} : { status: 'draft' }),
        updatedAt: serverTimestamp(),
        updatedBy: editorEmail,
      },
      { merge: true },
    )
    return ref.id
  },

  async setStatus(id, status, editorEmail) {
    await updateDoc(doc(announcements, id), { status, updatedAt: serverTimestamp(), updatedBy: editorEmail })
  },

  async getViewers(id) {
    const snapshot = await getDocs(query(collection(announcements, id, 'viewers'), orderBy('shownAt', 'desc')))
    const names = await getUserNames(snapshot.docs.map((viewerDoc) => viewerDoc.id))
    return snapshot.docs.flatMap((viewerDoc) => {
      const parsed = viewerSchema.safeParse(viewerDoc.data())
      if (!parsed.success) return []
      return [{ userId: viewerDoc.id, name: names[viewerDoc.id] || 'Unnamed user', ...parsed.data }]
    })
  },

  async uploadImage(file) {
    // Under announcements/, the only folder the Storage rules open. A new name each time,
    // so replacing an image never changes one a live announcement still points to.
    const name = `${Date.now()}-${file.name.replace(/[^\w.-]/g, '_')}`
    const uploaded = await uploadBytes(ref(storage, `announcements/images/${name}`), file, {
      contentType: file.type,
      cacheControl: 'public, max-age=31536000',
    })
    return getDownloadURL(uploaded.ref)
  },
}
