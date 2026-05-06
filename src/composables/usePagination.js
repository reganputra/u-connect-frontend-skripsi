/**
 * Pagination Composable
 *
 * Reusable pagination logic for list views.
 *
 * @example
 * const { page, limit, total, hasMore, nextPage, prevPage, reset } = usePagination()
 */

import { ref, computed } from 'vue'

export function usePagination(options = {}) {
  const {
    initialPage = 1,
    initialLimit = 10,
    initialTotal = 0,
  } = options

  const page = ref(initialPage)
  const limit = ref(initialLimit)
  const total = ref(initialTotal)

  const hasMore = computed(() => {
    return page.value * limit.value < total.value
  })

  const hasPrev = computed(() => page.value > 1)

  const totalPages = computed(() => {
    return Math.ceil(total.value / limit.value)
  })

  const nextPage = () => {
    if (hasMore.value) {
      page.value++
      return true
    }
    return false
  }

  const prevPage = () => {
    if (hasPrev.value) {
      page.value--
      return true
    }
    return false
  }

  const goToPage = (targetPage) => {
    const maxPage = totalPages.value || 1
    const validPage = Math.max(1, Math.min(targetPage, maxPage))
    page.value = validPage
    return validPage
  }

  const setLimit = (newLimit) => {
    limit.value = newLimit
    page.value = 1 // Reset to first page when changing limit
  }

  const setTotal = (newTotal) => {
    total.value = newTotal
  }

  const reset = () => {
    page.value = initialPage
    limit.value = initialLimit
    total.value = initialTotal
  }

  const paginationParams = computed(() => ({
    page: page.value,
    limit: limit.value,
  }))

  return {
    // State
    page,
    limit,
    total,

    // Computed
    hasMore,
    hasPrev,
    totalPages,
    paginationParams,

    // Actions
    nextPage,
    prevPage,
    goToPage,
    setLimit,
    setTotal,
    reset,
  }
}

export default usePagination
