export type DailyCount = {
  date: Date
  count: number
}

export type TrialEndingUser = {
  id: string
  name: string
  email: string
  phone: string | null
  trialEndsAt: Date
}

export type User = {
  id: string
  name: string
  email: string
  phone: string | null
  createdAt: Date | null
  // null when the user has no subscription doc. Expired when endsAt is in the past.
  subscription: { plan: 'trial' | 'paid'; endsAt: Date } | null
  // Phones that can get a push: signed in on an app version with push, notifications allowed
  pushDevices: number
  // When they last opened the app, to the day (first open of each IST day). null on app versions before 1.8.0.
  lastActiveAt: Date | null
  // App version at that open ("1.8.5"). null on app versions before it was recorded.
  appVersion: string | null
  // The app's language (SMA-75). Users who never saved one see Hindi (Hinglish).
  language: AppLanguage
}

// hi-Latn: Hindi (Hinglish), the default. en: English.
export type AppLanguage = 'hi-Latn' | 'en'

export type UsersPage = {
  users: User[]
  // Pass back to get the next page. Null when there are no more users.
  nextCursor: string | null
}

// active: logged expenses on 3+ different days (IST) in the last 14
// inactive: has logged expenses, but none in the last 7 days
// not_activated: has never logged an expense
// trial_ending: free trial ends within 7 days
export type UserSegment =
  | 'active'
  | 'two_days'
  | 'one_day'
  | 'opened_3_days'
  | 'opened_2_days'
  | 'opened_1_day'
  | 'opened_today'
  | 'opened_7_days'
  | 'opens_no_logs'
  | 'stopped_opening'
  | 'inactive'
  | 'not_activated'
  | 'trial_ending'

// Users by active days (IST) in the last 14, either days with an expense or days the app was opened. Each user is in one count.
export type ActiveDayBuckets = { active: number; twoDays: number; oneDay: number }

// A rupee total and how many records make it up
export type AmountTotal = { amount: number; count: number }

// What users have recorded in the app, all time unless the name says otherwise. HQ staff are not counted.
export type UsageTotals = {
  expenses: AmountTotal
  // Client payments on projects
  income: AmountTotal
  // Payments against expense bills, to vendors and labour
  billsPaid: AmountTotal
  // amount is the projects' quotation value
  projects: AmountTotal
  vendors: number
  labours: number
  // Every project, expense, payment, vendor and labourer added
  actions: number
  // Since the 1st of this month (IST)
  expensesThisMonth: number
  actionsThisMonth: number
}

// Users in each segment, in the order the list shows them
export type UserSegments = Record<UserSegment, User[]>

export type ProfileField = 'name' | 'phone' | 'profession'

export type TourStep = 'project' | 'expense' | 'income' | 'review' | 'done' | 'skipped'

export type UserDetail = {
  id: string
  name: string
  email: string
  phone: string | null
  // "Other" is replaced by what the user typed, when they typed something
  profession: string | null
  createdAt: Date | null
  subscription: User['subscription']
  // null for users who signed up before the onboarding tour existed
  tourStep: TourStep | null
  // Profile fields the user hasn't filled in yet. Empty when the profile is complete.
  missingProfile: ProfileField[]
  // Phones that can get a push: signed in on an app version with push, notifications allowed
  pushDevices: number
}

export type ExpenseCategory = 'labour' | 'material' | 'rent' | 'others'

// One line of a user's report. Unlike the rest of HQ it holds amounts and people's names,
// because the report goes back to that same user.
export type ReportRow = {
  projectId: string
  projectName: string
  quotationValue: number
} & (
  // A project with no client payments or expenses yet
  | { kind: 'project' }
  // date: midnight IST of the day it happened. null when the app saved a date HQ can't read.
  | { kind: 'income'; date: Date | null; amount: number }
  | {
      kind: 'expense'
      date: Date | null
      category: ExpenseCategory
      // Vendor, labourer or other payee
      payee: string
      amount: number
      // Same rule as the app: the advance plus every linked payment
      paid: number
      // Date of the latest payout (an advance counts on the expense's date). null when nothing is paid.
      paidDate: Date | null
      // amount − paid, never below 0
      toPay: number
      // What makes up `paid`: the advance on the expense's date, then each linked payment
      payouts: { date: Date | null; amount: number }[]
    }
)

export type ActivityKind = 'project' | 'expense' | 'income' | 'vendor' | 'labour' | 'plan'

// Leave out `type` for everything
export type ActivityFilter = { type?: 'projects' | 'expenses' | 'income' | 'people' | 'plan' }

// One record the user added, or one plan event. Never holds amounts (except plan payments) or people's names.
export type ActivityEntry = {
  id: string
  kind: ActivityKind
  // When it was entered (server time)
  at: Date
  // "Added an expense", "Plan renewed", "Checkout started, not paid"…
  label: string
  // Expense category or vendor/labour trade, e.g. "Material"
  category: string | null
  projectName: string | null
  // The day an expense happened, only when it's a different day from `at`
  forDate: Date | null
  // Plan payments only, in rupees
  amount: number | null
}

export type ActivityPage = {
  entries: ActivityEntry[]
  nextCursor: string | null
}

// What the Activity page filters by. Test and internal accounts are hidden unless `showInternal` is true.
export type ActivityFeedFilter = ActivityFilter & { showInternal?: boolean }

// A line in the all-users feed: the entry plus who did it
export type FeedEntry = ActivityEntry & { userId: string; userName: string }

export type FeedPage = {
  entries: FeedEntry[]
  // Pass to getActivityBefore for older entries. null when there are none.
  nextBefore: Date | null
}

export type ActivityCounts = { records: number; activeDays: number }

export type ActivitySummary = {
  totals: { projects: number; expenses: number; income: number; vendors: number; labours: number }
  last7Days: ActivityCounts
  last30Days: ActivityCounts
  // IST hour (0–23) that starts the 2-hour window with the most entries in the last 30 days.
  // null when there are fewer than 10 entries.
  usualHour: number | null
  // null until the app records it (SMA-34)
  lastActiveAt: Date | null
  // App version at the last open. null until the app records it.
  appVersion: string | null
}

export type CrmStage = 'new' | 'contacted' | 'talked' | 'follow_up' | 'do_not_contact'

export type CrmTag = 'bug' | 'feature_idea' | 'pricing' | 'confusing'

// What sales tracks about one app user. Users nobody has touched get the defaults (stage New).
export type CrmContact = {
  stage: CrmStage
  // HQ team member's email
  ownerEmail: string | null
  tags: CrmTag[]
  // Midnight IST of the follow-up day
  nextFollowUpAt: Date | null
  // Set when a note is added
  lastContactedAt: Date | null
}

// Only the fields being changed
export type CrmContactChange = Partial<Pick<CrmContact, 'stage' | 'ownerEmail' | 'tags' | 'nextFollowUpAt'>>

export type NoteOutcome = 'reached' | 'no_answer' | 'call_back'

export type CrmNote = {
  id: string
  authorEmail: string
  createdAt: Date
  outcome: NoteOutcome
  text: string
}

export type NoteInput = Pick<CrmNote, 'outcome' | 'text'>

// A call or message, saved as a note. Replaces the follow-up date (null clears it).
export type ContactLog = NoteInput & { nextFollowUpAt: Date | null }

export type HqMember = { email: string; role: 'admin' | 'support' | 'sales' }

// Who a push went to: everyone, one of the Users page activity filters, or one user
export type PushAudience =
  | 'all'
  | 'active'
  | 'two_days'
  | 'one_day'
  | 'opened_today'
  | 'opened_7_days'
  | 'opens_no_logs'
  | 'stopped_opening'
  | 'user'

// A push HQ sent
export type PushCampaign = {
  id: string
  title: string
  body: string
  // 'activation_24h': sent by the server on its own to new users who haven't added anything (SMA-112)
  audience: PushAudience | 'activation_24h'
  // Only for a one-user push
  userId: string | null
  userName: string | null
  // HQ member's email, or 'Automatic' for a push the server sent on its own
  sentBy: string
  sentAt: Date
  // Users and phones it was sent to
  users: number
  phones: number
  // Phones Expo accepted it for. null while sending, or if sending stopped part way.
  sent: number | null
  // Users who tapped it (app version with push tracking only)
  opened: number
}

// One user in the new-user push test (SMA-112), checked at their planned send time
export type ActivationResult = {
  userId: string
  // 'sent': got the push. 'held_back': passed the same checks but got none, to compare against.
  group: 'sent' | 'held_back'
  plannedAt: Date
  // The 24 hours after plannedAt are over
  finished: boolean
  // In the 24 hours after plannedAt (so far, if they aren't over)
  addedExpenseOrIncome: boolean
  addedAnything: boolean
}

export type PushRecipient = {
  userId: string
  // Name when the push was sent
  name: string
  phones: number
  openedAt: Date | null
}

// What's new content the app shows after an update (SMA-89, SMA-90)
export type AnnouncementStatus = 'draft' | 'live' | 'archived'

// title and body are Hinglish, shown by every app version. The English ones are for users
// who picked English in app 2.0.0 or later; null means they see the Hinglish (SMA-108).
export type AnnouncementSlide = {
  title: string
  body: string
  titleEn: string | null
  bodyEn: string | null
  imageUrl: string | null
}

export type Announcement = {
  id: string
  status: AnnouncementStatus
  // The first app version that has the feature ("1.10.0"). Older versions never show it.
  minAppVersion: string
  // The app stops showing it after this version
  maxAppVersion: string | null
  // Higher shows first when a user has several to see
  priority: number
  startAt: Date | null
  endAt: Date | null
  slides: AnnouncementSlide[]
  // Button on the last slide that opens a screen in the app
  cta: { label: string; labelEn: string | null; route: string } | null
  updatedAt: Date | null
  updatedBy: string | null
}

// What the editor saves. Status, updatedAt and updatedBy are set by the repo.
export type AnnouncementInput = Omit<Announcement, 'id' | 'status' | 'updatedAt' | 'updatedBy'>

// A user the app showed an announcement to, and how they left it (SMA-101).
// 'cta' tapped its button, 'close' closed the carousel, null closed the app with it open.
export type AnnouncementViewer = {
  userId: string
  name: string
  appVersion: string
  shownAt: Date | null
  result: 'cta' | 'close' | null
  // The carousel slide they were on (from 0) and how many it had
  slideIndex: number | null
  slideCount: number | null
}
