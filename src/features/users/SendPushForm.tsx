import { useState } from 'react'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Textarea from '../../components/ui/Textarea'
import { useSendPush } from './useUsers'

// Sends a push notification to the user's phones. Admins only: callers check the role.
export default function SendPushForm({ userId, onDone }: { userId: string; onDone: () => void }) {
  const sendPush = useSendPush(userId)
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')

  if (sendPush.isSuccess) {
    return (
      <div className="flex flex-wrap items-center gap-3 rounded-lg border border-gray-200 bg-gray-50 p-4">
        <p className={`text-sm ${sendPush.data > 0 ? 'text-gray-900' : 'text-amber-700'}`}>
          {sendPush.data > 0
            ? `Sent to ${sendPush.data} ${sendPush.data === 1 ? 'phone' : 'phones'} ✓`
            : 'Not sent: no phone could get it. They may have logged out or uninstalled the app.'}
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
        sendPush.mutate({ title: title.trim(), body: body.trim() })
      }}
    >
      <p className="text-sm font-medium text-gray-900">Send a push notification</p>
      <label className="flex flex-col gap-1 text-sm text-gray-700">
        Title
        <Input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={65} placeholder="e.g. Your plan is active" />
      </label>
      <label className="flex flex-col gap-1 text-sm text-gray-700">
        Message
        <Textarea
          value={body}
          onChange={(event) => setBody(event.target.value)}
          maxLength={240}
          placeholder="e.g. Thanks for paying. Your plan is active till 1 Jan."
        />
      </label>
      <div className="flex gap-2">
        <Button type="submit" variant="primary" disabled={sendPush.isPending || !title.trim() || !body.trim()}>
          {sendPush.isPending ? 'Sending…' : 'Send'}
        </Button>
        <Button type="button" onClick={onDone}>
          Cancel
        </Button>
      </div>
      {sendPush.isError && <p className="text-sm text-red-600">Couldn't send: {sendPush.error.message}</p>}
    </form>
  )
}
