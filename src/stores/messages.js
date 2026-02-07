import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useMessagesStore = defineStore('messages', () => {
  // Mock Data
  // Conversations: [ { id, participants: [userId, userId], messages: [], lastMessage: {}, unreadCount: 0 } ]
  const conversations = ref([
    {
      id: 1,
      participants: [1, 2], // John & Jane
      lastMessage: {
        id: 101,
        senderId: 2,
        text: 'Hey John, check out the new event!',
        timestamp: '2024-01-15T10:30:00',
        read: false,
      },
      messages: [
        {
          id: 100,
          senderId: 1,
          text: 'Hi Jane, how are you?',
          timestamp: '2024-01-15T10:00:00',
          read: true,
        },
        {
          id: 101,
          senderId: 2,
          text: 'Hey John, check out the new event!',
          timestamp: '2024-01-15T10:30:00',
          read: false,
        },
      ],
      unreadCount: 1, // For user 1 (John)
    },
    {
      id: 2,
      participants: [1, 3], // John & Bob
      lastMessage: {
        id: 202,
        senderId: 1,
        text: 'Thanks for the info, Bob.',
        timestamp: '2024-01-14T15:45:00',
        read: true,
      },
      messages: [
        {
          id: 201,
          senderId: 3,
          text: 'Here is the link you asked for.',
          timestamp: '2024-01-14T14:20:00',
          read: true,
        },
        {
          id: 202,
          senderId: 1,
          text: 'Thanks for the info, Bob.',
          timestamp: '2024-01-14T15:45:00',
          read: true,
        },
      ],
      unreadCount: 0,
    },
  ])

  const getConversationsForUser = (userId) => {
    // Filter conversations where userId is in participants
    // Sort by lastMessage timestamp
    return conversations.value
      .filter((c) => c.participants.includes(userId))
      .sort((a, b) => new Date(b.lastMessage.timestamp) - new Date(a.lastMessage.timestamp))
  }

  const getConversation = (conversationId) => {
    return conversations.value.find((c) => c.id === parseInt(conversationId))
  }

  const getConversationByParticipants = (user1, user2) => {
    return conversations.value.find(
      (c) => c.participants.includes(user1) && c.participants.includes(user2),
    )
  }

  const canStartConversation = (senderId, receiverId, userStore) => {
    // Check if sender follows receiver
    const sender = userStore.getUserById(senderId)
    if (!sender) return { allowed: false, reason: 'User not found' }

    // User must follow the person they want to message
    const isFollowing = sender.following && sender.following.includes(receiverId)

    if (!isFollowing) {
      return {
        allowed: false,
        reason: 'You must follow this user before sending a message',
      }
    }

    return { allowed: true }
  }

  const createConversation = (senderId, receiverId, userStore = null) => {
    const existing = getConversationByParticipants(senderId, receiverId)
    if (existing) return { success: true, conversation: existing }

    // If userStore is provided, check follow requirement
    if (userStore) {
      const canStart = canStartConversation(senderId, receiverId, userStore)
      if (!canStart.allowed) {
        return {
          success: false,
          error: canStart.reason,
          needsFollow: true,
        }
      }
    }

    const newConv = {
      id: Date.now(),
      participants: [senderId, receiverId],
      lastMessage: null,
      messages: [],
      unreadCount: 0,
    }
    conversations.value.unshift(newConv)
    return { success: true, conversation: newConv }
  }

  const sendMessage = (conversationId, senderId, text) => {
    const conv = getConversation(conversationId)
    if (conv) {
      const newMessage = {
        id: Date.now(),
        senderId,
        text,
        timestamp: new Date().toISOString(),
        read: false,
      }
      conv.messages.push(newMessage)
      conv.lastMessage = newMessage
      // Increment unread for the OTHER participant ?
      // Simplified: assume only one 'unreadCount' property for now, implying unread for the viewer
      // Ideally unreadCount should be keyed by userId
      conv.unreadCount++
      return newMessage
    }
    return null
  }

  const markAsRead = (conversationId) => {
    const conv = getConversation(conversationId)
    if (conv) {
      conv.unreadCount = 0
      conv.messages.forEach((m) => (m.read = true))
    }
  }

  return {
    conversations,
    getConversationsForUser,
    getConversation,
    createConversation,
    canStartConversation,
    sendMessage,
    markAsRead,
  }
})
