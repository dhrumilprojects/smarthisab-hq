import type { ReactNode } from 'react'

type Props = {
  selected: boolean
  onClick: () => void
  disabled?: boolean
  children: ReactNode
}

// Pill button for filters and toggles
export default function Chip({ selected, onClick, disabled, children }: Props) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      disabled={disabled}
      className={`rounded-full border px-3 py-1 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-600 disabled:cursor-default ${
        selected ? 'border-brand-600 bg-brand-600 text-white' : 'border-gray-300 text-gray-600 enabled:hover:bg-gray-50'
      }`}
    >
      {children}
    </button>
  )
}
