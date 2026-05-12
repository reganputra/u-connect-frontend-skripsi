import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { apiFetch } from '@/utils/api'
import { createBaseStore } from './factory'
import { extractField, extractArray } from '@/utils/normalizers'

// Simple normalizer for category items
const normalizeCategory = (item) => ({
  id: extractField(item, ['ID', 'id'], null),
  name: extractField(item, ['Name', 'name'], ''),
  description: extractField(item, ['Description', 'description'], ''),
  raw: item,
})

// Create store using factory (use unique name to avoid collision)
const useBaseCategoriesStore = createBaseStore('categories-base', {
  endpoint: '/api/categories',
  normalize: normalizeCategory,
  idField: 'id',
})

// Extend with custom functionality
export const useCategoriesStore = defineStore('categories', () => {
  // Use local refs instead of base store for proper reactivity
  const categories = ref([])
  const loading = ref(false)
  const error = ref(null)

  // Custom computed for category names (backward compatible)
  const categoryNames = computed(() => categories.value.map((c) => c.name))
  const isLoading = computed(() => loading.value)
  const hasError = computed(() => error.value !== null)
  const isEmpty = computed(() => categories.value.length === 0)

  // Custom fetch with caching - use GET /api/categories
  const fetchCategories = async () => {
    if (categories.value.length) return // already loaded — skip
    loading.value = true
    try {
      const res = await apiFetch('/api/categories')
      // Response structure: { data: [array], success: true }
      const data = Array.isArray(res.data)
        ? res.data
        : extractArray(res, ['data', 'categories'], [])
      categories.value = data.map(normalizeCategory)
    } catch (e) {
      error.value = e?.message || 'Failed to fetch categories'
    } finally {
      loading.value = false
    }
  }

  // Custom force refresh - always fetch fresh data
  const forceRefresh = async () => {
    categories.value = []
    loading.value = true
    try {
      const res = await apiFetch('/api/categories')
      // Response structure: { data: [array], success: true }
      const data = Array.isArray(res.data)
        ? res.data
        : extractArray(res, ['data', 'categories'], [])
      categories.value = data.map(normalizeCategory)
    } catch (e) {
      error.value = e?.message || 'Failed to fetch categories'
    } finally {
      loading.value = false
    }
  }

  // Admin endpoints use different base path
  const createCategory = async ({ name, description }) => {
    const res = await apiFetch('/api/admin/categories', {
      method: 'POST',
      body: JSON.stringify({ name, description }),
    })
    const created = normalizeCategory(res?.data)
    if (created.id) {
      categories.value.push(created)
    }
    return created
  }

  const updateCategory = async (id, { name, description }) => {
    const res = await apiFetch(`/api/admin/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ name, description }),
    })
    const updated = normalizeCategory(res?.data)
    if (updated.id) {
      const idx = categories.value.findIndex((c) => c.id === parseInt(id))
      if (idx !== -1) categories.value[idx] = updated
    }
    return updated
  }

  const deleteCategory = async (id) => {
    await apiFetch(`/api/admin/categories/${id}`, { method: 'DELETE' })
    categories.value = categories.value.filter((c) => c.id !== parseInt(id))
  }

  // Backward compatible helper
  const getCategoryById = (id) => categories.value.find((c) => c.id === parseInt(id))

  const reset = () => {
    categories.value = []
    error.value = null
  }

  return {
    // State
    categories,
    loading,
    error,
    isLoading,
    hasError,
    isEmpty,

    // Custom exports
    categoryNames,

    // Actions
    fetchCategories,
    forceRefresh,
    createCategory,
    updateCategory,
    deleteCategory,
    getCategoryById,
    reset,
  }
})
