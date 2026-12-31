export const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

// 990 -> "4:30 PM"
export const formatTime = (minutes) => {
  const hour = Math.floor(minutes / 60) % 24
  const minute = minutes % 60
  return `${hour % 12 || 12}${minute ? `:${String(minute).padStart(2, '0')}` : ''} ${hour < 12 ? 'AM' : 'PM'}`
}

export const formatHours = ({ start, end }) => `${formatTime(start)} – ${formatTime(end)}`

// [1, 2, 3, 4, 5] -> "Mon–Fri", [0, 6] -> "Sat, Sun"
export const formatDays = (days) => {
  if (!days.length) return 'Days not confirmed'
  if (days.length === 7) return 'Every day'

  // Weeks read Monday to Sunday.
  const order = days.map((day) => (day + 6) % 7).sort((a, b) => a - b)
  const names = order.map((index) => DAY_NAMES[(index + 1) % 7])
  const isRun = order.length > 2 && order.at(-1) - order[0] === order.length - 1
  return isRun ? `${names[0]}–${names.at(-1)}` : names.join(', ')
}

export const DEAL_LABELS = { beer: 'Beer', wine: 'Wine', cocktails: 'Cocktails', food: 'Food' }

// "Ends in 45 min", "On until 6 PM", "Starts at 4 PM", or null when nothing is left today.
export const formatStatus = ({ state, minutes, at }) => {
  if (state === 'none') return null
  if (minutes < 60) return `${state === 'now' ? 'Ends' : 'Starts'} in ${minutes} min`
  return state === 'now' ? `On until ${formatTime(at)}` : `Starts at ${formatTime(at)}`
}

// "17:30" -> 1050
export const parseTime = (text) => {
  const [hour, minute] = text.split(':').map(Number)
  return hour * 60 + minute
}

// 1050 -> "17:30", the format of a time input
export const toTimeInput = (minutes) =>
  [Math.floor(minutes / 60) % 24, minutes % 60].map((part) => String(part).padStart(2, '0')).join(':')

// An end at or before the start means it runs past midnight.
export const toMinuteRange = (startText, endText) => {
  const start = parseTime(startText)
  const end = parseTime(endText)
  return { start, end: end <= start ? end + 24 * 60 : end }
}
