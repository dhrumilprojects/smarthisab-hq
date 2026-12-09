import { collection, doc, getDocs, orderBy, query, serverTimestamp, setDoc, Timestamp, updateDoc } from 'firebase/firestore'
import { z } from 'zod'
import type { AnnouncementsRepo } from '../announcements'
import { db } from './app'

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
    z.object({ title: z.string(), body: z.string(), imageUrl: z.string().nullable().catch(null) }),
  ),
  cta: z.object({ label: z.string(), route: z.string() }).nullable().catch(null),
  updatedAt: date,
  updatedBy: z.string().nullable().catch(null),
})

const announcements = collection(db, 'announcements')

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
}
