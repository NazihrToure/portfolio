import type { ApiError } from '../api/client'

export function describeMutationError(error: ApiError, item: string) {
  switch (error.status) {
    case 400:
      return Object.keys(error.fieldErrors).length > 0
        ? `The ${item} could not be saved. Correct the highlighted fields and try again.`
        : `The ${item} could not be saved because the request was invalid. Refresh the page and try again.`
    case 401:
      return 'Your session has expired. Log in again to continue.'
    case 403:
      return `Your account does not have permission to manage ${item}s.`
    case 404:
      return `This ${item} no longer exists. It may have been deleted.`
    default:
      return error.message
  }
}
