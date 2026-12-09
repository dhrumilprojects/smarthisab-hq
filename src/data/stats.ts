import type { ActiveDayBuckets, DailyCount, UsageTotals } from './types'

export type StatsRepo = {
  getTotalUsers(): Promise<number>
  getNewUsersSince(date: Date): Promise<number>
  // Only counts trials and paid plans whose end date is still ahead
  getUsersOnTrial(): Promise<number>
  getPaidSubscribers(): Promise<number>
  // Active is 3+ days, as on the Users page. HQ staff are not counted.
  getActiveDayBuckets(): Promise<ActiveDayBuckets>
  // The same buckets by days the app was opened (app 1.8.0+). HQ staff are not counted.
  getOpenDayBuckets(): Promise<ActiveDayBuckets>
  // One entry per day, oldest first, ending today
  getSignupsPerDay(days: number): Promise<DailyCount[]>
  // Money and records users have added. HQ staff are not counted.
  getUsageTotals(): Promise<UsageTotals>
}
