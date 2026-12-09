import { useState } from 'react'
import { useAuth } from '../../auth/auth'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import LoadState from '../../components/ui/LoadState'
import PageHeader from '../../components/ui/PageHeader'
import type { Announcement } from '../../data/types'
import AnnouncementPanel from './AnnouncementPanel'
import AnnouncementsTable from './AnnouncementsTable'
import { useAnnouncements } from './useAnnouncements'

// Everyone sees the list. Only admins can write or publish (Firestore rules check too).
export default function AnnouncementsPage() {
  const isAdmin = useAuth()?.role === 'admin'
  const announcements = useAnnouncements()
  const [open, setOpen] = useState<Announcement | 'new' | null>(null)

  return (
    <>
      <div className="flex items-start justify-between gap-4">
        <PageHeader
          title="What's new"
          description="Slides the app shows once after an update, for features added since the user's last version. Write them as a draft, then set them live once that app version is in the Play Store."
        />
        {isAdmin && (
          <span data-panel-trigger>
            <Button variant="primary" onClick={() => setOpen('new')}>
              New
            </Button>
          </span>
        )}
      </div>

      <div className="mt-8">
        <Card>
          <LoadState
            data={announcements.data}
            error={announcements.isError}
            errorMessage="Couldn't load the announcements"
            emptyMessage="No announcements yet."
          >
            {(rows) => (
              <AnnouncementsTable
                announcements={rows}
                onOpen={setOpen}
                selectedId={open === 'new' ? undefined : open?.id}
              />
            )}
          </LoadState>
        </Card>
      </div>

      {open && (
        <AnnouncementPanel
          // A fresh form for each announcement
          key={open === 'new' ? 'new' : open.id}
          announcement={open === 'new' ? null : open}
          canEdit={isAdmin}
          onClose={() => setOpen(null)}
        />
      )}
    </>
  )
}
