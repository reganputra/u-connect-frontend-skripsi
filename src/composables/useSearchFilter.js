/**
 * Search & Filter Composable
 *
 * Reusable search and filtering logic for list views.
 *
 * @example
 * const {
 *   searchQuery,
 *   filters,
 *   activeFiltersCount,
 *   setFilter,
 *   clearFilter,
 *   clearAllFilters
 * } = useSearchFilter()
 */

import { ref, computed } from 'vue'

export function useSearchFilter(options = {}) {
  const {
    initialSearch = '',
    initialFilters = {},
    debounceMs = 300,
  } = options

  const searchQuery = ref(initialSearch)
  const filters = ref({ ...initialFilters })

  // Track debounce timeout
  let debounceTimeout = null

  const activeFiltersCount = computed(() => {
    let count = 0
    if (searchQuery.value.trim()) count++

    for (const [key, value] of Object.entries(filters.value)) {
      if (value !== undefined && value !== null && value !== '') {
        count++
      }
    }
    return count
  })

  const hasActiveFilters = computed(() => activeFiltersCount.value > 0)

  const filterParams = computed(() => {
    const params = {}

    if (searchQuery.value.trim()) {
      params.search = searchQuery.value.trim()
    }

    for (const [key, value] of Object.entries(filters.value)) {
      if (value !== undefined && value !== null && value !== '') {
        params[key] = value
      }
    }

    return params
  })

  const setSearch = (query) => {
    searchQuery.value = query
  }

  const setFilter = (key, value) => {
    filters.value[key] = value
  }

  const clearFilter = (key) => {
    delete filters.value[key]
    filters.value = { ...filters.value } // Trigger reactivity
  }

  const clearSearch = () => {
    searchQuery.value = ''
  }

  const clearAllFilters = () => {
    searchQuery.value = ''
    filters.value = { ...initialFilters }
  }

  // Debounced search for input fields
  const debouncedSearch = (callback) => {
    clearTimeout(debounceTimeout)
    debounceTimeout = setTimeout(() => {
      callback(filterParams.value)
    }, debounceMs)
  }

  const reset = () => {
    clearAllFilters()
  }

  return {
    // State
    searchQuery,
    filters,

    // Computed
    activeFiltersCount,
    hasActiveFilters,
    filterParams,

    // Actions
    setSearch,
    setFilter,
    clearFilter,
    clearSearch,
    clearAllFilters,
    debouncedSearch,
    reset,
  }
}

export default useSearchFilter
