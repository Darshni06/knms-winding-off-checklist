import { format, parseISO, subDays, startOfMonth } from 'date-fns'

export const todayStr = () => format(new Date(), 'yyyy-MM-dd')
export const fmtDate  = s => (s ? format(parseISO(s), 'dd MMM yyyy') : '')
export const fmtDay   = s => (s ? format(parseISO(s), 'EEE, dd MMM yyyy') : '')
export const fmtShort = s => (s ? format(parseISO(s), 'dd MMM') : '')

export const PRESETS = [
  { id: 'today', label: 'Today' },
  { id: '7d',    label: 'Last 7 days' },
  { id: '30d',   label: 'Last 30 days' },
  { id: 'month', label: 'This month' },
  { id: 'all',   label: 'All time' },
  { id: 'custom', label: 'Custom' },
]

export function presetRange(id) {
  const now = new Date()
  const to = format(now, 'yyyy-MM-dd')
  if (id === 'today') return { from: to, to }
  if (id === '7d')    return { from: format(subDays(now, 6), 'yyyy-MM-dd'),  to }
  if (id === '30d')   return { from: format(subDays(now, 29), 'yyyy-MM-dd'), to }
  if (id === 'month') return { from: format(startOfMonth(now), 'yyyy-MM-dd'), to }
  return { from: '2020-01-01', to }
}
