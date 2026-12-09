import type { ReactNode } from 'react'

type Props<T extends string> = {
  // Read by screen readers as the name of the group
  label: string
  options: { id: T; content: ReactNode }[]
  // null when none of these options is chosen
  selected: T | null
  onSelect: (id: T) => void
}

// Joined buttons for options that don't overlap, like 3+ / 2 / 1 days. One can be chosen at a time.
export default function SegmentedControl<T extends string>({ label, options, selected, onSelect }: Props<T>) {
  return (
    <div role="group" aria-label={label} className="inline-flex divide-x divide-gray-300 overflow-hidden rounded-full border border-gray-300">
      {options.map((option) => (
        <button
          key={option.id}
          type="button"
          aria-pressed={selected === option.id}
          onClick={() => onSelect(option.id)}
          className={`px-3 py-1 text-sm font-medium focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-brand-800 ${
            selected === option.id ? 'bg-brand-600 text-white' : 'text-gray-600 hover:bg-gray-50'
          }`}
        >
          {option.content}
        </button>
      ))}
    </div>
  )
}
