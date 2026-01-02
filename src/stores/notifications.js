import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useNotificationsStore = defineStore('notifications', () => {
  const notifications = ref([
    {
      id: 1,
      type: 'forum',
      title: 'New reply on your thread',
      message: 'John Doe replied to "Welcome to the Alumni Community!"',
      read: false,
      createdAt: '2024-01-16T10:30:00Z',
      link: '/forum/1',
    },
    {
      id: 2,
      type: 'event',
      title: 'Event reminder',
      message: 'Alumni Networking Night is tomorrow!',
      read: false,
      createdAt: '2024-01-14T09:00:00Z',
      link: '/events/1',
    },
  ])

  const unreadCount = computed(() => notifications.value.filter((n) => !n.read).length)

  function addNotification(notification) {
    notifications.value.unshift({
      id: Date.now(),
      ...notification,
      read: false,
      createdAt: new Date().toISOString(),
    })
  }

  function markAsRead(id) {
    const notification = notifications.value.find((n) => n.id === id)
    if (notification) {
      notification.read = true
    }
  }

  function markAllAsRead() {
    notifications.value.forEach((n) => (n.read = true))
  }

  return {
    notifications,
    unreadCount,
    addNotification,
    markAsRead,
    markAllAsRead,
  }
})
