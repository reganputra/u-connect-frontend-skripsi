<template>
  <div class="space-y-4">
    <!-- Upcoming Events Widget -->
    <BaseCard>
      <template #header>
        <div class="flex items-center justify-between">
          <h3 class="font-semibold text-gray-900">Acara Mendatang</h3>
          <router-link to="/events" class="text-xs text-blue-600 hover:text-blue-700">
            Lihat semua
          </router-link>
        </div>
      </template>
      <div v-if="upcomingEvents.length > 0" class="space-y-3">
        <div
          v-for="event in upcomingEvents.slice(0, 3)"
          :key="event.ID || event.id"
          class="cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-colors"
          @click="$router.push(`/events/${event.ID || event.id}`)"
        >
          <h4 class="text-sm font-medium text-gray-900">{{ event.Title || event.title }}</h4>
          <p class="text-xs text-gray-600 mt-1">
            {{ formatDate(event.startTime || event.start_time || event.date) }}
          </p>
          <p class="text-xs text-gray-500">{{ event.Location || event.location || 'TBD' }}</p>
        </div>
      </div>
      <p v-else class="text-sm text-gray-500 text-center py-4">Tidak ada acara mendatang</p>
    </BaseCard>

    <!-- Latest Jobs Widget -->
    <BaseCard>
      <template #header>
        <div class="flex items-center justify-between">
          <h3 class="font-semibold text-gray-900">Lowongan Terbaru</h3>
          <router-link to="/jobs" class="text-xs text-blue-600 hover:text-blue-700">
            Lihat semua
          </router-link>
        </div>
      </template>
      <div v-if="latestJobs.length > 0" class="space-y-3">
        <div
          v-for="job in latestJobs.slice(0, 3)"
          :key="job.ID || job.id"
          class="cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-colors"
          @click="$router.push(`/jobs/${job.ID || job.id}`)"
        >
          <h4 class="text-sm font-medium text-gray-900">{{ job.Title || job.title }}</h4>
          <p class="text-xs text-gray-600 mt-1">{{ job.CompanyName || job.company }}</p>
          <div class="flex items-center gap-2 mt-1">
            <span class="text-xs text-gray-500">{{ job.Location || job.location }}</span>
            <span class="text-xs text-gray-400">•</span>
            <span class="text-xs text-gray-500">{{ formatType(job.JobType || job.jobType) }}</span>
          </div>
        </div>
      </div>
      <p v-else class="text-sm text-gray-500 text-center py-4">Tidak ada lowongan</p>
    </BaseCard>

    <!-- Discussion Groups Widget -->
    <BaseCard>
      <template #header>
        <div class="flex items-center justify-between">
          <h3 class="font-semibold text-gray-900">Grup Disarankan</h3>
          <router-link to="/groups" class="text-xs text-blue-600 hover:text-blue-700">
            Lihat semua
          </router-link>
        </div>
      </template>
      <div v-if="suggestedGroups.length > 0" class="space-y-3">
        <div
          v-for="group in suggestedGroups.slice(0, 3)"
          :key="group.ID || group.id"
          class="cursor-pointer hover:bg-gray-50 p-2 rounded-lg transition-colors"
          @click="$router.push(`/groups/${group.ID || group.id}`)"
        >
          <h4 class="text-sm font-medium text-gray-900">
            {{ group.Title || group.title || group.name }}
          </h4>
          <p class="text-xs text-gray-600 mt-1 line-clamp-2">
            {{ group.Description || group.description }}
          </p>
          <div class="flex items-center gap-2 mt-1">
            <span class="text-xs text-gray-500"
              >{{ group.MemberCount ?? group.member_count ?? '—' }} anggota</span
            >
            <span class="text-xs text-gray-400">•</span>
            <span class="text-xs px-2 py-0.5 bg-blue-100 text-blue-700 rounded">
              {{ group.Category || group.category }}
            </span>
          </div>
        </div>
      </div>
      <p v-else class="text-sm text-gray-500 text-center py-4">Tidak ada grup tersedia</p>
    </BaseCard>

    <!-- Recent Notifications Widget -->
    <BaseCard>
      <template #header>
        <div class="flex items-center justify-between">
          <h3 class="font-semibold text-gray-900">Notifikasi</h3>
          <router-link to="/notifications" class="text-xs text-blue-600 hover:text-blue-700">
            Lihat semua
          </router-link>
        </div>
      </template>
      <div v-if="recentNotifications.length > 0" class="space-y-2">
        <div
          v-for="notification in recentNotifications.slice(0, 5)"
          :key="notification.ID"
          class="flex items-start gap-2 p-2 rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
          :class="{ 'bg-blue-50': !notification.IsRead }"
          @click="$router.push('/notifications')"
        >
          <div
            class="w-2 h-2 rounded-full mt-1.5 flex-shrink-0"
            :class="notification.IsRead ? 'bg-gray-300' : 'bg-blue-600'"
          ></div>
          <div class="flex-1 min-w-0">
            <p class="text-xs text-gray-900 line-clamp-2">{{ notification.Title }}</p>
            <p class="text-xs text-gray-500 mt-0.5">{{ formatTime(notification.CreatedAt) }}</p>
          </div>
        </div>
      </div>
      <p v-else class="text-sm text-gray-500 text-center py-4">Tidak ada notifikasi</p>
    </BaseCard>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useEventsStore } from '@/stores/events'
import { useJobsStore } from '@/stores/jobs'
import { useDiscussionGroupsStore } from '@/stores/discussionGroups'
import { useNotificationsStore } from '@/stores/notifications'
import BaseCard from '@/components/ui/BaseCard.vue'

const eventsStore = useEventsStore()
const jobsStore = useJobsStore()
const groupsStore = useDiscussionGroupsStore()
const notificationsStore = useNotificationsStore()

onMounted(() => {
  // Fetch data for the sidebar widgets
  if (groupsStore.groups.length === 0) {
    groupsStore.fetchGroups(1, 10)
  }
  if (jobsStore.jobs.length === 0) {
    jobsStore.fetchJobs({ status: 'open', limit: 10 })
  }
  if (notificationsStore.notifications.length === 0) {
    notificationsStore.fetchNotifications()
  }
  if (eventsStore.events.length === 0) {
    eventsStore.fetchEvents({ limit: 10 })
  }
})

const upcomingEvents = computed(() => eventsStore.upcomingEvents)

const latestJobs = computed(() => {
  return jobsStore.jobs
    .filter((j) => (j.Status || j.status) === 'open' || (j.Status || j.status) === 'active')
    .sort((a, b) => new Date(b.CreatedAt || b.postedAt) - new Date(a.CreatedAt || a.postedAt))
})

const suggestedGroups = computed(() => {
  // Show groups the current user has NOT joined (using the joinedGroupIds set from store)
  return groupsStore.groups.filter((g) => !groupsStore.joinedGroupIds.has(parseInt(g.ID || g.id)))
})

const formatType = (type) => {
  if (!type) return ''
  return type
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

const recentNotifications = computed(() => {
  const notifs = Array.isArray(notificationsStore.notifications)
    ? notificationsStore.notifications
    : []
  return [...notifs].sort((a, b) => new Date(b.CreatedAt) - new Date(a.CreatedAt))
})

const formatDate = (dateString) => {
  if (!dateString) return 'Tanggal belum ditentukan'

  const date = new Date(dateString)

  // Check if date is invalid
  if (Number.isNaN(date.getTime())) {
    return 'Tanggal tidak valid'
  }

  try {
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
  } catch (error) {
    return 'Kesalahan tanggal'
  }
}

const formatTime = (timestamp) => {
  const date = new Date(timestamp)
  const now = new Date()
  const diffMs = now - date
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return 'Baru saja'
  if (diffMins < 60) return `${diffMins} menit lalu`
  if (diffHours < 24) return `${diffHours} jam lalu`
  if (diffDays < 7) return `${diffDays} hari lalu`
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}
</script>
