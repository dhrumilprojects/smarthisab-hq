import type { Announcement, AnnouncementInput, AnnouncementStatus, AnnouncementViewer } from './types'

// What's new announcements for the app. Admins write them; the app reads the live ones.
export type AnnouncementsRepo = {
  // All of them, most recently changed first
  getAnnouncements(): Promise<Announcement[]>
  // Creates a draft when `id` is null. Returns the id.
  saveAnnouncement(id: string | null, input: AnnouncementInput, editorEmail: string): Promise<string>
  setStatus(id: string, status: AnnouncementStatus, editorEmail: string): Promise<void>
  // Everyone the app showed it to, latest first
  getViewers(id: string): Promise<AnnouncementViewer[]>
  // Uploads a slide image and returns a public https link the app can show
  uploadImage(file: File): Promise<string>
}
