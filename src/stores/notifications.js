import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { apiFetch } from '@/utils/api'
import {
  connectSharedSocket,
  isSharedSocketOpen,
  onSharedSocketMessage,
  onSharedSocketStatus,
} from '@/utils/ws'

export const useNotificationsStore = defineStore('notifications', () => {
  const notifications = ref([])
  const unreadCount = ref(0)
  const loading = ref(false)
  const pagination = ref({ total: 0, page: 1, limit: 20 })

  const activeToast = ref(null)
  let toastTimer = null
  let unsubMessage = null
  let unsubStatus = null
  let pollTimer = null

  const hasMore = computed(() => {
    const { total, page, limit } = pagination.value
    return page * limit < total
  })

  async function fetchNotifications(page = 1, limit = 20) {
    loading.value = true
    try {
      const res = await apiFetch(`/api/notifications?page=${page}&limit=${limit}`)
      const data = res?.data
      const dataArray =
        data?.data || data?.notifications || (Array.isArray(data) ? data : [])
      if (page === 1) {
        notifications.value = dataArray
      } else {
        notifications.value.push(...dataArray)
      }
      pagination.value = {
        total: data?.total ?? 0,
        page: data?.page ?? page,
        limit: data?.limit ?? limit,
      }
    } catch (err) {
      console.error('Gagal mengambil notifikasi:', err)
    } finally {
      loading.value = false
    }
  }

  async function fetchUnreadCount() {
    try {
      const res = await apiFetch('/api/notifications/unread-count')
      if (res?.data?.unread_count !== undefined) {
        unreadCount.value = res.data.unread_count
      }
    } catch (err) {
      console.error('Gagal mengambil jumlah belum dibaca:', err)
    }
  }

  function startFallbackPolling() {
    if (pollTimer) return
    pollTimer = setInterval(() => {
      if (!isSharedSocketOpen() && localStorage.getItem('token')) {
        fetchUnreadCount()
      }
    }, 60_000)
  }

  function stopFallbackPolling() {
    if (pollTimer) {
      clearInterval(pollTimer)
      pollTimer = null
    }
  }

  function initWebSocket() {
    if (!unsubMessage) {
      unsubMessage = onSharedSocketMessage((msg) => {
        if (msg.type === 'notification' && msg.data) {
          handleIncomingNotification(msg.data)
        }
      })
    }
    if (!unsubStatus) {
      unsubStatus = onSharedSocketStatus((status) => {
        if (status === 'open') {
          stopFallbackPolling()
        } else if (status === 'closed' || status === 'max-retries') {
          startFallbackPolling()
        }
      })
    }
    connectSharedSocket()
  }

  function disconnectWebSocket() {
    stopFallbackPolling()
    if (unsubMessage) {
      unsubMessage()
      unsubMessage = null
    }
    if (unsubStatus) {
      unsubStatus()
      unsubStatus = null
    }
  }

  function handleIncomingNotification(data) {
    // Prevent duplicate processing if it's already in the list
    if (!notifications.value.some((n) => n.ID === data.ID)) {
      notifications.value.unshift(data)
      unreadCount.value++
      showToast(data)
    }
  }

  function showToast(notification) {
    if (toastTimer) clearTimeout(toastTimer)
    activeToast.value = notification
    toastTimer = setTimeout(() => {
      activeToast.value = null
    }, 5000)
  }

  function clearToast() {
    activeToast.value = null
  }

  async function markAsRead(id) {
    const n = notifications.value.find((x) => x.ID === id)
    if (!n || n.IsRead) return

    // Optimistic update
    n.IsRead = true
    unreadCount.value = Math.max(0, unreadCount.value - 1)

    try {
      await apiFetch(`/api/notifications/${id}/read`, { method: 'PATCH' })
    } catch (err) {
      console.error('Gagal menandai notifikasi sebagai dibaca:', err)
      // Revert on failure
      n.IsRead = false
      unreadCount.value++
    }
  }

  async function markAllAsRead() {
    // Optimistic update
    notifications.value.forEach((n) => (n.IsRead = true))
    unreadCount.value = 0

    try {
      await apiFetch('/api/notifications/read-all', { method: 'PATCH' })
    } catch (err) {
      console.error('Gagal menandai semua sebagai dibaca:', err)
      // Refetch actual counts
      fetchUnreadCount()
      fetchNotifications()
    }
  }

  return {
    notifications,
    unreadCount,
    loading,
    pagination,
    hasMore,
    activeToast,
    fetchNotifications,
    fetchUnreadCount,
    initWebSocket,
    disconnectWebSocket,
    markAsRead,
    markAllAsRead,
    clearToast,
  }
})
