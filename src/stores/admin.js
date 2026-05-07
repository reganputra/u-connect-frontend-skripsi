import { defineStore } from 'pinia'
import { ref } from 'vue'
import { apiFetch } from '@/utils/api'

export const useAdminStore = defineStore('admin', () => {
  // --- State ---
  const stats = ref(null)
  const users = ref([])
  const userDetail = ref(null)
  const pagination = ref({ total: 0, page: 1, limit: 20 })
  const loading = ref(false)
  const error = ref(null)

  const clearError = () => {
    error.value = null
  }
  const setError = (e) => {
    error.value = e?.message || 'An error occurred'
  }

  // --- Dashboard ---
  const fetchDashboardStats = async () => {
    clearError()
    loading.value = true
    try {
      const res = await apiFetch('/api/admin/dashboard')
      stats.value = res?.data || null
    } catch (e) {
      setError(e)
    } finally {
      loading.value = false
    }
  }

  // --- User Management ---
  const fetchUsers = async ({ page = 1, limit = 20, role = '' } = {}) => {
    clearError()
    loading.value = true
    try {
      const params = new URLSearchParams({ page, limit })
      if (role) params.set('role', role)
      const res = await apiFetch(`/api/admin/users?${params}`)
      const data = res?.data
      if (Array.isArray(data)) {
        users.value = data
      } else {
        users.value = data?.data || []
        pagination.value = {
          total: data?.total ?? 0,
          page: data?.page ?? page,
          limit: data?.limit ?? limit,
        }
      }
    } catch (e) {
      setError(e)
      users.value = []
    } finally {
      loading.value = false
    }
  }

  const fetchUserDetail = async (id) => {
    clearError()
    loading.value = true
    try {
      const res = await apiFetch(`/api/admin/users/${id}`)
      userDetail.value = res?.data || null
    } catch (e) {
      setError(e)
      userDetail.value = null
    } finally {
      loading.value = false
    }
  }

  const updateUserStatus = async (id, isActive) => {
    clearError()
    const res = await apiFetch(`/api/admin/users/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ is_active: isActive }),
    })
    // Optimistically update the local list
    const idx = users.value.findIndex((u) => u.ID === id || u.id === id)
    if (idx !== -1) users.value[idx] = { ...users.value[idx], IsActive: isActive }
    if (userDetail.value && (userDetail.value.ID === id || userDetail.value.id === id)) {
      userDetail.value = { ...userDetail.value, IsActive: isActive }
    }
    return res?.data
  }

  const updateUserRole = async (id, role) => {
    clearError()
    const res = await apiFetch(`/api/admin/users/${id}/role`, {
      method: 'PATCH',
      body: JSON.stringify({ role }),
    })
    const idx = users.value.findIndex((u) => u.ID === id || u.id === id)
    if (idx !== -1) users.value[idx] = { ...users.value[idx], Role: role }
    if (userDetail.value && (userDetail.value.ID === id || userDetail.value.id === id)) {
      userDetail.value = { ...userDetail.value, Role: role }
    }
    return res?.data
  }

  const unlockUser = async (id) => {
    clearError()
    const res = await apiFetch(`/api/admin/users/${id}/unlock-reset`, {
      method: 'PATCH',
    })
    return res?.data
  }

  // --- Direct Content Deletion ---
  const deleteContent = async (type, id) => {
    clearError()
    const endpoint = {
      post: `/api/admin/posts/${id}`,
      group: `/api/admin/groups/${id}`,
      event: `/api/admin/events/${id}`,
      job: `/api/admin/jobs/${id}`,
    }[type]
    if (!endpoint) throw new Error(`Unknown content type: ${type}`)
    const res = await apiFetch(endpoint, { method: 'DELETE' })
    return res?.data
  }

  return {
    stats,
    users,
    userDetail,
    pagination,
    loading,
    error,
    fetchDashboardStats,
    fetchUsers,
    fetchUserDetail,
    updateUserStatus,
    updateUserRole,
    unlockUser,
    deleteContent,
  }
})
