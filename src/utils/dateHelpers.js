import { format, addDays, isBefore, isAfter, differenceInDays } from 'date-fns'

export function formatDate(date, formatStr = 'MMM dd, yyyy') {
  return format(new Date(date), formatStr)
}

export function formatDateTime(date, formatStr = 'MMM dd, yyyy HH:mm') {
  return format(new Date(date), formatStr)
}

export function addRandomDays(date, min = 1, max = 3) {
  const randomDays = Math.floor(Math.random() * (max - min + 1)) + min
  return addDays(new Date(date), randomDays)
}

export function isOverdue(deadline) {
  return isBefore(new Date(deadline), new Date())
}

export function daysUntil(deadline) {
  return differenceInDays(new Date(deadline), new Date())
}

export function getInitialUpdateDeadline() {
  return addDays(new Date(), 2) // Default: creation date + 2 days
}

export function hoursUntil(dateTime) {
  const now = new Date()
  const target = new Date(dateTime)
  return Math.ceil((target - now) / (1000 * 60 * 60))
}