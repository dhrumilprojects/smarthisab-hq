import { useState } from 'react'
import { useAuth } from '../../auth/auth'
import PageHeader from '../../components/ui/PageHeader'
import SignupsChart from './SignupsChart'
import StatCard from './StatCard'
import TrialsEndingList from './TrialsEndingList'
import UsageSection from './UsageSection'
import {
  useActiveDayBuckets,
  useNewUsersThisMonth,
  useOpenDayBuckets,
  usePaidSubscribers,
  useSignupsPerDay,
  useTotalUsers,
  useTrialsEnding,
  useUsageTotals,
  useUsersOnTrial,
} from './useStats'

export default function DashboardPage() {
  const user = useAuth()
  const [hour] = useState(() => new Date().getHours())
  const totalUsers = useTotalUsers()
  const newUsers = useNewUsersThisMonth()
  const onTrial = useUsersOnTrial()
  const paid = usePaidSubscribers()
  const signups = useSignupsPerDay(30)
  const trialsEnding = useTrialsEnding(7)
  const buckets = useActiveDayBuckets()
  const openBuckets = useOpenDayBuckets()
  const usage = useUsageTotals()

  return (
    <>
      <PageHeader
        title="Dashboard"
        description={`Good ${hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening'}, ${user?.name.split(' ')[0]}. Here's how Smart Hisaab is doing.`}
      />

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Total users"
          value={totalUsers.data}
          loading={totalUsers.isPending}
          error={totalUsers.isError}
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
              <path d="M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          }
        />
        <StatCard
          label="New users this month"
          value={newUsers.data}
          loading={newUsers.isPending}
          error={newUsers.isError}
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M19 8v6M22 11h-6" />
            </svg>
          }
        />
        <StatCard
          label="On free trial"
          value={onTrial.data}
          loading={onTrial.isPending}
          error={onTrial.isError}
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 6v6l4 2" />
            </svg>
          }
        />
        <StatCard
          label="Paid subscribers"
          value={paid.data}
          loading={paid.isPending}
          error={paid.isError}
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5">
              <rect x="2" y="5" width="20" height="14" rx="2" />
              <path d="M2 10h20" />
            </svg>
          }
        />
      </div>

      <UsageSection totals={usage.data} loading={usage.isPending} error={usage.isError} />

      <div className="mt-8 grid gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <SignupsChart data={signups.data} loading={signups.isPending} error={signups.isError} />
        </div>
        <TrialsEndingList users={trialsEnding.data} error={trialsEnding.isError} />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Active users (3+ days in 14)"
          to="/users?filter=active"
          value={buckets.data?.active}
          loading={buckets.isPending}
          error={buckets.isError}
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5">
              <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
            </svg>
          }
        />
        <StatCard
          label="2-day users (last 14 days)"
          to="/users?filter=two_days"
          value={buckets.data?.twoDays}
          loading={buckets.isPending}
          error={buckets.isError}
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5">
              <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
            </svg>
          }
        />
        <StatCard
          label="1-day users (last 14 days)"
          to="/users?filter=one_day"
          value={buckets.data?.oneDay}
          loading={buckets.isPending}
          error={buckets.isError}
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5">
              <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
            </svg>
          }
        />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Opened app on 3+ days (last 14)"
          to="/users?filter=opened_3_days"
          value={openBuckets.data?.active}
          loading={openBuckets.isPending}
          error={openBuckets.isError}
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5">
              <rect x="7" y="2" width="10" height="20" rx="2" />
              <path d="M11 18h2" />
            </svg>
          }
        />
        <StatCard
          label="Opened app on 2 days (last 14)"
          to="/users?filter=opened_2_days"
          value={openBuckets.data?.twoDays}
          loading={openBuckets.isPending}
          error={openBuckets.isError}
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5">
              <rect x="7" y="2" width="10" height="20" rx="2" />
              <path d="M11 18h2" />
            </svg>
          }
        />
        <StatCard
          label="Opened app on 1 day (last 14)"
          to="/users?filter=opened_1_day"
          value={openBuckets.data?.oneDay}
          loading={openBuckets.isPending}
          error={openBuckets.isError}
          icon={
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5">
              <rect x="7" y="2" width="10" height="20" rx="2" />
              <path d="M11 18h2" />
            </svg>
          }
        />
      </div>
    </>
  )
}
