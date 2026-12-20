import { defineStore } from 'pinia'
import { ref } from 'vue'
import { apiFetch } from '@/utils/api'

export const useAnnouncementStore = defineStore('announcement', () => {
  const activeBanners = ref([])
  const adminAnnouncements = ref([])
  const adminPagination = ref({ total: 0, page: 1, limit: 20 })
  const loading = ref(false)
  const error = ref(null)

  // Local storage keys for dismissed banners
  const DISMISSED_KEY = 'dismissed_announcement_ids'

  const getDismissedIDs = () => {
    try {
      const stored = localStorage.getItem(DISMISSED_KEY)
      return stored ? JSON.parse(stored) : []
    } catch {
      return []
    }
  }

  const dismissBanner = (id) => {
    const dismissed = getDismissedIDs()
    if (!dismissed.includes(id)) {
      dismissed.push(id)
      localStorage.setItem(DISMISSED_KEY, JSON.stringify(dismissed))
    }
    activeBanners.value = activeBanners.value.filter((b) => b.id !== id)
  }

  const fetchActiveBanners = async () => {
    try {
      const res = await apiFetch('/api/announcements/active')
      const items = res?.data || []
      const dismissed = getDismissedIDs()
      activeBanners.value = items.filter((b) => !dismissed.includes(b.id))
      return activeBanners.value
    } catch {
      activeBanners.value = []
      return []
    }
  }

  const fetchAdminAnnouncements = async ({ page = 1, limit = 20 } = {}) => {
    loading.value = true
    error.value = null
    try {
      const params = new URLSearchParams({ page, limit })
      const res = await apiFetch(`/api/admin/announcements?${params}`)
      const data = res?.data
      adminAnnouncements.value = data?.data || []
      adminPagination.value = {
        total: data?.total ?? 0,
        page: data?.page ?? page,
        limit: data?.limit ?? limit,
      }
      return data
    } catch (e) {
      error.value = e?.message || 'Gagal mengambil daftar pengumuman'
      adminAnnouncements.value = []
      return null
    } finally {
      loading.value = false
    }
  }

  const createBroadcast = async (payload) => {
    loading.value = true
    error.value = null
    try {
      const res = await apiFetch('/api/admin/announcements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      await fetchAdminAnnouncements({ page: 1 })
      return res?.data
    } catch (e) {
      error.value = e?.message || 'Gagal membuat pengumuman broadcast'
      throw e
    } finally {
      loading.value = false
    }
  }

  const updateAnnouncement = async (id, payload) => {
    loading.value = true
    error.value = null
    try {
      const res = await apiFetch(`/api/admin/announcements/${id}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      })
      await fetchAdminAnnouncements({ page: adminPagination.value.page })
      return res?.data
    } catch (e) {
      error.value = e?.message || 'Gagal memperbarui pengumuman'
      throw e
    } finally {
      loading.value = false
    }
  }

  const deleteAnnouncement = async (id) => {
    loading.value = true
    error.value = null
    try {
      const res = await apiFetch(`/api/admin/announcements/${id}`, {
        method: 'DELETE',
      })
      await fetchAdminAnnouncements({ page: adminPagination.value.page })
      return res?.data
    } catch (e) {
      error.value = e?.message || 'Gagal menghapus pengumuman'
      throw e
    } finally {
      loading.value = false
    }
  }

  return {
    activeBanners,
    adminAnnouncements,
    adminPagination,
    loading,
    error,
    dismissBanner,
    fetchActiveBanners,
    fetchAdminAnnouncements,
    createBroadcast,
    updateAnnouncement,
    deleteAnnouncement,
  }
})
