/**
 * Composables Index
 *
 * Reusable Vue 3 composition functions for common patterns.
 */

// Data Fetching
export { useAsyncData } from './useAsyncData.js'

// Form Handling
export { useForm } from './useForm.js'

// List Management
export { usePagination } from './usePagination.js'
export { useSearchFilter } from './useSearchFilter.js'

// Domain-specific (extracted from views)
export { useGroupList } from './modules/useGroupList.js'
export { useEventDetail } from './modules/useEventDetail.js'
export { useDashboardData } from './modules/useDashboardData.js'
