/**
 * Async Data Composable
 *
 * Reusable async data fetching with loading states, error handling, and caching.
 *
 * @example
 * const { data, loading, error, refresh } = useAsyncData(
 *   () => fetchUser(userId),
 *   { immediate: true, watch: [userId] }
 * )
 */

import { ref, computed, watch, isRef, unref } from 'vue'

export function useAsyncData(fetcher, options = {}) {
  const {
    immediate = true,
    watch: watchSources = [],
    defaultValue = null,
    onSuccess,
    onError,
    transform = (data) => data,
  } = options

  const data = ref(defaultValue)
  const loading = ref(false)
  const error = ref(null)
  const lastFetched = ref(null)

  const isLoading = computed(() => loading.value)
  const hasError = computed(() => error.value !== null)
  const hasData = computed(() => data.value !== null && data.value !== undefined)

  const execute = async (...args) => {
    loading.value = true
    error.value = null

    try {
      const result = await fetcher(...args)
      const transformed = transform(result)
      data.value = transformed
      lastFetched.value = new Date()

      if (onSuccess) {
        onSuccess(transformed)
      }

      return { success: true, data: transformed }
    } catch (err) {
      error.value = err?.message || 'An error occurred'

      if (onError) {
        onError(err)
      }

      return { success: false, error: err }
    } finally {
      loading.value = false
    }
  }

  const refresh = () => execute()

  const reset = () => {
    data.value = defaultValue
    error.value = null
    loading.value = false
    lastFetched.value = null
  }

  // Watch for changes in dependencies
  if (watchSources.length > 0) {
    watch(
      watchSources.map((source) => (isRef(source) ? source : () => source)),
      () => {
        if (immediate) {
          execute()
        }
      },
      { immediate: false }
    )
  }

  // Execute immediately if requested
  if (immediate) {
    execute()
  }

  return {
    // State
    data,
    loading,
    error,
    lastFetched,

    // Computed
    isLoading,
    hasError,
    hasData,

    // Actions
    execute,
    refresh,
    reset,
  }
}

export default useAsyncData
