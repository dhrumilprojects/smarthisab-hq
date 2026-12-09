import type { ReactNode } from 'react'
import Badge from '../../components/ui/Badge'
import Chip from '../../components/ui/Chip'
import Tabs from '../../components/ui/Tabs'
import { ACTIVE_DAY_SEGMENTS, FILTERS, GROUPS, type FilterGroup, type UserFilter } from './segments'
import SegmentedControl from './SegmentedControl'

type Props = {
  // null shows all users
  active: UserFilter | null
  // Missing while loading or when it failed. The chips still work, without counts.
  counts: Partial<Record<UserFilter, number>>
  onChange: (filter: UserFilter | null) => void
}

type Tab = 'all' | 'my_follow_ups' | Exclude<FilterGroup, 'view'>

// A tab per group, and one row under it with that group's filters. The tab always follows the filter that's on.
// The 3+ / 2 / 1 day filters are one joined control, since a user is in only one of them.
export default function SegmentChips({ active, counts, onChange }: Props) {
  const tab: Tab =
    active === null ? 'all' : active === 'my_follow_ups' ? 'my_follow_ups' : (FILTERS.find((f) => f.id === active)!.group as Tab)
  const followUps = counts.my_follow_ups

  const tabs: { id: Tab; label: ReactNode }[] = [
    { id: 'all', label: 'All users' },
    {
      id: 'my_follow_ups',
      // Follow-ups that are due get an amber count, so they're noticed first
      label: (
        <>
          My follow-ups
          {!!followUps && (
            <span className="ml-1.5">
              <Badge tone="warning">{followUps}</Badge>
            </span>
          )}
        </>
      ),
    },
    ...GROUPS.filter((group) => group.id !== 'view').map((group) => ({ id: group.id as Tab, label: group.label })),
  ]

  // Opening a group tab picks its first filter, so the table always matches what's selected
  const openTab = (id: Tab) => {
    if (id === 'all') onChange(null)
    else if (id === 'my_follow_ups') onChange('my_follow_ups')
    else onChange(FILTERS.find((filter) => filter.group === id)!.id)
  }

  const content = (id: UserFilter, label: string) => (
    <>
      {label}
      {/* Inherits the pill's colour, so it reads on the selected fill too. Empty filters fade back. */}
      {counts[id] !== undefined && (
        <span className={`ml-2 font-normal tabular-nums ${counts[id] === 0 ? 'opacity-40' : 'opacity-70'}`}>{counts[id]}</span>
      )}
    </>
  )

  const group = GROUPS.find((g) => g.id === tab)
  const filters = FILTERS.filter((filter) => filter.group === tab)
  const days = filters.filter((filter) => (ACTIVE_DAY_SEGMENTS as UserFilter[]).includes(filter.id))
  const others = filters.filter((filter) => !days.includes(filter))

  return (
    <div>
      <Tabs tabs={tabs} active={tab} onChange={openTab} />
      {group && (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          {days.length > 0 && (
            <>
              <SegmentedControl
                label={`${group.label}, ${group.window}`}
                options={days.map((filter) => ({ id: filter.id, content: content(filter.id, filter.label) }))}
                selected={active}
                onSelect={onChange}
              />
              <span className="mr-2 text-xs text-gray-400">{group.window}</span>
            </>
          )}
          {others.map((filter) => (
            <Chip key={filter.id} selected={active === filter.id} onClick={() => onChange(filter.id)}>
              {content(filter.id, filter.label)}
            </Chip>
          ))}
        </div>
      )}
    </div>
  )
}
