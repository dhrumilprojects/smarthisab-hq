import Badge from '../../components/ui/Badge'
import Table from '../../components/ui/Table'
import type { Announcement } from '../../data/types'
import { formatDate } from '../users/istFormat'
import { STATUS_LABEL, STATUS_TONE } from './announcementLabels'

type Props = {
  announcements: Announcement[]
  onOpen: (announcement: Announcement) => void
  // Announcement whose panel is open
  selectedId?: string
}

export default function AnnouncementsTable({ announcements, onOpen, selectedId }: Props) {
  return (
    <Table columns={['Title', 'Status', 'App version', 'Priority', 'Slides', 'Updated']}>
      {announcements.map((announcement) => (
        <tr
          key={announcement.id}
          data-panel-trigger
          onClick={() => onOpen(announcement)}
          className={`cursor-pointer ${announcement.id === selectedId ? 'bg-brand-50' : 'hover:bg-gray-50'}`}
        >
          <td className="px-5 py-3">
            <span className="block max-w-72 truncate font-medium text-gray-900">{announcement.slides[0]?.title}</span>
          </td>
          <td className="px-5 py-3">
            <Badge tone={STATUS_TONE[announcement.status]}>{STATUS_LABEL[announcement.status]}</Badge>
          </td>
          <td className="px-5 py-3 whitespace-nowrap text-gray-600">
            {announcement.maxAppVersion
              ? `${announcement.minAppVersion} – ${announcement.maxAppVersion}`
              : `${announcement.minAppVersion} and later`}
          </td>
          <td className="px-5 py-3 text-gray-600">{announcement.priority}</td>
          <td className="px-5 py-3 text-gray-600">{announcement.slides.length}</td>
          <td className="px-5 py-3 whitespace-nowrap text-gray-600">
            {announcement.updatedAt ? formatDate(announcement.updatedAt) : '—'}
            {announcement.updatedBy && ` · ${announcement.updatedBy.split('@')[0]}`}
          </td>
        </tr>
      ))}
    </Table>
  )
}
