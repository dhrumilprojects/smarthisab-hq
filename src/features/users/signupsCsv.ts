import type { User } from '../../data/types'
import { dayKey } from './istFormat'
import { istToday } from './reportSummary'

// Quotes every cell so commas, quotes and line breaks in names stay in one cell
function cell(value: string) {
  return `"${value.replace(/"/g, '""')}"`
}

// Saves every user as SmartHisab_signups_<YYYY-MM-DD>.csv. Sign-up dates are IST.
export function downloadSignupsCsv(users: User[]) {
  const rows = users.map((user) =>
    [user.email, user.name, user.phone ?? '', user.createdAt ? dayKey(user.createdAt) : ''].map(cell).join(','),
  )
  // The BOM makes Excel read the file as UTF-8, so non-English names show correctly
  const blob = new Blob(['﻿' + ['Email,Name,Phone,Signed up', ...rows].join('\r\n')], {
    type: 'text/csv;charset=utf-8',
  })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `SmartHisab_signups_${dayKey(istToday())}.csv`
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
