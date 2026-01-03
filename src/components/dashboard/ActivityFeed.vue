<template>
  <div class="space-y-4">
    <!-- Empty State -->
    <div
      v-if="activities.length === 0"
      class="text-center py-8 bg-white rounded-lg border border-gray-100 p-6"
    >
      <p class="text-gray-500">No recent activity from people you follow.</p>
      <p class="text-sm text-gray-400 mt-1">Try following more users to see their updates here!</p>
    </div>

    <!-- Activity List -->
    <div v-else class="space-y-4">
      <div
        v-for="activity in activities"
        :key="activity.id"
        class="bg-white p-4 rounded-lg border border-gray-100 hover:shadow-sm transition-shadow"
      >
        <div class="flex items-start gap-3">
          <!-- User Avatar -->
          <div class="flex-shrink-0 cursor-pointer" @click="navigateToProfile(activity.userId)">
            <img
              v-if="getUser(activity.userId)?.photo"
              :src="getUser(activity.userId).photo"
              alt="User Avatar"
              class="w-10 h-10 rounded-full object-cover"
            />
            <div
              v-else
              class="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-500 font-bold"
            >
              {{ getUser(activity.userId)?.name?.charAt(0) || '?' }}
            </div>
          </div>

          <!-- Content -->
          <div class="flex-1 min-w-0">
            <div class="flex items-center justify-between">
              <p class="text-sm text-gray-900">
                <span
                  class="font-semibold cursor-pointer hover:underline"
                  @click="navigateToProfile(activity.userId)"
                >
                  {{ getUser(activity.userId)?.name || 'Unknown User' }}
                </span>
                <span class="text-gray-500"> {{ getActivityActionText(activity.type) }} </span>
              </p>
              <span class="text-xs text-gray-400 whitespace-nowrap ml-2">
                {{ formatTime(activity.timestamp) }}
              </span>
            </div>

            <!-- Content Card/Link -->
            <div
              class="mt-2 p-3 bg-gray-50 rounded border border-gray-200 cursor-pointer hover:bg-gray-100 transition-colors"
              @click="navigateToContent(activity)"
            >
              <div class="flex items-center gap-2 mb-1">
                <span
                  class="text-xs font-medium px-2 py-0.5 rounded"
                  :class="getTypeBadgeClass(activity.type)"
                >
                  {{ activity.type.toUpperCase() }}
                </span>
              </div>
              <h4 class="font-medium text-gray-900 line-clamp-1">{{ activity.title }}</h4>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'

const props = defineProps({
  activities: {
    type: Array,
    required: true,
  },
})

const router = useRouter()
const userStore = useUserStore()

const getUser = (userId) => {
  return userStore.getUserById(userId)
}

const getActivityActionText = (type) => {
  switch (type) {
    case 'thread':
      return 'started a new discussion'
    case 'job':
      return 'posted a new job'
    case 'event':
      return 'created an event'
    default:
      return 'posted an update'
  }
}

const getTypeBadgeClass = (type) => {
  switch (type) {
    case 'thread':
      return 'bg-blue-100 text-blue-800'
    case 'job':
      return 'bg-purple-100 text-purple-800'
    case 'event':
      return 'bg-green-100 text-green-800'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}

const formatTime = (timestamp) => {
  const date = new Date(timestamp)
  const now = new Date()
  const diffInSeconds = Math.floor((now - date) / 1000)

  if (diffInSeconds < 60) return 'Just now'
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`
  return date.toLocaleDateString()
}

const navigateToProfile = (userId) => {
  router.push(`/profile/${userId}`)
}

const navigateToContent = (activity) => {
  // Assuming routes exist for details
  // Need to ensure these match router config
  switch (activity.type) {
    case 'thread':
      router.push(`/forum/${activity.contentId}`)
      break
    case 'job':
      router.push(`/jobs/${activity.contentId}`) // Assuming we have job details route
      break
    case 'event':
      router.push(`/events/${activity.contentId}`) // Assuming we have event details route
      break
  }
}
</script>
