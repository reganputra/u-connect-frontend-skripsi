<template>
  <div class="max-w-4xl mx-auto space-y-6">
    <div class="flex items-center justify-between">
      <h1 class="text-3xl font-bold text-gray-900">Notifications</h1>
      <BaseButton variant="ghost" @click="markAllRead" v-if="notificationsStore.unreadCount > 0">
        Mark all as read
      </BaseButton>
    </div>

    <div class="space-y-3">
      <div v-if="notificationsStore.loading" class="flex justify-center py-8">
        <LoadingSpinner />
      </div>

      <template v-else>
        <BaseCard
          v-for="notification in notificationsStore.notifications"
          :key="notification.ID"
          :class="['cursor-pointer transition-colors', !notification.IsRead && 'bg-blue-50']"
          @click="handleNotificationClick(notification)"
        >
          <div class="flex items-start gap-4">
              <div
              :class="[
                'w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0',
                notificationIconClass(notification),
              ]"
            >
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  v-if="['report_rejected', 'report_resolved_deleted', 'content_deleted_by_admin'].includes(notification.NotificationType) || notification.ReferenceType === 'report'"
                  stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
                <path
                  v-else-if="['forum', 'post', 'comment', 'group', 'group_article', 'group_comment'].includes(notification.ReferenceType)"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z"
                />
                <path
                  v-else-if="['job', 'job_application'].includes(notification.ReferenceType)"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
                <path
                  v-else-if="notification.ReferenceType === 'event'"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
                <path
                  v-else-if="notification.ReferenceType === 'message'"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"
                />
                <path
                  v-else-if="notification.ReferenceType === 'mentor_request'"
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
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
                      !notification.IsRead ? 'text-gray-900' : 'text-gray-700',
                    ]"
                  >
                    {{ notification.Title }}
                  </h3>
                  <p :class="['text-sm', !notification.IsRead ? 'text-gray-700' : 'text-gray-600']">
                    {{ notification.Body }}
                  </p>
                </div>
                <span class="text-xs text-gray-500 whitespace-nowrap">{{
                  formatDate(notification.CreatedAt)
                }}</span>
              </div>
            </div>
            <div
              v-if="!notification.IsRead"
              class="w-2 h-2 bg-blue-600 rounded-full flex-shrink-0 mt-2"
            ></div>
          </div>
        </BaseCard>

        <EmptyState
          v-if="notificationsStore.notifications.length === 0"
          title="No notifications"
          message="You're all caught up!"
        />

        <div v-if="notificationsStore.hasMore" class="flex justify-center pt-2">
          <BaseButton variant="secondary" :loading="notificationsStore.loading" @click="loadMore">
            Load More
          </BaseButton>
        </div>
      </template>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useNotificationsStore } from '@/stores/notifications'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'

const router = useRouter()
const notificationsStore = useNotificationsStore()
const currentPage = ref(1)

onMounted(() => {
  currentPage.value = 1
  notificationsStore.fetchNotifications(1)
})

const loadMore = () => {
  currentPage.value++
  notificationsStore.fetchNotifications(currentPage.value)
}

const handleNotificationClick = (notification) => {
  notificationsStore.markAsRead(notification.ID)
  
  if (notification.RedirectURL) {
    router.push(notification.RedirectURL)
  }
}

const markAllRead = () => {
  notificationsStore.markAllAsRead()
}

const notificationIconClass = (notification) => {
  if (!notification) return 'bg-gray-100 text-gray-600'
  const type = notification.ReferenceType
  const action = notification.NotificationType
  
  if (['report_rejected', 'report_resolved_deleted', 'content_deleted_by_admin'].includes(action) || type === 'report') return 'bg-red-100 text-red-600'
  if (['post', 'forum', 'comment', 'group', 'group_article', 'group_comment'].includes(type)) return 'bg-blue-100 text-blue-600'
  if (['job', 'job_application'].includes(type)) return 'bg-green-100 text-green-600'
  if (type === 'event') return 'bg-purple-100 text-purple-600'
  if (type === 'mentor_request') return 'bg-orange-100 text-orange-600'
  if (type === 'message') return 'bg-teal-100 text-teal-600'
  return 'bg-gray-100 text-gray-600'
}

const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  const now = new Date()
  const diffInHours = Math.floor((now - date) / (1000 * 60 * 60))

  if (diffInHours < 1) return 'Just now'
  if (diffInHours < 24) return `${diffInHours}h ago`
  if (diffInHours < 48) return 'Yesterday'
  return date.toLocaleDateString()
}
</script>
