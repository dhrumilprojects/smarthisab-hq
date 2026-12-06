import Table from '../../components/ui/Table'
import type { PushCampaign } from '../../data/types'
import { formatDate, formatTime } from '../users/istFormat'
import { audienceLabel, openedText, sentText } from './pushLabels'

type Props = {
  campaigns: PushCampaign[]
  onOpen: (campaign: PushCampaign) => void
  // Push whose panel is open
  selectedId?: string
}

export default function PushHistoryTable({ campaigns, onOpen, selectedId }: Props) {
  return (
    <Table columns={['Sent on', 'Title', 'To', 'By', 'Phones sent', 'Opened']}>
      {campaigns.map((campaign) => (
        <tr
          key={campaign.id}
          // Clicking a row while the panel is open swaps it to this push instead of closing it
          data-panel-trigger
          onClick={() => onOpen(campaign)}
          className={`cursor-pointer ${campaign.id === selectedId ? 'bg-brand-50' : 'hover:bg-gray-50'}`}
        >
          <td className="px-5 py-3 whitespace-nowrap text-gray-600">
            {formatDate(campaign.sentAt)}, {formatTime(campaign.sentAt)}
          </td>
          <td className="px-5 py-3">
            <span title={campaign.body} className="block max-w-64 truncate font-medium text-gray-900">
              {campaign.title}
            </span>
          </td>
          <td className="px-5 py-3 text-gray-600">
            {campaign.audience === 'user' ? campaign.userName : audienceLabel(campaign.audience)}
          </td>
          <td className="px-5 py-3 text-gray-600">{campaign.sentBy.split('@')[0]}</td>
          <td className="px-5 py-3 text-gray-600">{sentText(campaign)}</td>
          <td className="px-5 py-3 text-gray-600">{openedText(campaign)}</td>
        </tr>
      ))}
    </Table>
  )
}
