import { useState } from 'react'
import { useLocation, useNavigate, useSearchParams } from 'react-router'
import { useAuth } from '../../auth/auth'
import Button from '../../components/ui/Button'
import Card from '../../components/ui/Card'
import Chip from '../../components/ui/Chip'
import Input from '../../components/ui/Input'
import LoadState from '../../components/ui/LoadState'
import PageHeader from '../../components/ui/PageHeader'
import Pagination from '../../components/ui/Pagination'
import type { AppLanguage, User } from '../../data/types'
import { useTotalUsers } from '../dashboard/useStats'
import { formatTime } from './istFormat'
import { LANGUAGES, languageLabel } from './languageLabels'
import SegmentChips from './SegmentChips'
import { ACTIVE_DAY_SEGMENTS, FILTERS, GROUPS, type UserFilter } from './segments'
import { useFollowUpsDue, useStages } from './useCrm'
import { useAllUsers, useDeleteUser, useDownloadSignups, useListedUserCount, useUserSegments, useUsers } from './useUsers'
import UserPanel from './UserPanel'
import UsersTable from './UsersTable'

const PAGE_SIZE = 25

// What the table shows with a filter on: "Opened the app on 2 days in the last 14 days · 28 users"
function filterSubtitle(filter: UserFilter, count: number | undefined) {
  const info = FILTERS.find((f) => f.id === filter)!
  const group = GROUPS.find((g) => g.id === info.group)!
  const name =
    group.id === 'view'
      ? info.label
      : (ACTIVE_DAY_SEGMENTS as UserFilter[]).includes(filter) && group.window
        ? `${group.label} on ${info.label} in the ${group.window.toLowerCase()}`
        : `${group.label}: ${info.label}`
  return count === undefined ? name : `${name} · ${count} ${count === 1 ? 'user' : 'users'}`
}

export default function UsersPage() {
  const hqUser = useAuth()
  const isAdmin = hqUser?.role === 'admin'
  // Cursor for each page visited so far. The first page has none.
  const [cursors, setCursors] = useState<(string | undefined)[]>([undefined])
  const { data, isError, isPlaceholderData } = useUsers(cursors[cursors.length - 1])
  const totalUsers = useTotalUsers()
  const listedUsers = useListedUserCount()
  const deleteUser = useDeleteUser()
  const downloadSignups = useDownloadSignups()
  const page = cursors.length
  // A filter's users are all loaded at once, so its pages are cut in the browser
  const segments = useUserSegments()
  const followUps = useFollowUpsDue(hqUser?.email)
  // The Dashboard links here with /users?filter=<id>
  const [searchParams, setSearchParams] = useSearchParams()
  const [filter, setFilter] = useState<UserFilter | null>(
    () => FILTERS.find((f) => f.id === searchParams.get('filter'))?.id ?? null,
  )
  const [filterPage, setFilterPage] = useState(1)
  const filterInfo = FILTERS.find((f) => f.id === filter)
  const filterQuery = filter === 'my_follow_ups' ? followUps : segments
  // Search looks in the filter's users, or in every user when no filter is on. Firestore can't match part of a word.
  const [search, setSearch] = useState('')
  const searchText = search.trim().toLowerCase()
  // The app language (SMA-75). Works on top of the filter and the search. null: any language.
  const [language, setLanguage] = useState<AppLanguage | null>(null)
  const narrowed = searchText !== '' || language !== null
  const allUsers = useAllUsers(!filter && narrowed)
  const listQuery = filter ? filterQuery : allUsers
  const listUsers = filter === 'my_follow_ups' ? followUps.data : filter ? segments.data?.[filter] : narrowed ? allUsers.data : undefined
  // A filter's, search's or language's users are all loaded at once, so their pages are cut in the browser
  const filterUsers = narrowed
    ? listUsers?.filter(
        (user) =>
          (!searchText || user.name.toLowerCase().includes(searchText) || user.email.toLowerCase().includes(searchText)) &&
          (!language || user.language === language),
      )
    : listUsers
  const browserPaged = filter !== null || narrowed
  const shownUsers = browserPaged ? filterUsers?.slice((filterPage - 1) * PAGE_SIZE, filterPage * PAGE_SIZE) : data?.users
  const stages = useStages(shownUsers?.map((user) => user.id) ?? [])
  // The open user's panel lives in the URL (/users?user=<id>), so links open it and Back closes it
  const openUserId = searchParams.get('user')
  const location = useLocation()
  const navigate = useNavigate()
  // True when this page opened the panel, so going back lands on the list
  const openedHere = location.state?.panel === true

  function openUser(user: User) {
    // Swapping users replaces the history entry, so one Back still closes the panel
    setSearchParams({ user: user.id }, { replace: openUserId !== null, state: { panel: true } })
  }

  function closeUser() {
    if (openedHere) navigate(-1)
    else setSearchParams({}, { replace: true })
  }

  function changeFilter(next: UserFilter | null) {
    setFilter(next)
    setFilterPage(1)
  }

  function changeLanguage(next: AppLanguage | null) {
    setLanguage(next)
    setFilterPage(1)
  }

  function confirmDelete(user: User) {
    const confirmed = window.confirm(
      `Delete ${user.name} (${user.email || user.phone || user.id})?\n\n` +
        'This permanently deletes their account and all their data: projects, expenses, payments, ' +
        'vendors, labours, subscription and payment history. This cannot be undone.',
    )
    if (confirmed) deleteUser.mutate(user.id)
  }

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <PageHeader
          title="Users"
          description={
            (filter
              ? filterSubtitle(filter, filterUsers?.length)
              : searchText
                ? `${filterUsers?.length ?? '…'} ${filterUsers?.length === 1 ? 'user matches' : 'users match'} “${search.trim()}”`
                : language
                  ? `${filterUsers?.length ?? '…'} ${filterUsers?.length === 1 ? 'user uses' : 'users use'} the app in ${languageLabel(language)}`
                  : 'Everyone who has signed up for Smart Hisaab, newest first.') +
            (language && (filter || searchText) ? ` · ${languageLabel(language)} only` : '')
          }
        />
        <div className="flex items-center gap-2">
          <Input
            type="search"
            aria-label="Search users by name or email"
            placeholder="Search name or email"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value)
              setFilterPage(1)
            }}
          />
          {isAdmin && (
            <Button onClick={() => downloadSignups.mutate()} disabled={downloadSignups.isPending}>
            {downloadSignups.isPending
              ? 'Preparing…'
              : downloadSignups.isError
                ? 'Download failed, try again'
                : 'Download CSV'}
            </Button>
          )}
        </div>
      </div>

      {deleteUser.isError && (
        <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          Couldn't delete user: {deleteUser.error.message}
        </p>
      )}

      <div className="mt-8">
        <SegmentChips
          active={filter}
          counts={{
            my_follow_ups: followUps.data?.length,
            ...(segments.data &&
              Object.fromEntries(Object.entries(segments.data).map(([id, users]) => [id, users.length]))),
          }}
          onChange={changeFilter}
        />
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="text-sm text-gray-500">App language</span>
          <Chip selected={language === null} onClick={() => changeLanguage(null)}>
            Any
          </Chip>
          {LANGUAGES.map(({ id, label }) => (
            <Chip key={id} selected={language === id} onClick={() => changeLanguage(id)}>
              {label}
            </Chip>
          ))}
        </div>
        {filterInfo && (
          <p className="mt-3 text-sm text-gray-500">
            {filterInfo.hint}
            {filter !== 'my_follow_ups' &&
              segments.data &&
              ` Updated ${formatTime(new Date(segments.dataUpdatedAt))}.`}
          </p>
        )}
      </div>

      <div className="mt-4">
        <Card>
          <LoadState
            data={shownUsers}
            error={browserPaged ? listQuery.isError : isError}
            errorMessage="Couldn't load users"
            emptyMessage={
              searchText
                ? `No users match “${search.trim()}”${filterInfo ? ' in this filter' : ''}.`
                : language
                  ? `No users${filterInfo ? ' in this filter' : ''} use the app in ${languageLabel(language)} yet.`
                  : (filterInfo?.empty ?? (page > 1 ? 'No more users.' : 'No users yet.'))
            }
          >
            {(users) => (
              <UsersTable
                users={users}
                // A failed stage lookup shouldn't hide the list, so it falls back to New
                stages={stages.isError ? {} : stages.data}
                onOpen={openUser}
                selectedId={openUserId ?? undefined}
                onDelete={isAdmin ? confirmDelete : undefined}
                deletingId={deleteUser.isPending ? deleteUser.variables : undefined}
              />
            )}
          </LoadState>
        </Card>
      </div>

      {filterUsers && filterUsers.length > PAGE_SIZE && (
        <div className="mt-4">
          <Pagination
            page={filterPage}
            totalPages={Math.ceil(filterUsers.length / PAGE_SIZE)}
            hasNext={filterPage * PAGE_SIZE < filterUsers.length}
            loading={false}
            onPrev={() => setFilterPage(filterPage - 1)}
            onNext={() => setFilterPage(filterPage + 1)}
          />
        </div>
      )}

      {!browserPaged && data && (page > 1 || data.nextCursor) && (
        <div className="mt-4">
          <Pagination
            page={page}
            totalPages={listedUsers.data === undefined ? undefined : Math.max(1, Math.ceil(listedUsers.data / PAGE_SIZE))}
            hasNext={data.nextCursor !== null}
            loading={isPlaceholderData}
            onPrev={() => setCursors(cursors.slice(0, -1))}
            onNext={() => data.nextCursor && setCursors([...cursors, data.nextCursor])}
          />
        </div>
      )}

      {!browserPaged && totalUsers.data !== undefined && listedUsers.data !== undefined && totalUsers.data > listedUsers.data && (
        <p className="mt-4 text-sm text-amber-700">
          {totalUsers.data - listedUsers.data} of {totalUsers.data} users have no sign-up date, so they aren't listed
          here.
        </p>
      )}

      {openUserId && <UserPanel userId={openUserId} onClose={closeUser} />}
    </>
  )
}
