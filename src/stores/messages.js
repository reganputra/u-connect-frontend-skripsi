import { defineStore } from 'pinia'
import { ref } from 'vue'
import { apiFetch } from '@/utils/api'
import { useAuthStore } from '@/stores/auth'
import { showAlert } from '@/utils/alert.js'
import {
  connectSharedSocket,
  onSharedSocketMessage,
  onSharedSocketStatus,
  sendSharedMessage,
} from '@/utils/ws'

export const useMessagesStore = defineStore('messages', () => {
  const conversationList = ref([])
  const activeConversationHistory = ref([])
  const unreadCountTotal = ref(0)
  const activePartnerId = ref(null)

  let _onDisconnect = null
  let unsubMessage = null
  let unsubStatus = null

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
      const list = res?.data?.data || res?.data?.messages
      activeConversationHistory.value = Array.isArray(list) ? [...list].reverse() : []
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

  // ── WebSocket (shared ticket-authenticated connection) ───────────────────

  const initWebSocket = (onDisconnect) => {
    _onDisconnect = onDisconnect ?? null

    if (!unsubMessage) {
      unsubMessage = onSharedSocketMessage((payload) => {
        const authStore = useAuthStore()
        const authId = authStore.user?.id

        if (payload.type === 'message') {
          const msg = payload.data
          const isRelevant =
            (msg.SenderID === activePartnerId.value && msg.ReceiverID === authId) ||
            (msg.SenderID === authId && msg.ReceiverID === activePartnerId.value)

          if (isRelevant) {
            // Hydrate ReplyTo for live WS frames (server WS payload only sends ReplyToID)
            const hydrateReply = (incoming, fallbackReplyTo = null) => {
              if (!incoming.ReplyToID || incoming.ReplyTo) return incoming
              const target = activeConversationHistory.value.find(
                (m) => m.ID === incoming.ReplyToID,
              )
              if (target) {
                return {
                  ...incoming,
                  ReplyTo: {
                    ID: target.ID,
                    SenderID: target.SenderID,
                    Content: target.Content,
                    Sender: target.Sender || null,
                  },
                }
              }
              return fallbackReplyTo ? { ...incoming, ReplyTo: fallbackReplyTo } : incoming
            }

            if (msg.SenderID === authId) {
              const tempIndex = activeConversationHistory.value.findIndex(
                (m) => m.SenderID === authId && m.Content === msg.Content && m.ID !== msg.ID,
              )
              if (tempIndex !== -1) {
                const tempMsg = activeConversationHistory.value[tempIndex]
                activeConversationHistory.value[tempIndex] = hydrateReply(msg, tempMsg.ReplyTo)
              } else {
                const exists = activeConversationHistory.value.some((m) => m.ID === msg.ID)
                if (!exists) activeConversationHistory.value.push(hydrateReply(msg))
              }
            } else {
              const exists = activeConversationHistory.value.some((m) => m.ID === msg.ID)
              if (!exists) activeConversationHistory.value.push(hydrateReply(msg))
            }
            if (msg.ReceiverID === authId) markAsRead(activePartnerId.value)
          }

          fetchConversations()
          fetchUnreadCount()
        } else if (payload.type === 'error') {
          showAlert('Kesalahan Chat: ' + payload.message, 'Error')
        }
      })
    }

    if (!unsubStatus) {
      unsubStatus = onSharedSocketStatus((status) => {
        if (status === 'max-retries' && _onDisconnect) {
          _onDisconnect()
        }
      })
    }

    connectSharedSocket()
  }

  const disconnectWebSocket = () => {
    // Only detach chat listeners; keep shared socket alive for notifications until logout
    _onDisconnect = null
    if (unsubMessage) {
      unsubMessage()
      unsubMessage = null
    }
    if (unsubStatus) {
      unsubStatus()
      unsubStatus = null
    }
  }

  // Returns null on success, error string on failure
  const sendMessage = (receiverID, content, replyToId = null) => {
    const payload = { receiver_id: parseInt(receiverID), content }
    if (replyToId) payload.reply_to_id = replyToId
    if (sendSharedMessage(payload)) {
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
