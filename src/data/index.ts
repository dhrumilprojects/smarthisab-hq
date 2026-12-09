import type { ActivityRepo } from './activity'
import type { AnnouncementsRepo } from './announcements'
import type { CrmRepo } from './crm'
import { firebaseActivityRepo } from './firebase/activityFeedFirebase'
import { firebaseAnnouncementsRepo } from './firebase/announcementsFirebase'
import { firebaseCrmRepo } from './firebase/crmFirebase'
import { firebasePushRepo } from './firebase/pushFirebase'
import { firebaseStatsRepo } from './firebase/statsFirebase'
import { firebaseSubscriptionsRepo } from './firebase/subscriptionsFirebase'
import { firebaseUsersRepo } from './firebase/usersFirebase'
import type { PushRepo } from './push'
import type { StatsRepo } from './stats'
import type { SubscriptionsRepo } from './subscriptions'
import type { UsersRepo } from './users'

export const statsRepo: StatsRepo = firebaseStatsRepo
export const subscriptionsRepo: SubscriptionsRepo = firebaseSubscriptionsRepo
export const usersRepo: UsersRepo = firebaseUsersRepo
export const crmRepo: CrmRepo = firebaseCrmRepo
export const activityRepo: ActivityRepo = firebaseActivityRepo
export const pushRepo: PushRepo = firebasePushRepo
export const announcementsRepo: AnnouncementsRepo = firebaseAnnouncementsRepo
