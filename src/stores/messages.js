import { defineStore } from 'pinia'
import { ref } from 'vue'
import { apiFetch } from '@/utils/api'
import { useAuthStore } from '@/stores/auth'
import { showAlert } from '@/utils/alert.js'

const WS_BASE_URL = import.meta.env.VITE_WS_URL || 'wss://localhost:8080'
const MAX_RETRIES = 5
const BASE_DELAY_MS = 1_000

export const useMessagesStore = defineStore('messages', () => {
  const conversationList = ref([])
  const activeConversationHistory = ref([])
  const unreadCountTotal = ref(0)
  const activePartnerId = ref(null)

  let ws = null
  let retries = 0
  let reconnectTimer = null
  let intentionallyClosed = false
  let _onDisconnect = null

  // ── REST endpoints ──────────────────────────────────────────────────────

  const fetchConversations = async () => {
    try {
      const res = await apiFetch('/api/messages')
      if (res?.data) conversationList.value = res.data
    } catch (e) {}
  }

  const fetchUnreadCount = async () => {
    try {
      const res = await apiFetch('/api/messages/unread')
      if (res?.data) unreadCountTotal.value = res.data.unread_count
    } catch (e) {}
  }

  const fetchConversationByID = async (partnerID, page = 1) => {
    try {
      const res = await apiFetch(`/api/messages/${partnerID}?page=${page}&limit=50`)
      activeConversationHistory.value = res?.data?.messages ? res.data.messages.reverse() : []
    } catch (e) {
      activeConversationHistory.value = []
    } finally {
      activePartnerId.value = parseInt(partnerID)
    }
  }

  const markAsRead = async (partnerID) => {
    const conv = conversationList.value.find((c) => c.partner_id === parseInt(partnerID))
    if (conv && conv.unread_count > 0) {
      conv.unread_count = 0
      fetchUnreadCount()
    }
    activeConversationHistory.value.forEach((m) => (m.IsRead = true))
    try {
      await apiFetch(`/api/messages/${partnerID}/read`, { method: 'PATCH' })
    } catch (e) {}
  }

  // ── WebSocket ────────────────────────────────────────────────────────────

  const _scheduleReconnect = () => {
    if (intentionallyClosed || retries >= MAX_RETRIES) {
      if (retries >= MAX_RETRIES && _onDisconnect) _onDisconnect()
      return
    }
    const delay = BASE_DELAY_MS * Math.pow(2, retries)
    retries++
    reconnectTimer = setTimeout(() => _openSocket(), delay)
  }

  const _openSocket = () => {
    const authStore = useAuthStore()
    if (!authStore.token) return

    const wsUrl = `${WS_BASE_URL}/api/ws?token=${encodeURIComponent(authStore.token)}`
    ws = new WebSocket(wsUrl)

    ws.onopen = () => {
      retries = 0
    }

    ws.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data)
        const authId = authStore.user?.id

        if (payload.type === 'message') {
          const msg = payload.data
          const isRelevant =
            (msg.SenderID === activePartnerId.value && msg.ReceiverID === authId) ||
            (msg.SenderID === authId && msg.ReceiverID === activePartnerId.value)

          if (isRelevant) {
            // Check if this is a message sent by the current user (optimistic update)
            if (msg.SenderID === authId) {
              // Find and replace the temporary optimistic message
              const tempIndex = activeConversationHistory.value.findIndex(
                (m) => m.SenderID === authId && m.Content === msg.Content && m.ID !== msg.ID,
              )
              if (tempIndex !== -1) {
                activeConversationHistory.value[tempIndex] = msg
              } else {
                const exists = activeConversationHistory.value.some((m) => m.ID === msg.ID)
                if (!exists) activeConversationHistory.value.push(msg)
              }
            } else {
              const exists = activeConversationHistory.value.some((m) => m.ID === msg.ID)
              if (!exists) activeConversationHistory.value.push(msg)
            }
            if (msg.ReceiverID === authId) markAsRead(activePartnerId.value)
          }

          fetchConversations()
          fetchUnreadCount()
        } else if (payload.type === 'error') {
          showAlert('Kesalahan Chat: ' + payload.message, 'Error')
        }
      } catch (e) {}
    }

    ws.onerror = () => {}

    ws.onclose = ({ code, wasClean }) => {
      if (code === 1008 || (code === 1000 && wasClean)) {
        if (_onDisconnect) _onDisconnect()
        return
      }
      _scheduleReconnect()
    }
  }

  const initWebSocket = (onDisconnect) => {
    intentionallyClosed = false
    retries = 0
    clearTimeout(reconnectTimer)
    _onDisconnect = onDisconnect ?? null
    if (ws) ws.close()
    _openSocket()
  }

  const disconnectWebSocket = () => {
    intentionallyClosed = true
    clearTimeout(reconnectTimer)
    if (ws) {
      ws.close()
      ws = null
    }
  }

  // Returns null on success, error string on failure
  const sendMessage = (receiverID, content, replyToId = null) => {
    if (ws && ws.readyState === WebSocket.OPEN) {
      const payload = { receiver_id: parseInt(receiverID), content }
      if (replyToId) payload.reply_to_id = replyToId
      ws.send(JSON.stringify(payload))
      return null
    }
    return 'Koneksi WebSocket terputus — klik Sambungkan ulang untuk memulihkan koneksi.'
  }

  return {
    conversationList,
    activeConversationHistory,
    unreadCountTotal,
    activePartnerId,
    fetchConversations,
    fetchUnreadCount,
    fetchConversationByID,
    markAsRead,
    initWebSocket,
    disconnectWebSocket,
    sendMessage,
  }
})
