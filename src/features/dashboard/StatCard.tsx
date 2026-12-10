import type { ReactNode } from 'react'
import { Link } from 'react-router'
import Card from '../../components/ui/Card'

type Props = {
  label: string
  value: number | undefined
  icon: ReactNode
  loading: boolean
  error: boolean
  // Makes the whole card a link
  to?: string
  // Shows the value in rupees, rounded
  money?: boolean
  // A short line under the value
  children?: ReactNode
}

export default function StatCard({ label, value, icon, loading, error, to, money = false, children }: Props) {
  const card = (
    <Card padded>
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">{label}</p>
        <div className="flex size-9 items-center justify-center rounded-lg bg-brand-50 text-brand-600">{icon}</div>
      </div>

      {loading ? (
        <div className="mt-3 h-9 w-24 animate-pulse rounded-md bg-gray-100" />
      ) : error ? (
        <p className="mt-3 text-sm text-red-600">Couldn't load</p>
      ) : (
        <>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-gray-900">
            {value !== undefined &&
              (money ? `₹${Math.round(value).toLocaleString('en-IN')}` : value.toLocaleString('en-IN'))}
          </p>
          {children && <p className="mt-1 text-sm text-gray-500">{children}</p>}
        </>
      )}
    </Card>
  )

  return to ? (
    <Link to={to} className="block rounded-xl hover:shadow-md">
      {card}
    </Link>
  ) : (
    card
  )
}
