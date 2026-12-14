import Table from '../../components/ui/Table'
import type { ActivationResult } from '../../data/types'

// Below this many held-back users, the difference is mostly chance
const MIN_HELD_BACK = 20

const GROUPS = [
  { id: 'sent', label: 'Got the push' },
  { id: 'held_back', label: 'Held back (no push)' },
] as const

// "12 of 40 (30%)"
function share(count: number, total: number) {
  return total === 0 ? '—' : `${count} of ${total} (${Math.round((count / total) * 100)}%)`
}

// The new-user push test (SMA-112): did users who got the push add more in the next 24 hours
// than those held back? Only users whose 24 hours are over count.
export default function ActivationTestTable({ results }: { results: ActivationResult[] }) {
  const done = results.filter((result) => result.finished)
  const waiting = results.length - done.length
  const heldBack = done.filter((result) => result.group === 'held_back').length

  return (
    <>
      <Table columns={['Group', 'Users', 'Added an expense or payment', 'Added anything']}>
        {GROUPS.map(({ id, label }) => {
          const rows = done.filter((result) => result.group === id)
          return (
            <tr key={id}>
              <td className="px-5 py-3 font-medium text-gray-900">{label}</td>
              <td className="px-5 py-3 text-gray-600">{rows.length}</td>
              <td className="px-5 py-3 text-gray-600">
                {share(rows.filter((result) => result.addedExpenseOrIncome).length, rows.length)}
              </td>
              <td className="px-5 py-3 text-gray-600">
                {share(rows.filter((result) => result.addedAnything).length, rows.length)}
              </td>
            </tr>
          )
        })}
      </Table>
      <p className="border-t border-gray-100 px-5 py-3 text-xs text-gray-500">
        Counts what users added in the 24 hours after their planned send time.
        {waiting > 0 && ` ${waiting} more ${waiting === 1 ? 'is' : 'are'} still within those 24 hours.`}
        {heldBack < MIN_HELD_BACK && ` Too few held-back users to tell yet: wait for at least ${MIN_HELD_BACK}.`}
      </p>
    </>
  )
}
