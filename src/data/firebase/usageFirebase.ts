import {
  collection,
  count,
  getAggregateFromServer,
  orderBy,
  query,
  sum,
  Timestamp,
  where,
  type Query,
  type QueryConstraint,
} from 'firebase/firestore'
import type { AmountTotal, UsageTotals } from '../types'
import { RECORD_COLLECTIONS } from './activityFirebase'
import { db } from './app'
import { getStaffUserIds } from './segmentsFirebase'

const IST_OFFSET = 5.5 * 60 * 60 * 1000

// Midnight IST on the 1st of the current month. UTC getters on a shifted Date read IST wall-clock values.
function startOfIstMonth(now: number) {
  const ist = new Date(now + IST_OFFSET)
  return Date.UTC(ist.getUTCFullYear(), ist.getUTCMonth(), 1) - IST_OFFSET
}

// Counted and summed on the server, so no documents are downloaded
async function aggregate(q: Query, field?: string): Promise<AmountTotal> {
  if (!field) return { amount: 0, count: (await getAggregateFromServer(q, { count: count() })).data().count }
  return (await getAggregateFromServer(q, { count: count(), amount: sum(field) })).data()
}

// Totals for all users, minus each HQ staff account's own (test and internal data).
// The staff queries add `userId ==` to filters the per-user activity summary already uses, so no new indexes.
async function totalWithoutStaff(staffIds: string[], name: string, field?: string, ...constraints: QueryConstraint[]) {
  const all = query(collection(db, name), ...constraints)
  const [total, ...staff] = await Promise.all([
    aggregate(all, field),
    ...staffIds.map((id) => aggregate(query(all, where('userId', '==', id)), field)),
  ])
  return staff.reduce((left, own) => ({ amount: left.amount - own.amount, count: left.count - own.count }), total)
}

export async function getUsageTotals(): Promise<UsageTotals> {
  const staffIds = await getStaffUserIds()
  const total = (name: string, field?: string, ...constraints: QueryConstraint[]) =>
    totalWithoutStaff(staffIds, name, field, ...constraints)
  // Server `createdAt`, not the expense `date`, which users backdate
  const monthStart = Timestamp.fromMillis(startOfIstMonth(Date.now()))
  const addedThisMonth = (name: string) =>
    total(name, undefined, where('createdAt', '>=', monthStart), orderBy('createdAt', 'desc'))

  const [expenses, payments, billsPaid, projects, vendors, labours, thisMonth] = await Promise.all([
    total('expenses', 'amount'),
    total('payments', 'amount'),
    // Payments with an expenseId are money paid out against that bill. The rest are client income.
    total('payments', 'amount', where('expenseId', '!=', null)),
    total('projects', 'projectValue'),
    total('vendors'),
    total('labours'),
    Promise.all(RECORD_COLLECTIONS.map(addedThisMonth)),
  ])

  return {
    expenses,
    income: { amount: payments.amount - billsPaid.amount, count: payments.count - billsPaid.count },
    billsPaid,
    projects,
    vendors: vendors.count,
    labours: labours.count,
    actions: projects.count + expenses.count + payments.count + vendors.count + labours.count,
    expensesThisMonth: thisMonth[RECORD_COLLECTIONS.indexOf('expenses')].count,
    actionsThisMonth: thisMonth.reduce((added, month) => added + month.count, 0),
  }
}
