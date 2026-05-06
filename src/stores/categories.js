import { defineStore } from 'pinia'
import { computed } from 'vue'
import { apiFetch } from '@/utils/api'
import { createBaseStore } from './factory'
import { extractField } from '@/utils/normalizers'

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
  // Get base store
  const base = useBaseCategoriesStore()

  // Custom computed for category names (backward compatible)
  const categoryNames = computed(() => base.items.map((c) => c.name))

  // Custom fetch with caching
  const fetchCategories = async () => {
    if (base.items.length) return // already loaded — skip
    return base.fetchItems()
  }

  // Custom force refresh
  const forceRefresh = async () => {
    base.reset()
    return fetchCategories()
  }

  // Admin endpoints use different base path
  const createCategory = async ({ name, description }) => {
    const res = await apiFetch('/api/admin/categories', {
      method: 'POST',
      body: JSON.stringify({ name, description }),
    })
    const created = normalizeCategory(res?.data)
    if (created.id) {
      base.items.push(created)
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
      const idx = base.items.findIndex((c) => c.id === parseInt(id))
      if (idx !== -1) base.items[idx] = updated
    }
    return updated
  }

  const deleteCategory = async (id) => {
    await apiFetch(`/api/admin/categories/${id}`, { method: 'DELETE' })
    base.items = base.items.filter((c) => c.id !== parseInt(id))
  }

  // Backward compatible helper
  const getCategoryById = (id) => base.items.find((c) => c.id === parseInt(id))

  return {
    // Base store (mapped for backward compatibility)
    categories: base.items,
    loading: base.loading,
    error: base.error,
    isLoading: base.isLoading,
    hasError: base.hasError,
    isEmpty: base.isEmpty,

    // Custom exports
    categoryNames,

    // Actions
    fetchCategories,
    forceRefresh,
    createCategory,
    updateCategory,
    deleteCategory,
    getCategoryById,
    reset: base.reset,
  }
})
