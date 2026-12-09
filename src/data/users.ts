import type {
  ActivityFilter,
  ActivityPage,
  ActivitySummary,
  ReportRow,
  User,
  UserDetail,
  UserSegments,
  UsersPage,
} from './types'

export type UsersRepo = {
  // Newest first, 25 per page. Pass the previous page's nextCursor to get the next page.
  getUsers(cursor?: string): Promise<UsersPage>
  // How many users getUsers can list. Users without a sign-up date can't be sorted, so they're left out.
  countListedUsers(): Promise<number>
  // Every user with their subscription, including those without a sign-up date, newest first. Reads all users.
  getAllUsers(): Promise<User[]>
  // Permanently deletes the user's account and all their data. Admins only.
  deleteUser(id: string): Promise<void>
  // Sends a push to every phone the user is signed in on, and saves it in the push history.
  // Returns how many phones it went to. Admins only.
  sendPush(id: string, message: { title: string; body: string }): Promise<number>
  // Null when there's no such user
  getUserDetail(id: string): Promise<UserDetail | null>
  // Totals, recent counts and usual entry time
  getUserActivitySummary(id: string): Promise<ActivitySummary>
  // Newest first, 50 per page. Pass the previous page's nextCursor to get the next page.
  getUserActivity(id: string, filter: ActivityFilter, cursor?: string): Promise<ActivityPage>
  // Every user sorted into the four filters at once, so the page can show a count for each.
  // Reads all users, so cache the result.
  getUserSegments(): Promise<UserSegments>
  countUserProjects(id: string): Promise<number>
  // Every client payment and expense on the user's projects, sorted by project, then date (oldest first).
  // Projects with neither get one bare row.
  getUserReport(id: string): Promise<ReportRow[]>
}
