import { useState } from 'react'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Textarea from '../../components/ui/Textarea'
import { useBroadcastPush } from './useUsers'

// Sends one push notification to every user with push on. Admins only: callers check the role.
export default function BroadcastPushForm({ onDone }: { onDone: () => void }) {
  const broadcast = useBroadcastPush()
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')

  if (broadcast.isSuccess) {
    const { sent, total } = broadcast.data
    return (
      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 p-4">
        <p className={`text-sm ${sent > 0 ? 'text-gray-900' : 'text-amber-700'}`}>
          {total === 0
            ? 'Not sent: no user has push on yet.'
            : `Sent to ${sent} of ${total} ${total === 1 ? 'phone' : 'phones'} ✓`}
        </p>
        <Button onClick={onDone}>Done</Button>
      </div>
    )
  }

  return (
    <form
      className="space-y-3 rounded-lg border border-gray-200 bg-gray-50 p-4"
      onSubmit={(event) => {
        event.preventDefault()
        const confirmed = window.confirm(
          `Send "${title.trim()}" to every user with notifications on?\n\n` +
            'Users marked Do not contact are left out. A push cannot be taken back.',
        )
        if (confirmed) broadcast.mutate({ title: title.trim(), body: body.trim() })
      }}
    >
      <div>
        <p className="text-sm font-medium text-gray-900">Push to all users</p>
        <p className="text-sm text-gray-500">
          Goes to every phone with the new app and notifications on. Users marked Do not contact are left out.
        </p>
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
          placeholder="e.g. See what you still owe each vendor and labourer in one place. Update the app to try it."
        />
      </label>
      <div className="flex gap-2">
        <Button type="submit" variant="primary" disabled={broadcast.isPending || !title.trim() || !body.trim()}>
          {broadcast.isPending ? 'Sending…' : 'Send to all'}
        </Button>
        <Button type="button" onClick={onDone} disabled={broadcast.isPending}>
          Cancel
        </Button>
      </div>
      {broadcast.isError && <p className="text-sm text-red-600">Couldn't send: {broadcast.error.message}</p>}
    </form>
  )
}
