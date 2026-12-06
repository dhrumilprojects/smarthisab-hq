import { daysAgo } from './istFormat'

// "Today", "Yesterday", "5 days ago", or "Not tracked" for app versions before 1.8.0,
// with the app version they opened below it
export default function LastOpened({ date, version, now }: { date: Date | null; version: string | null; now: number }) {
  if (!date) return <span className="text-gray-400">Not tracked</span>
  const text = daysAgo(date, now)
  return (
    <>
      {text[0].toUpperCase() + text.slice(1)}
      {version && <div className="text-xs text-gray-400">v{version}</div>}
    </>
  )
}
