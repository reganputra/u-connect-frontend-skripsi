import { defineStore } from 'pinia'
import { ref } from 'vue'
import { apiFetch } from '@/utils/api'
import { useAuthStore } from '@/stores/auth'

export const useMessagesStore = defineStore('messages', () => {
  const conversationList = ref([]) // Array of concise conversation states
  const activeConversationHistory = ref([]) // Chat messages for open window
  const unreadCountTotal = ref(0)
  const activePartnerId = ref(null)
  
  let ws = null

  const fetchConversations = async () => {
    try {
      const res = await apiFetch('/api/messages')
      if (res?.data) {
        conversationList.value = res.data
      }
    } catch(e) {
      console.error('Failed to fetch conversations', e)
    }
  }

  const fetchUnreadCount = async () => {
    try {
      const res = await apiFetch('/api/messages/unread')
      if (res?.data) {
        unreadCountTotal.value = res.data.unread_count
      }
    } catch(e) {}
  }

  const fetchConversationByID = async (partnerID, page = 1) => {
    try {
      const res = await apiFetch(`/api/messages/${partnerID}?page=${page}&limit=50`)
      if (res?.data?.messages) {
        // Backend returns latest first based on page, but we want oldest first for chat flow visually
        activeConversationHistory.value = res.data.messages.reverse()
      } else {
        activeConversationHistory.value = []
      }
      activePartnerId.value = parseInt(partnerID)
    } catch(e) {
      activeConversationHistory.value = []
      activePartnerId.value = parseInt(partnerID)
    }
  }

  const markAsRead = async (partnerID) => {
    // Optimistic local update
    const conv = conversationList.value.find(c => c.partner_id === parseInt(partnerID))
    if (conv && conv.unread_count > 0) {
      conv.unread_count = 0
      fetchUnreadCount() // trigger refresh from backend
    }
    
    activeConversationHistory.value.forEach(m => m.IsRead = true)

    try {
      await apiFetch(`/api/messages/${partnerID}/read`, { method: 'PATCH' })
    } catch(e) {
      console.error('Failed to mark as read', e)
    }
  }

  const initWebSocket = () => {
    const authStore = useAuthStore()
    if (!authStore.token) return
    if (ws) ws.close()

    const wsUrl = `ws://localhost:8080/api/ws?token=${authStore.token}`
    ws = new WebSocket(wsUrl)

    ws.onopen = () => {
      console.log('Chat WebSocket connected')
    }

    ws.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data)
        
        if (payload.type === 'message') {
          const msg = payload.data
          const authId = authStore.user?.id
          
          // Check if this message belongs to the actively opened thread
          const isRelevant = 
            (msg.SenderID === activePartnerId.value && msg.ReceiverID === authId) ||
            (msg.SenderID === authId && msg.ReceiverID === activePartnerId.value)
            
          if (isRelevant) {
            activeConversationHistory.value.push(msg)
            
            if (msg.ReceiverID === authId) {
                // If it's sent to us, conceptually we just read it since we are looking at it
                markAsRead(activePartnerId.value)
            }
          }
          
          fetchConversations() // update the list
          fetchUnreadCount() // update globals

        } else if (payload.type === 'error') {
          alert("Chat Error: " + payload.message)
        }
      } catch (e) {
        console.error('Error parsing WS message', e)
      }
    }

    ws.onclose = () => {
      console.log('Chat WebSocket disconnected')
    }
  }

  const sendMessage = (receiverID, content) => {
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ 
        receiver_id: parseInt(receiverID), 
        content: content 
      }))
    } else {
      alert("WebSocket disconnected. Please refresh the page.")
    }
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
    sendMessage
  }
})
