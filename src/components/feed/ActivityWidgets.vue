<template>
  <div class="space-y-3">
    <!-- Upcoming Events Widget -->
    <BaseCard padding="tight">
      <template #header>
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
            <PhCalendarBlank class="w-4 h-4 text-blue-600" weight="bold" />
            Acara Mendatang
          </h3>
          <router-link to="/events" class="text-xs font-medium text-blue-600 hover:text-blue-700">
            Semua
          </router-link>
        </div>
      </template>
      <div v-if="upcomingEvents.length > 0" class="divide-y divide-slate-100 -my-1">
        <div
          v-for="event in upcomingEvents.slice(0, 3)"
          :key="event.ID || event.id"
          class="cursor-pointer hover:bg-slate-50 py-2.5 px-1.5 -mx-1.5 rounded-lg transition-colors"
          @click="$router.push(`/events/${event.ID || event.id}`)"
        >
          <h4 class="text-xs font-semibold text-slate-900 line-clamp-1">
            {{ event.Title || event.title }}
          </h4>
          <p class="text-[11px] text-slate-500 mt-0.5">
            {{ formatDate(event.startTime || event.start_time || event.date) }} ·
            {{ event.Location || event.location || 'TBD' }}
          </p>
        </div>
      </div>
      <p v-else class="text-xs text-slate-500 text-center py-3">Tidak ada acara mendatang</p>
    </BaseCard>

    <!-- Latest Jobs Widget -->
    <BaseCard padding="tight">
      <template #header>
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
            <PhBriefcase class="w-4 h-4 text-blue-600" weight="bold" />
            Lowongan Terbaru
          </h3>
          <router-link to="/jobs" class="text-xs font-medium text-blue-600 hover:text-blue-700">
            Semua
          </router-link>
        </div>
      </template>
      <div v-if="latestJobs.length > 0" class="divide-y divide-slate-100 -my-1">
        <div
          v-for="job in latestJobs.slice(0, 3)"
          :key="job.ID || job.id"
          class="cursor-pointer hover:bg-slate-50 py-2.5 px-1.5 -mx-1.5 rounded-lg transition-colors"
          @click="$router.push(`/jobs/${job.ID || job.id}`)"
        >
          <h4 class="text-xs font-semibold text-slate-900 line-clamp-1">
            {{ job.Title || job.title }}
          </h4>
          <p class="text-[11px] text-slate-500 mt-0.5 truncate">
            {{ job.CompanyName || job.company }} · {{ formatType(job.JobType || job.jobType) }}
          </p>
        </div>
      </div>
      <p v-else class="text-xs text-slate-500 text-center py-3">Tidak ada lowongan</p>
    </BaseCard>

    <!-- Discussion Groups Widget -->
    <BaseCard padding="tight">
      <template #header>
        <div class="flex items-center justify-between">
          <h3 class="text-sm font-semibold text-slate-900 flex items-center gap-1.5">
            <PhUsersThree class="w-4 h-4 text-blue-600" weight="bold" />
            Grup Disarankan
          </h3>
          <router-link to="/groups" class="text-xs font-medium text-blue-600 hover:text-blue-700">
            Semua
          </router-link>
        </div>
      </template>
      <div v-if="suggestedGroups.length > 0" class="divide-y divide-slate-100 -my-1">
        <div
          v-for="group in suggestedGroups.slice(0, 3)"
          :key="group.ID || group.id"
          class="cursor-pointer hover:bg-slate-50 py-2.5 px-1.5 -mx-1.5 rounded-lg transition-colors"
          @click="$router.push(`/groups/${group.ID || group.id}`)"
        >
          <h4 class="text-xs font-semibold text-slate-900 line-clamp-1">
            {{ group.Title || group.title || group.name }}
          </h4>
          <p class="text-[11px] text-slate-500 mt-0.5 truncate">
            {{ group.MemberCount ?? group.member_count ?? '—' }} anggota
            <template v-if="group.Category || group.category">
              · {{ group.Category || group.category }}
            </template>
          </p>
        </div>
      </div>
      <p v-else class="text-xs text-slate-500 text-center py-3">Tidak ada grup tersedia</p>
    </BaseCard>
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { PhBriefcase, PhCalendarBlank, PhUsersThree } from '@phosphor-icons/vue'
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
