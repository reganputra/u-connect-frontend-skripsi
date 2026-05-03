/**
 * Group List Composable
 *
 * Manages group list data, pagination, search, and filtering.
 *
 * @example
 * const {
 *   groups,
 *   loading,
 *   searchQuery,
 *   selectedCategory,
 *   pagination,
 *   fetchGroups,
 *   clearFilters
 * } = useGroupList()
 */

import { computed, ref, watch } from 'vue'
import { useDiscussionGroupsStore } from '@/stores/discussionGroups'
import { usePagination } from '../usePagination.js'
import { useSearchFilter } from '../useSearchFilter.js'

export function useGroupList() {
  const groupsStore = useDiscussionGroupsStore()

  // Use reusable composables
  const { page, limit, total, hasMore, setTotal, reset: resetPagination } = usePagination({
    initialLimit: 20,
  })

  const {
    searchQuery,
    filters,
    setFilter,
    clearSearch,
    clearAllFilters,
    activeFiltersCount,
    hasActiveFilters,
  } = useSearchFilter()

  // Category filter (specific to groups)
  const selectedCategory = computed({
    get: () => filters.value.category || '',
    set: (value) => setFilter('category', value),
  })

  // Loading state from store
  const loading = computed(() => {
    // Note: Store doesn't expose loading directly, we'll track it locally
    return isFetching.value
  })

  const isFetching = ref(false)

  // Groups data from store
  const groups = computed(() => groupsStore.groups)

  const pagination = computed(() => groupsStore.groupsPagination)

  // Fetch groups with current filters
  const fetchGroups = async (pageNum = null) => {
    const targetPage = pageNum || page.value
    isFetching.value = true

    try {
      await groupsStore.fetchGroups(
        targetPage,
        limit.value,
        searchQuery.value,
        selectedCategory.value
      )

      // Update pagination from store response
      if (groupsStore.groupsPagination) {
        setTotal(groupsStore.groupsPagination.total)
      }
    } finally {
      isFetching.value = false
    }
  }

  // Clear all filters
  const clearFilters = () => {
    clearAllFilters()
    resetPagination()
    fetchGroups(1)
  }

  // Watch for filter changes and refetch
  watch([searchQuery, selectedCategory], () => {
    fetchGroups(1)
  }, { debounce: 300 })

  // Watch for page changes
  watch(page, (newPage) => {
    fetchGroups(newPage)
  })

  // Initial fetch
  const init = () => {
    if (groups.value.length === 0) {
      fetchGroups()
    }
  }

  return {
    // Data
    groups,
    loading,

    // Search & Filter
    searchQuery,
    selectedCategory,
    activeFiltersCount,
    hasActiveFilters,

    // Pagination
    page,
    limit,
    total,
    hasMore,
    pagination,

    // Actions
    fetchGroups,
    clearFilters,
    init,
  }
}

export default useGroupList
