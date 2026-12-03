export function formatDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime()) || date.getFullYear() < 1900) {
    return null
  }
  return date.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
}

export function toDateInputValue(value: string | undefined) {
  if (!value) {
    return new Date().toISOString().slice(0, 10)
  }
  const date = value.slice(0, 10)
  return date.startsWith('0001') ? '' : date
}

export function isWebsiteUrl(value: string | null | undefined): value is string {
  if (!value) {
    return false
  }
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:'
  } catch {
    return false
  }
}

export function parseId(value: string | undefined) {
  const id = Number(value)
  return Number.isInteger(id) && id > 0 ? id : null
}
