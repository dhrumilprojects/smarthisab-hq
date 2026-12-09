import { Fragment } from 'react'
import Badge from '../../components/ui/Badge'
import Chip from '../../components/ui/Chip'
import { ACTIVE_DAY_SEGMENTS, FILTERS, GROUPS, type UserFilter } from './segments'
import SegmentedControl from './SegmentedControl'

type Props = {
  // null shows all users
  active: UserFilter | null
  // Missing while loading or when it failed. The chips still work, without counts.
  counts: Partial<Record<UserFilter, number>>
  onChange: (filter: UserFilter | null) => void
}

// One labelled row per group. The 3+ / 2 / 1 day filters of a row are one joined control, since a user is in only one of them.
export default function SegmentChips({ active, counts, onChange }: Props) {
  const content = (id: UserFilter, label: string) => (
    <>
      {label}
      {/* Inherits the pill's colour, so it reads on the selected fill too. Empty filters fade back. */}
      {counts[id] !== undefined && (
        <span className={`ml-2 font-normal tabular-nums ${counts[id] === 0 ? 'opacity-40' : 'opacity-70'}`}>{counts[id]}</span>
      )}
    </>
  )

  return (
    <div className="grid gap-x-4 gap-y-1 sm:grid-cols-[9rem_1fr] sm:items-center sm:gap-y-3">
      {GROUPS.map((group) => {
        const filters = FILTERS.filter((filter) => filter.group === group.id)
        const days = filters.filter((filter) => (ACTIVE_DAY_SEGMENTS as UserFilter[]).includes(filter.id))
        const others = filters.filter((filter) => !days.includes(filter))

        return (
          <Fragment key={group.id}>
            <span className="mt-2 text-sm text-gray-500 first:mt-0 sm:mt-0">{group.label}</span>
            <div className="flex flex-wrap items-center gap-2">
              {group.id === 'view' && (
                <Chip selected={active === null} onClick={() => onChange(null)}>
                  All users
                </Chip>
              )}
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
                  {/* Follow-ups that are due get an amber count, so they're noticed first */}
                  {filter.id === 'my_follow_ups' && counts.my_follow_ups ? (
                    <>
                      {filter.label}
                      <span className="ml-1.5">
                        <Badge tone="warning">{counts.my_follow_ups}</Badge>
                      </span>
                    </>
                  ) : (
                    content(filter.id, filter.label)
                  )}
                </Chip>
              ))}
            </div>
          </Fragment>
        )
      })}
    </div>
  )
}
