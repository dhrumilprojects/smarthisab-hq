import type { UsageTotals } from '../../data/types'
import StatCard from './StatCard'

type Props = {
  totals: UsageTotals | undefined
  loading: boolean
  error: boolean
}

function plural(n: number, word: string) {
  return `${n.toLocaleString('en-IN')} ${word}${n === 1 ? '' : 's'}`
}

const rupeeIcon = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5">
    <path d="M6 3h12M6 8h12M6 13l8.5 8M6 13h3a5 5 0 0 0 0-10" />
  </svg>
)

const actionsIcon = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5">
    <path d="M9 11l3 3L22 4" />
    <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
  </svg>
)

const calendarIcon = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5">
    <rect x="3" y="4" width="18" height="18" rx="2" />
    <path d="M16 2v4M8 2v4M3 10h18" />
  </svg>
)

const peopleIcon = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5">
    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
  </svg>
)

// Money and records users have added in the app. HQ staff accounts are left out.
export default function UsageSection({ totals, loading, error }: Props) {
  const month = new Date().toLocaleString('en-IN', { month: 'short' })
  const card = { loading, error }

  return (
    <section className="mt-8">
      <h2 className="text-lg font-semibold text-gray-900">What users have recorded</h2>
      <p className="mt-1 text-sm text-gray-500">All users, all time. HQ staff accounts are left out.</p>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Expenses logged" money value={totals?.expenses.amount} icon={rupeeIcon} {...card}>
          {totals && plural(totals.expenses.count, 'expense')}
        </StatCard>
        <StatCard label="Client payments received" money value={totals?.income.amount} icon={rupeeIcon} {...card}>
          {totals && plural(totals.income.count, 'payment')}
        </StatCard>
        <StatCard
          label="Bills paid to vendors and labour"
          money
          value={totals?.billsPaid.amount}
          icon={rupeeIcon}
          {...card}
        >
          {totals && plural(totals.billsPaid.count, 'payment')}
        </StatCard>
        <StatCard label="Project value" money value={totals?.projects.amount} icon={rupeeIcon} {...card}>
          {totals && plural(totals.projects.count, 'project')}
        </StatCard>
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total actions" value={totals?.actions} icon={actionsIcon} {...card}>
          Projects, expenses, payments and people added
        </StatCard>
        <StatCard label="Expenses added this month" value={totals?.expensesThisMonth} icon={calendarIcon} {...card}>
          Since 1 {month}
        </StatCard>
        <StatCard label="Actions this month" value={totals?.actionsThisMonth} icon={calendarIcon} {...card}>
          Since 1 {month}
        </StatCard>
        <StatCard
          label="Vendors and labourers added"
          value={totals && totals.vendors + totals.labours}
          icon={peopleIcon}
          {...card}
        >
          {totals && `${plural(totals.vendors, 'vendor')}, ${plural(totals.labours, 'labourer')}`}
        </StatCard>
      </div>
    </section>
  )
}
