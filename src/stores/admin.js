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
  const fetchUsers = async ({ page = 1, limit = 20, role = '', search = '' } = {}) => {
    clearError()
    loading.value = true
    try {
      const params = new URLSearchParams({ page, limit })
      if (role) params.set('role', role)
      if (search) params.set('search', search)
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
      // Handle specific SQL column error
      if (e.message && e.message.includes('column up.name does not exist')) {
        // Fallback: try without search parameter if search is causing the error
        if (search) {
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
            // Show warning to user that search is temporarily unavailable
            console.warn('Search functionality temporarily unavailable due to backend issue')
            return
          } catch (fallbackError) {
            setError(fallbackError)
          }
        } else {
          setError(e)
        }
      } else {
        setError(e)
      }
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
    if (idx !== -1) users.value[idx] = { ...users.value[idx], is_active: isActive }
    if (userDetail.value && (userDetail.value.ID === id || userDetail.value.id === id)) {
      userDetail.value = { ...userDetail.value, is_active: isActive }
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
    if (idx !== -1) users.value[idx] = { ...users.value[idx], role: role }
    if (userDetail.value && (userDetail.value.ID === id || userDetail.value.id === id)) {
      userDetail.value = { ...userDetail.value, role: role }
    }
    return res?.data
  }

  const updateUserProfile = async (id, profileData) => {
    clearError()
    const res = await apiFetch(`/api/admin/users/${id}/profile`, {
      method: 'PATCH',
      body: JSON.stringify(profileData),
    })

    // Update the profile in the local state
    const idx = users.value.findIndex((u) => u.ID === id || u.id === id)
    if (idx !== -1) {
      users.value[idx] = {
        ...users.value[idx],
        Profile: {
          ...users.value[idx].Profile,
          ...profileData,
        },
      }
    }

    if (userDetail.value && (userDetail.value.ID === id || userDetail.value.id === id)) {
      userDetail.value = {
        ...userDetail.value,
        Profile: {
          ...userDetail.value.Profile,
          ...profileData,
        },
      }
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

  // --- Experience Management ---
  const addUserExperience = async (userId, experienceData) => {
    clearError()
    const res = await apiFetch(`/api/admin/users/${userId}/experience`, {
      method: 'POST',
      body: JSON.stringify(experienceData),
    })

    // Update the user detail with new experience
    if (userDetail.value && userDetail.value.ID === userId) {
      if (!userDetail.value.Profile.Experiences) {
        userDetail.value.Profile.Experiences = []
      }
      userDetail.value.Profile.Experiences.push(res?.data)
    }

    return res?.data
  }

  const updateUserExperience = async (userId, experienceId, experienceData) => {
    clearError()
    const res = await apiFetch(`/api/admin/users/${userId}/experience/${experienceId}`, {
      method: 'PUT',
      body: JSON.stringify(experienceData),
    })

    // Update the experience in user detail
    if (userDetail.value && userDetail.value.ID === userId) {
      const expIndex = userDetail.value.Profile.Experiences?.findIndex(
        (exp) => exp.ID === experienceId,
      )
      if (expIndex !== -1) {
        userDetail.value.Profile.Experiences[expIndex] = res?.data
      }
    }

    return res?.data
  }

  const deleteUserExperience = async (userId, experienceId) => {
    clearError()
    const res = await apiFetch(`/api/admin/users/${userId}/experience/${experienceId}`, {
      method: 'DELETE',
    })

    // Remove the experience from user detail
    if (userDetail.value && userDetail.value.ID === userId) {
      userDetail.value.Profile.Experiences =
        userDetail.value.Profile.Experiences?.filter((exp) => exp.ID !== experienceId) || []
    }

    return res?.data
  }

  // --- Admin Activity Logs ---
  const logs = ref([])
  const logsPagination = ref({ total: 0, page: 1, limit: 20 })

  const fetchAdminLogs = async ({ page = 1, limit = 20, action = '', targetType = '' } = {}) => {
    clearError()
    loading.value = true
    try {
      const params = new URLSearchParams({ page, limit })
      if (action) params.set('action', action)
      if (targetType) params.set('target_type', targetType)
      const res = await apiFetch(`/api/admin/logs?${params}`)
      const data = res?.data
      logs.value = data?.data || []
      logsPagination.value = {
        total: data?.total ?? 0,
        page: data?.page ?? page,
        limit: data?.limit ?? limit,
      }
      return data
    } catch (e) {
      setError(e)
      logs.value = []
      return null
    } finally {
      loading.value = false
    }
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
    logs,
    logsPagination,
    pagination,
    loading,
    error,
    fetchDashboardStats,
    fetchUsers,
    fetchUserDetail,
    fetchAdminLogs,
    updateUserStatus,
    updateUserRole,
    updateUserProfile,
    unlockUser,
    addUserExperience,
    updateUserExperience,
    deleteUserExperience,
    deleteContent,
  }
})
