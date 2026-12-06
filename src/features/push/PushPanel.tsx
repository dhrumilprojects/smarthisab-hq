import { Link } from 'react-router'
import LoadState from '../../components/ui/LoadState'
import SidePanel from '../../components/ui/SidePanel'
import Table from '../../components/ui/Table'
import type { PushCampaign } from '../../data/types'
import { formatDate, formatTime } from '../users/istFormat'
import { audienceLabel, openedText, sentText } from './pushLabels'
import { usePushRecipients } from './usePush'

// One push: the message, its numbers and everyone it went to
export default function PushPanel({ campaign, onClose }: { campaign: PushCampaign; onClose: () => void }) {
  const recipients = usePushRecipients(campaign.id)
  const stats = [
    { label: 'To', value: campaign.audience === 'user' ? campaign.userName : audienceLabel(campaign.audience) },
    { label: 'Users', value: campaign.users },
    { label: 'Phones sent', value: sentText(campaign) },
    { label: 'Opened', value: openedText(campaign) },
  ]

  return (
    <SidePanel label={`Push: ${campaign.title}`} onClose={onClose}>
      <div className="space-y-6 p-6">
        <div className="pr-10">
          <p className="text-xs text-gray-500">
            {formatDate(campaign.sentAt)}, {formatTime(campaign.sentAt)} · by {campaign.sentBy}
          </p>
          <h2 className="mt-1 text-lg font-semibold text-gray-900">{campaign.title}</h2>
          <p className="mt-1 text-sm whitespace-pre-line text-gray-700">{campaign.body}</p>
        </div>

        <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {stats.map(({ label, value }) => (
            <div key={label}>
              <dt className="text-xs text-gray-500">{label}</dt>
              <dd className="text-sm font-medium text-gray-900">{value}</dd>
            </div>
          ))}
        </dl>
        <p className="text-xs text-gray-500">
          Opens are counted only on app versions with push tracking, so users on older versions show as not opened.
        </p>

        <div className="overflow-hidden rounded-lg border border-gray-200">
          <LoadState
            data={recipients.data}
            error={recipients.isError}
            errorMessage="Couldn't load who it went to"
            emptyMessage="No one in this group had push on, so it went to no one."
          >
            {(rows) => (
              <Table columns={['Name', 'Phones', 'Opened']}>
                {rows.map((recipient) => (
                  <tr key={recipient.userId}>
                    <td className="px-5 py-3">
                      <Link to={`/users?user=${recipient.userId}`} className="font-medium text-gray-900 hover:underline">
                        {recipient.name}
                      </Link>
                    </td>
                    <td className="px-5 py-3 text-gray-600">{recipient.phones}</td>
                    <td className="px-5 py-3 text-gray-600">
                      {recipient.openedAt ? `${formatDate(recipient.openedAt)}, ${formatTime(recipient.openedAt)}` : '—'}
                    </td>
                  </tr>
                ))}
              </Table>
            )}
          </LoadState>
        </div>
      </div>
    </SidePanel>
  )
}
