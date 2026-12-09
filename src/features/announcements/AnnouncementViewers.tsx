import { Link } from 'react-router'
import Badge from '../../components/ui/Badge'
import LoadState from '../../components/ui/LoadState'
import Table from '../../components/ui/Table'
import type { AnnouncementViewer } from '../../data/types'
import { formatDate, formatTime } from '../users/istFormat'
import { useAnnouncementViewers } from './useAnnouncements'

const RESULT = {
  cta: { label: 'Tapped button', tone: 'success' },
  close: { label: 'Closed', tone: 'neutral' },
  none: { label: 'No action', tone: 'warning' },
} as const

function percent(part: number, total: number) {
  return total ? ` (${Math.round((part / total) * 100)}%)` : ''
}

function slideText(viewer: AnnouncementViewer) {
  if (viewer.slideIndex === null || viewer.slideCount === null) return '—'
  return `${viewer.slideIndex + 1} of ${viewer.slideCount}`
}

// Who the app showed an announcement to, and whether they tapped its button or closed it (SMA-101)
export default function AnnouncementViewers({ announcementId }: { announcementId: string }) {
  const viewers = useAnnouncementViewers(announcementId)
  const rows = viewers.data ?? []
  const count = (result: AnnouncementViewer['result']) => rows.filter((viewer) => viewer.result === result).length
  const stats = [
    { label: 'Shown', value: rows.length },
    { label: 'Tapped button', value: `${count('cta')}${percent(count('cta'), rows.length)}` },
    { label: 'Closed', value: `${count('close')}${percent(count('close'), rows.length)}` },
    { label: 'No action', value: count(null) },
  ]

  return (
    <section className="space-y-3 border-t border-gray-200 pt-6">
      <h3 className="text-sm font-medium text-gray-900">Who saw it</h3>
      {viewers.data && (
        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {stats.map(({ label, value }) => (
            <div key={label}>
              <dt className="text-xs text-gray-500">{label}</dt>
              <dd className="text-sm font-medium text-gray-900">{value}</dd>
            </div>
          ))}
        </dl>
      )}
      <p className="text-xs text-gray-500">
        Counted only on app versions with this tracking. No action means the app was closed while it was showing.
      </p>
      <div className="overflow-hidden rounded-lg border border-gray-200">
        <LoadState
          data={viewers.data}
          error={viewers.isError}
          errorMessage="Couldn't load who saw it"
          emptyMessage="No one has seen it yet."
        >
          {(list) => (
            <Table columns={['Name', 'Result', 'Slide', 'Shown']}>
              {list.map((viewer) => {
                const result = RESULT[viewer.result ?? 'none']
                return (
                  <tr key={viewer.userId}>
                    <td className="px-5 py-3">
                      <Link to={`/users?user=${viewer.userId}`} className="font-medium text-gray-900 hover:underline">
                        {viewer.name}
                      </Link>
                      {viewer.appVersion && <p className="text-xs text-gray-500">App {viewer.appVersion}</p>}
                    </td>
                    <td className="px-5 py-3">
                      <Badge tone={result.tone}>{result.label}</Badge>
                    </td>
                    <td className="px-5 py-3 text-gray-600">{slideText(viewer)}</td>
                    <td className="px-5 py-3 text-gray-600">
                      {viewer.shownAt ? `${formatDate(viewer.shownAt)}, ${formatTime(viewer.shownAt)}` : '—'}
                    </td>
                  </tr>
                )
              })}
            </Table>
          )}
        </LoadState>
      </div>
    </section>
  )
}
