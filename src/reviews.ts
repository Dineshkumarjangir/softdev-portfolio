const storageKey = 'softdev-reviews'

export type Review = {
  name: string
  company: string
  message: string
  rating: number
  createdAt: string
}

export function getReviews(): Review[] {
  try {
    const saved = localStorage.getItem(storageKey)
    if (!saved) return []

    const parsed: unknown = JSON.parse(saved)
    if (!Array.isArray(parsed)) throw new TypeError('Expected saved reviews to be an array.')
    return parsed.filter(isReview)
  } catch (error) {
    console.error('Could not read SOFTdev reviews from this browser.', error)
    return []
  }
}

export function addReview(review: Review) {
  try {
    localStorage.setItem(storageKey, JSON.stringify([...getReviews(), review]))
  } catch (error) {
    console.error('Could not save your feedback in this browser.', error)
    throw new Error('Your feedback could not be saved in this browser. Please email SOFTdev directly.', { cause: error })
  }
}

function isReview(value: unknown): value is Review {
  if (!value || typeof value !== 'object') return false
  const review = value as Record<string, unknown>
  return typeof review.name === 'string'
    && typeof review.company === 'string'
    && typeof review.message === 'string'
    && typeof review.rating === 'number'
    && review.rating >= 1
    && review.rating <= 5
    && typeof review.createdAt === 'string'
}
