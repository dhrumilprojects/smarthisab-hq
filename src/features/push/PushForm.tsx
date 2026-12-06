import { useState } from 'react'
import Button from '../../components/ui/Button'
import Chip from '../../components/ui/Chip'
import Input from '../../components/ui/Input'
import Textarea from '../../components/ui/Textarea'
import type { PushAudience, User } from '../../data/types'
import { AUDIENCES } from './pushLabels'
import { useSendCampaign } from './usePush'

type Props = {
  audience: Exclude<PushAudience, 'user'>
  onAudienceChange: (audience: Exclude<PushAudience, 'user'>) => void
  // Who it will go to. undefined while loading.
  recipients: User[] | undefined
}

// Writes and sends a push to the picked audience. Admins only: callers check the role.
export default function PushForm({ audience, onAudienceChange, recipients }: Props) {
  const send = useSendCampaign()
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const phones = recipients?.reduce((sum, user) => sum + user.pushDevices, 0)
  const audienceInfo = AUDIENCES.find((a) => a.id === audience)

  if (send.isSuccess) {
    const { sent, total } = send.data
    return (
      <div className="space-y-3 p-5">
        <p className={`text-sm ${sent > 0 ? 'text-gray-900' : 'text-amber-700'}`}>
          {total === 0 ? 'Not sent: no one in this group has push on.' : `Sent to ${sent} of ${total} phones ✓`}
        </p>
        <Button
          onClick={() => {
            send.reset()
            setTitle('')
            setBody('')
          }}
        >
          Write another
        </Button>
      </div>
    )
  }

  return (
    <form
      className="space-y-4 p-5"
      onSubmit={(event) => {
        event.preventDefault()
        if (!recipients) return
        const confirmed = window.confirm(
          `Send "${title.trim()}" to ${recipients.length} users (${phones} phones)?\n\nA push cannot be taken back.`,
        )
        if (confirmed) {
          send.mutate({ audience, userIds: recipients.map((user) => user.id), message: { title: title.trim(), body: body.trim() } })
        }
      }}
    >
      <div className="space-y-2">
        <p className="text-sm font-medium text-gray-900">Send to</p>
        <div className="flex flex-wrap gap-2">
          {AUDIENCES.map(({ id, label }) => (
            <Chip key={id} selected={audience === id} onClick={() => onAudienceChange(id)} disabled={send.isPending}>
              {label}
            </Chip>
          ))}
        </div>
        <p className="text-sm text-gray-500">{audienceInfo?.hint} Only users with push on. "Do not contact" users are left out.</p>
      </div>
      <label className="flex flex-col gap-1 text-sm text-gray-700">
        Title
        <Input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={65} placeholder="e.g. New: Dues tab" />
      </label>
      <label className="flex flex-col gap-1 text-sm text-gray-700">
        Message
        <Textarea
          value={body}
          onChange={(event) => setBody(event.target.value)}
          maxLength={240}
          placeholder="e.g. See what you still owe each vendor and labourer in one place."
        />
      </label>
      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="submit"
          variant="primary"
          disabled={send.isPending || !recipients?.length || !title.trim() || !body.trim()}
        >
          {send.isPending ? 'Sending…' : 'Send'}
        </Button>
        <p className="text-sm text-gray-500">
          {recipients === undefined
            ? 'Counting who gets it…'
            : `Goes to ${recipients.length} ${recipients.length === 1 ? 'user' : 'users'} (${phones} ${phones === 1 ? 'phone' : 'phones'})`}
        </p>
      </div>
      {send.isError && <p className="text-sm text-red-600">Couldn't send: {send.error.message}</p>}
    </form>
  )
}
