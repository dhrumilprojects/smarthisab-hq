import { daysAgo } from './istFormat'

// "Today", "Yesterday", "5 days ago", or "Not tracked" for app versions before 1.8.0
export default function LastOpened({ date, now }: { date: Date | null; now: number }) {
  if (!date) return <span className="text-gray-400">Not tracked</span>
  const text = daysAgo(date, now)
  return <>{text[0].toUpperCase() + text.slice(1)}</>
}
