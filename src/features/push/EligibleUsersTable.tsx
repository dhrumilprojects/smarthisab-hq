import { useState } from 'react'
import { useNavigate } from 'react-router'
import Avatar from '../../components/ui/Avatar'
import Pagination from '../../components/ui/Pagination'
import Table from '../../components/ui/Table'
import type { User } from '../../data/types'
import { formatDate } from '../users/istFormat'
import LastOpened from '../users/LastOpened'

const PAGE_SIZE = 25

// Users a push will go to. Clicking one opens them on the Users page.
export default function EligibleUsersTable({ users }: { users: User[] }) {
  const [page, setPage] = useState(1)
  const navigate = useNavigate()
  const [now] = useState(Date.now)
  // The list shrinks when the audience changes, so stay within it
  const shownPage = Math.min(page, Math.ceil(users.length / PAGE_SIZE))

  return (
    <>
      <Table columns={['Name', 'Phone', 'Phones with push', 'Joined', 'Last opened']}>
        {users.slice((shownPage - 1) * PAGE_SIZE, shownPage * PAGE_SIZE).map((user) => (
          <tr key={user.id} onClick={() => navigate(`/users?user=${user.id}`)} className="cursor-pointer hover:bg-gray-50">
            <td className="px-5 py-3">
              <div className="flex items-center gap-3">
                <Avatar name={user.name} />
                <span title={user.name} className="max-w-40 truncate font-medium text-gray-900">
                  {user.name}
                </span>
              </div>
            </td>
            <td className="px-5 py-3 text-gray-600">{user.phone ?? '—'}</td>
            <td className="px-5 py-3 text-gray-600">{user.pushDevices}</td>
            <td className="px-5 py-3 text-gray-600">{user.createdAt ? formatDate(user.createdAt) : '—'}</td>
            <td className="px-5 py-3 whitespace-nowrap text-gray-600">
              <LastOpened date={user.lastActiveAt} version={user.appVersion} now={now} />
            </td>
          </tr>
        ))}
      </Table>
      {users.length > PAGE_SIZE && (
        <div className="border-t border-gray-200 p-4">
          <Pagination
            page={shownPage}
            totalPages={Math.ceil(users.length / PAGE_SIZE)}
            hasNext={shownPage * PAGE_SIZE < users.length}
            loading={false}
            onPrev={() => setPage(shownPage - 1)}
            onNext={() => setPage(shownPage + 1)}
          />
        </div>
      )}
    </>
  )
}
