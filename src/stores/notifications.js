import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { API_BASE_URL, apiFetch } from '@/utils/api'

export const useNotificationsStore = defineStore('notifications', () => {
  const notifications = ref([])
  const unreadCount = ref(0)
  const loading = ref(false)
  const ws = ref(null)
  const pagination = ref({ total: 0, page: 1, limit: 20 })

  const activeToast = ref(null)
  let toastTimer = null

  const hasMore = computed(() => {
    const { total, page, limit } = pagination.value
    return page * limit < total
  })

  async function fetchNotifications(page = 1, limit = 20) {
    loading.value = true
    try {
      const res = await apiFetch(`/api/notifications?page=${page}&limit=${limit}`)
      const data = res?.data
      const dataArray = data?.notifications || (Array.isArray(data) ? data : [])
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
      const res = await apiFetch('/api/notifications/unread')
      if (res?.data?.unread_count !== undefined) {
        unreadCount.value = res.data.unread_count
      }
    } catch (err) {
      console.error('Gagal mengambil jumlah belum dibaca:', err)
    }
  }

  function initWebSocket(token) {
    if (ws.value) return // already connected

    const wsUrl = API_BASE_URL.replace(/^http/, 'ws') + `/api/ws?token=${token}`
    const socket = new WebSocket(wsUrl)

    socket.onopen = () => {
      console.log('WebSocket connected')
    }

    socket.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data)
        if (msg.type === 'notification' && msg.data) {
          handleIncomingNotification(msg.data)
        }
      } catch (err) {
        console.error('Gagal mem-parsing pesan WS:', err)
      }
    }

    socket.onclose = () => {
      console.log('WebSocket disconnected')
      ws.value = null
      // Optional: implement backoff reconnect logic if needed
    }

    ws.value = socket
  }

  function disconnectWebSocket() {
    if (ws.value) {
      ws.value.close()
      ws.value = null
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
