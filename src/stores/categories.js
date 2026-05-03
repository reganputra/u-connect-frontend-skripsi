import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { apiFetch } from '@/utils/api'

export const useCategoriesStore = defineStore('categories', () => {
  const categories = ref([])   // [{ ID, Name, Description }]
  const loading = ref(false)
  const error = ref(null)

  // Plain string names for dropdowns
  const categoryNames = computed(() => categories.value.map((c) => c.Name || c.name))

  const fetchCategories = async () => {
    if (categories.value.length) return   // already loaded — skip
    loading.value = true
    error.value = null
    try {
      const res = await apiFetch('/api/categories')
      categories.value = Array.isArray(res?.data) ? res.data : []
    } catch (e) {
      error.value = e?.message || 'Failed to load categories'
      categories.value = []
    } finally {
      loading.value = false
    }
  }

  const forceRefresh = async () => {
    categories.value = []
    await fetchCategories()
  }

  // Admin: create
  const createCategory = async ({ name, description }) => {
    const res = await apiFetch('/api/admin/categories', {
      method: 'POST',
      body: JSON.stringify({ name, description }),
    })
    const created = res?.data
    if (created) categories.value.push(created)
    return created
  }

  // Admin: update
  const updateCategory = async (id, { name, description }) => {
    const res = await apiFetch(`/api/admin/categories/${id}`, {
      method: 'PUT',
      body: JSON.stringify({ name, description }),
    })
    const updated = res?.data
    if (updated) {
      const idx = categories.value.findIndex((c) => (c.ID || c.id) === id)
      if (idx !== -1) categories.value[idx] = updated
    }
    return updated
  }

  // Admin: delete
  const deleteCategory = async (id) => {
    await apiFetch(`/api/admin/categories/${id}`, { method: 'DELETE' })
    categories.value = categories.value.filter((c) => (c.ID || c.id) !== id)
  }

  // Helpers kept for backward compat with CategoryManagement refs
  const getCategoryById = (id) =>
    categories.value.find((c) => (c.ID || c.id) === parseInt(id))

  return {
    categories,
    categoryNames,
    loading,
    error,
    fetchCategories,
    forceRefresh,
    createCategory,
    updateCategory,
    deleteCategory,
    getCategoryById,
  }
})
