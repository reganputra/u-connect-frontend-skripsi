/**
 * Base Store Factory
 *
 * Creates consistent Pinia stores with standard CRUD operations,
 * loading states, error handling, and pagination support.
 *
 * @example
 * const useJobsStore = createBaseStore('jobs', {
 *   endpoint: '/api/jobs',
 *   normalize: normalizeJob,
 *   hasPagination: true,
 *   idField: 'id'
 * })
 */

import { ref, computed } from 'vue'
import { defineStore } from 'pinia'
import { apiFetch } from '@/utils/api'
import { extractArray, extractField } from '@/utils/normalizers'

/**
 * Create a base store with standard CRUD operations
 *
 * @param {string} name - Store name (must be unique)
 * @param {Object} options - Store configuration
 * @param {string} options.endpoint - Base API endpoint (e.g., '/api/jobs')
 * @param {Function} options.normalize - Normalization function for items
 * @param {boolean} [options.hasPagination=false] - Enable pagination support
 * @param {string} [options.idField='id'] - Field name for item IDs
 * @param {string} [options.itemsKey='data'] - Response key for items array
 * @param {Object} [options.defaultState={}] - Additional default state
 * @param {Object} [options.customActions={}] - Additional custom actions
 * @param {Object} [options.customGetters={}] - Additional custom getters
 *
 * @returns {Function} Pinia store definition
 */
export function createBaseStore(name, options) {
  const {
    endpoint,
    normalize = (item) => item,
    hasPagination = false,
    idField = 'id',
    itemsKey = 'data',
    defaultState = {},
    customActions = {},
    customGetters = {},
  } = options

  return defineStore(name, () => {
    // ============================================================================
    // Standard State
    // ============================================================================

    const items = ref([])
    const currentItem = ref(null)
    const loading = ref(false)
    const error = ref(null)

    // Pagination state
    const pagination = ref({
      total: 0,
      page: 1,
      limit: hasPagination ? 10 : 100,
      hasMore: false,
    })

    // Additional custom state
    const customState = {}
    for (const [key, value] of Object.entries(defaultState)) {
      customState[key] = ref(value)
    }

    // ============================================================================
    // Standard Getters
    // ============================================================================

    const isLoading = computed(() => loading.value)
    const hasError = computed(() => error.value !== null)
    const isEmpty = computed(() => items.value.length === 0)

    const getById = computed(() => (id) => {
      const targetId = Number(id)
      if (currentItem.value?.[idField] === targetId) {
        return currentItem.value
      }
      return items.value.find((item) => item[idField] === targetId)
    })

    const getItemById = (id) => {
      const targetId = Number(id)
      if (currentItem.value?.[idField] === targetId) {
        return currentItem.value
      }
      return items.value.find((item) => item[idField] === targetId)
    }

    // ============================================================================
    // Helper Functions
    // ============================================================================

    const setError = (err) => {
      error.value = err?.message || err || 'An error occurred'
      console.error(`[${name}] Error:`, err)
    }

    const clearError = () => {
      error.value = null
    }

    const extractPagination = (response) => ({
      total: extractField(response, ['total', 'Total'], 0),
      page: extractField(response, ['page', 'Page'], 1),
      limit: extractField(response, ['limit', 'Limit', 'per_page'], pagination.value.limit),
      hasMore: extractField(response, ['has_more', 'HasMore', 'hasMore'], false),
    })

    const syncItemInList = (updatedItem) => {
      const index = items.value.findIndex((item) => item[idField] === updatedItem[idField])
      if (index !== -1) {
        items.value[index] = updatedItem
      }
    }

    // ============================================================================
    // Standard CRUD Actions
    // ============================================================================

    /**
     * Fetch list of items with optional pagination
     */
    const fetchItems = async (params = {}) => {
      loading.value = true
      clearError()

      try {
        const queryParams = new URLSearchParams()

        // Add pagination params if enabled
        if (hasPagination) {
          if (params.page) queryParams.append('page', params.page)
          if (params.limit) queryParams.append('limit', params.limit)
        }

        // Add custom params
        if (params.search) queryParams.append('search', params.search)
        if (params.filter) {
          for (const [key, value] of Object.entries(params.filter)) {
            if (value !== undefined && value !== null) {
              queryParams.append(key, value)
            }
          }
        }

        const query = queryParams.toString()
        const url = query ? `${endpoint}?${query}` : endpoint

        const res = await apiFetch(url)

        const list = extractArray(res?.data, itemsKey, 'data', 'Data', 'items', 'Items')
        items.value = list.map(normalize)

        if (hasPagination) {
          pagination.value = extractPagination(res?.data || res)
        }

        return items.value
      } catch (err) {
        setError(err)
        throw err
      } finally {
        loading.value = false
      }
    }

    /**
     * Fetch single item by ID
     */
    const fetchById = async (id) => {
      loading.value = true
      clearError()

      try {
        const res = await apiFetch(`${endpoint}/${id}`)
        const normalized = normalize(res?.data)
        currentItem.value = normalized

        // Sync with items list
        syncItemInList(normalized)

        return normalized
      } catch (err) {
        setError(err)
        throw err
      } finally {
        loading.value = false
      }
    }

    /**
     * Create new item
     */
    const create = async (data, options = {}) => {
      loading.value = true
      clearError()

      try {
        let body = data

        // Handle FormData vs JSON
        const isFormData = data instanceof FormData
        if (!isFormData && typeof data === 'object') {
          body = JSON.stringify(data)
        }

        const res = await apiFetch(endpoint, {
          method: 'POST',
          body,
        })

        const created = normalize(res?.data)

        // Add to list
        items.value.unshift(created)

        // Update pagination count
        if (hasPagination) {
          pagination.value.total += 1
        }

        // Set as current if requested
        if (options.setCurrent) {
          currentItem.value = created
        }

        return created
      } catch (err) {
        setError(err)
        throw err
      } finally {
        loading.value = false
      }
    }

    /**
     * Update existing item
     */
    const update = async (id, data, options = {}) => {
      loading.value = true
      clearError()

      try {
        let body = data

        // Handle FormData vs JSON
        const isFormData = data instanceof FormData
        if (!isFormData && typeof data === 'object') {
          body = JSON.stringify(data)
        }

        const res = await apiFetch(`${endpoint}/${id}`, {
          method: 'PUT',
          body,
        })

        const updated = normalize(res?.data)

        // Sync in list
        syncItemInList(updated)

        // Update current if it matches
        if (currentItem.value?.[idField] === Number(id)) {
          currentItem.value = updated
        }

        return updated
      } catch (err) {
        setError(err)
        throw err
      } finally {
        loading.value = false
      }
    }

    /**
     * Delete item by ID
     */
    const remove = async (id) => {
      loading.value = true
      clearError()

      try {
        await apiFetch(`${endpoint}/${id}`, {
          method: 'DELETE',
        })

        // Remove from list
        items.value = items.value.filter((item) => item[idField] !== Number(id))

        // Clear current if it matches
        if (currentItem.value?.[idField] === Number(id)) {
          currentItem.value = null
        }

        // Update pagination count
        if (hasPagination) {
          pagination.value.total = Math.max(0, pagination.value.total - 1)
        }

        return true
      } catch (err) {
        setError(err)
        throw err
      } finally {
        loading.value = false
      }
    }

    /**
     * Refresh current data
     */
    const refresh = async () => {
      clearError()
      if (currentItem.value) {
        return fetchById(currentItem.value[idField])
      }
      return fetchItems()
    }

    /**
     * Reset store to initial state
     */
    const reset = () => {
      items.value = []
      currentItem.value = null
      loading.value = false
      error.value = null

      if (hasPagination) {
        pagination.value = {
          total: 0,
          page: 1,
          limit: 10,
          hasMore: false,
        }
      }

      // Reset custom state
      for (const [key, ref] of Object.entries(customState)) {
        ref.value = defaultState[key]
      }
    }

    // ============================================================================
    // Return Store API
    // ============================================================================

    const standardState = {
      items,
      currentItem,
      loading,
      error,
      ...(hasPagination && { pagination }),
    }

    const standardGetters = {
      isLoading,
      hasError,
      isEmpty,
      getById,
      getItemById,
      ...customGetters,
    }

    const standardActions = {
      fetchItems,
      fetchById,
      create,
      update,
      remove,
      refresh,
      reset,
      ...customActions,
    }

    return {
      // State
      ...standardState,
      ...customState,

      // Getters
      ...standardGetters,

      // Actions
      ...standardActions,
    }
  })
}

/**
 * Create a paginated list store with owned items support
 * For stores like "my events", "my jobs", etc.
 *
 * @example
 * const useJobsStore = createPaginatedStore('jobs', {
 *   endpoint: '/api/jobs',
 *   normalize: normalizeJob,
 *   ownedEndpoint: '/api/jobs/mine/owned'
 * })
 */
export function createPaginatedStore(name, options) {
  const {
    ownedEndpoint,
    registeredEndpoint,
    ...baseOptions
  } = options

  const baseStore = createBaseStore(name, {
    hasPagination: true,
    ...baseOptions,
  })

  return defineStore(name, () => {
    // Get base store instance
    const base = baseStore()

    // Additional state for owned/registered items
    const myOwnedItems = ref([])
    const myRegisteredItems = ref([])

    // Fetch owned items
    const fetchOwned = async (params = {}) => {
      if (!ownedEndpoint) return []

      base.loading.value = true
      base.error.value = null

      try {
        const queryParams = new URLSearchParams()
        if (params.page) queryParams.append('page', params.page)
        if (params.limit) queryParams.append('limit', params.limit)

        const query = queryParams.toString()
        const url = query ? `${ownedEndpoint}?${query}` : ownedEndpoint

        const res = await apiFetch(url)
        const list = extractArray(res?.data, 'data', 'Data', 'items', 'Items')
        myOwnedItems.value = list.map(baseOptions.normalize)

        return myOwnedItems.value
      } catch (err) {
        base.error.value = err?.message || 'Failed to fetch owned items'
        throw err
      } finally {
        base.loading.value = false
      }
    }

    // Fetch registered items
    const fetchRegistered = async (params = {}) => {
      if (!registeredEndpoint) return []

      base.loading.value = true
      base.error.value = null

      try {
        const queryParams = new URLSearchParams()
        if (params.page) queryParams.append('page', params.page)
        if (params.limit) queryParams.append('limit', params.limit)

        const query = queryParams.toString()
        const url = query ? `${registeredEndpoint}?${query}` : registeredEndpoint

        const res = await apiFetch(url)
        const list = extractArray(res?.data, 'data', 'Data', 'items', 'Items')
        myRegisteredItems.value = list.map(baseOptions.normalize)

        return myRegisteredItems.value
      } catch (err) {
        base.error.value = err?.message || 'Failed to fetch registered items'
        throw err
      } finally {
        base.loading.value = false
      }
    }

    return {
      // Base store state
      ...base,

      // Additional state
      myOwnedItems,
      myRegisteredItems,

      // Additional actions
      fetchOwned,
      fetchRegistered,
    }
  })
}

/**
 * Create a membership-based store (for groups, events with join/leave)
 *
 * @example
 * const useGroupsStore = createMembershipStore('groups', {
 *   endpoint: '/api/groups',
 *   normalize: normalizeGroup,
 *   joinAction: (id) => `/api/groups/${id}/join`,
 *   leaveAction: (id) => `/api/groups/${id}/leave`,
 * })
 */
export function createMembershipStore(name, options) {
  const {
    joinAction,
    leaveAction,
    membershipEndpoint,
    ...baseOptions
  } = options

  const baseStore = createBaseStore(name, {
    hasPagination: true,
    ...baseOptions,
  })

  return defineStore(name, () => {
    // Get base store instance
    const base = baseStore()

    // Membership state
    const joinedIds = ref(new Set())
    const membersMap = ref({}) // id -> members[]

    // Check if joined
    const isJoined = (id) => joinedIds.value.has(Number(id))

    // Join
    const join = async (id) => {
      if (!joinAction) throw new Error('joinAction not configured')

      base.loading.value = true
      try {
        const endpoint = typeof joinAction === 'function'
          ? joinAction(id)
          : `${baseOptions.endpoint}/${id}/join`

        await apiFetch(endpoint, { method: 'POST' })
        joinedIds.value.add(Number(id))

        // Refresh item data
        await base.fetchById(id)

        return true
      } catch (err) {
        base.error.value = err?.message || 'Failed to join'
        throw err
      } finally {
        base.loading.value = false
      }
    }

    // Leave
    const leave = async (id) => {
      if (!leaveAction) throw new Error('leaveAction not configured')

      base.loading.value = true
      try {
        const endpoint = typeof leaveAction === 'function'
          ? leaveAction(id)
          : `${baseOptions.endpoint}/${id}/leave`

        await apiFetch(endpoint, { method: 'DELETE' })
        joinedIds.value.delete(Number(id))

        return true
      } catch (err) {
        base.error.value = err?.message || 'Failed to leave'
        throw err
      } finally {
        base.loading.value = false
      }
    }

    // Fetch members for an item
    const fetchMembers = async (id, params = {}) => {
      if (!membershipEndpoint) return []

      base.loading.value = true
      try {
        const queryParams = new URLSearchParams()
        if (params.page) queryParams.append('page', params.page)
        if (params.limit) queryParams.append('limit', params.limit)

        const query = queryParams.toString()
        const url = query
          ? `${membershipEndpoint}/${id}/members?${query}`
          : `${membershipEndpoint}/${id}/members`

        const res = await apiFetch(url)
        const list = extractArray(res?.data, 'members', 'Members', 'data', 'Data')
        membersMap.value[id] = list

        return list
      } catch (err) {
        base.error.value = err?.message || 'Failed to fetch members'
        throw err
      } finally {
        base.loading.value = false
      }
    }

    return {
      // Base store
      ...base,

      // Additional state
      joinedIds,
      membersMap,

      // Getters
      isJoined,

      // Actions
      join,
      leave,
      fetchMembers,
    }
  })
}

export default createBaseStore
