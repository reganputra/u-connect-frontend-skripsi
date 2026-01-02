<template>
  <div class="max-w-4xl mx-auto space-y-6">
    <div class="flex items-center justify-between">
      <h1 class="text-3xl font-bold text-gray-900">Notifications</h1>
      <BaseButton variant="ghost" @click="markAllRead" v-if="notificationsStore.unreadCount > 0">
        Mark all as read
      </BaseButton>
    </div>

    <div class="space-y-3">
      <BaseCard
        v-for="notification in notificationsStore.notifications"
        :key="notification.id"
        :class="['cursor-pointer transition-colors', !notification.read && 'bg-blue-50']"
        @click="handleNotificationClick(notification)"
      >
        <div class="flex items-start gap-4">
          <div
            :class="[
              'w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0',
              notificationIconClass(notification.type),
            ]"
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                v-if="notification.type === 'forum'"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z"
              />
              <path
                v-else-if="notification.type === 'job'"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
              <path
                v-else-if="notification.type === 'event'"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
              <path
                v-else
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <div class="flex-1 min-w-0">
            <div class="flex items-start justify-between gap-4">
              <div class="flex-1">
                <h3
                  :class="[
                    'font-semibold mb-1',
                    !notification.read ? 'text-gray-900' : 'text-gray-700',
                  ]"
                >
                  {{ notification.title }}
                </h3>
                <p :class="['text-sm', !notification.read ? 'text-gray-700' : 'text-gray-600']">
                  {{ notification.message }}
                </p>
              </div>
              <span class="text-xs text-gray-500 whitespace-nowrap">{{
                formatDate(notification.createdAt)
              }}</span>
            </div>
          </div>
          <div
            v-if="!notification.read"
            class="w-2 h-2 bg-blue-600 rounded-full flex-shrink-0 mt-2"
          ></div>
        </div>
      </BaseCard>

      <EmptyState
        v-if="notificationsStore.notifications.length === 0"
        title="No notifications"
        message="You're all caught up!"
      />
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'
import { useNotificationsStore } from '@/stores/notifications'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import EmptyState from '@/components/ui/EmptyState.vue'

const router = useRouter()
const notificationsStore = useNotificationsStore()

const handleNotificationClick = (notification) => {
  notificationsStore.markAsRead(notification.id)
  if (notification.link) {
    router.push(notification.link)
  }
}

const markAllRead = () => {
  notificationsStore.markAllAsRead()
}

const notificationIconClass = (type) => {
  const classes = {
    forum: 'bg-blue-100 text-blue-600',
    job: 'bg-green-100 text-green-600',
    event: 'bg-purple-100 text-purple-600',
    mentoring: 'bg-orange-100 text-orange-600',
  }
  return classes[type] || 'bg-gray-100 text-gray-600'
}

const formatDate = (dateString) => {
  const date = new Date(dateString)
  const now = new Date()
  const diffInHours = Math.floor((now - date) / (1000 * 60 * 60))

  if (diffInHours < 1) return 'Just now'
  if (diffInHours < 24) return `${diffInHours}h ago`
  if (diffInHours < 48) return 'Yesterday'
  return date.toLocaleDateString()
}
</script>
