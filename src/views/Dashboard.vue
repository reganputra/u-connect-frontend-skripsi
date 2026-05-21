<template>
  <div class="space-y-6">
    <!-- Welcome Section -->
    <div class="bg-gradient-to-r from-blue-600 to-blue-600 rounded-xl p-8 text-white">
      <h1 class="text-3xl font-bold mb-2">Aktivitas Saya</h1>
      <p class="text-blue-100">Lacak aplikasi, postingan, dan engagement Anda</p>
    </div>

    <!-- Quick Stats (Hidden for now until we migrate to activity summary API) -->
    <div v-if="false" class="grid grid-cols-2 md:grid-cols-4 gap-4">
      <BaseCard hover class="text-center">
        <div class="p-4">
          <div
            class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-3"
          >
            <svg
              class="w-6 h-6 text-blue-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z"
              />
            </svg>
          </div>
          <p class="text-2xl font-bold text-gray-900 mb-1">{{ forumStore.threads.length }}</p>
          <p class="text-sm text-gray-600">Thread Forum</p>
        </div>
      </BaseCard>

      <BaseCard hover class="text-center">
        <div class="p-4">
          <div
            class="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-3"
          >
            <svg
              class="w-6 h-6 text-green-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
          </div>
          <p class="text-2xl font-bold text-gray-900 mb-1">
            {{ jobsStore.jobs.filter((j) => j.status === 'active').length }}
          </p>
          <p class="text-sm text-gray-600">Postingan Pekerjaan</p>
        </div>
      </BaseCard>

      <BaseCard hover class="text-center">
        <div class="p-4">
          <div
            class="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-3"
          >
            <svg
              class="w-6 h-6 text-purple-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>
          <p class="text-2xl font-bold text-gray-900 mb-1">
            {{ eventsStore.upcomingEvents.length }}
          </p>
          <p class="text-sm text-gray-600">Acara Mendatang</p>
        </div>
      </BaseCard>

      <BaseCard hover class="text-center">
        <div class="p-4">
          <div
            class="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mx-auto mb-3"
          >
            <svg
              class="w-6 h-6 text-orange-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
              />
            </svg>
          </div>
          <p class="text-2xl font-bold text-gray-900 mb-1">{{ notificationsStore.unreadCount }}</p>
          <p class="text-sm text-gray-600">Notifikasi</p>
        </div>
      </BaseCard>
    </div>

    <!-- My Activity Section -->
    <BaseCard>
      <div class="border-b border-gray-200 mb-4">
        <nav class="-mb-px flex overflow-x-auto space-x-8 scrollbar-hide">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            @click="activeTab = tab.id"
            :class="[
              activeTab === tab.id
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300',
              'whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2 flex-shrink-0',
            ]"
          >
            {{ tab.label }}
            <span class="bg-gray-100 text-gray-600 py-0.5 px-2 rounded-full text-xs">{{
              tab.count
            }}</span>
          </button>
        </nav>
      </div>

      <!-- My Applications -->
      <div v-if="activeTab === 'applications'" class="space-y-4">
        <div
          v-for="app in myJobApplications"
          :key="app.id"
          class="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 cursor-pointer border border-gray-100"
          @click="$router.push(`/jobs/${app.jobId}`)"
        >
          <div>
            <h3 class="font-medium text-gray-900">
              {{ app.job?.title || 'Pekerjaan #' + app.jobId }}
            </h3>
            <p class="text-sm text-gray-600">
              {{ app.job?.companyName || 'Perusahaan Tidak Diketahui' }}
            </p>
          </div>
          <div class="flex items-center gap-3">
            <!-- Withdraw button: only for pending applications -->
            <BaseButton
              v-if="app.status === 'pending'"
              size="sm"
              variant="danger"
              :loading="withdrawingId === app.id"
              @click.stop="handleWithdraw(app)"
            >
              Tarik Kembali
            </BaseButton>
            <div class="text-right">
              <span
                :class="[
                  'badge',
                  app.status === 'accepted'
                    ? 'badge-success'
                    : app.status === 'rejected'
                      ? 'badge-error'
                      : app.status === 'withdrawn'
                        ? 'bg-gray-200 text-gray-600'
                        : 'badge-primary',
                ]"
              >
                {{
                  app.status === 'accepted'
                    ? 'Diterima'
                    : app.status === 'rejected'
                      ? 'Ditolak'
                      : app.status === 'withdrawn'
                        ? 'Ditarik'
                        : app.status === 'pending'
                          ? 'Tertunda'
                          : app.status || 'Tertunda'
                }}
              </span>
              <p class="text-xs text-gray-500 mt-1">
                Dilamar
                {{
                  app.createdAt ? new Date(app.createdAt).toLocaleDateString() : 'Tidak Diketahui'
                }}
              </p>
            </div>
          </div>
        </div>
        <div v-if="myJobApplications.length === 0" class="text-center py-8 text-gray-500">
          Tidak ada aplikasi pekerjaan aktif.
        </div>
      </div>

      <!-- My Job Postings -->
      <div v-if="activeTab === 'jobs'" class="space-y-4">
        <div
          v-for="job in myJobPostings"
          :key="job.id"
          class="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 cursor-pointer border border-gray-100"
          @click="$router.push(`/jobs/${job.id}`)"
        >
          <div>
            <h3 class="font-medium text-gray-900">{{ job.title }}</h3>
            <div class="flex items-center gap-2 mt-1">
              <span class="text-xs text-gray-500">{{ job.location }}</span>
            </div>
          </div>
          <router-link :to="`/jobs/${job.id}/applicants`" @click.stop>
            <BaseButton size="sm" variant="secondary">Kelola</BaseButton>
          </router-link>
        </div>
        <div v-if="myJobPostings.length === 0" class="text-center py-8 text-gray-500">
          Anda belum memposting pekerjaan apa pun.
        </div>
      </div>

      <!-- My Owned Events -->
      <div v-if="activeTab === 'events'" class="space-y-4">
        <div
          v-for="event in myEvents"
          :key="event.id"
          class="p-3 rounded-lg hover:bg-gray-50 cursor-pointer border border-gray-100"
          @click="$router.push(`/events/${event.id}`)"
        >
          <div class="flex justify-between items-start">
            <div>
              <h3 class="font-medium text-gray-900 mb-1">{{ event.title }}</h3>
              <p class="text-xs text-gray-600">
                {{ new Date(event.date || event.startTime).toLocaleDateString() }} •
                {{ event.location }}
              </p>
            </div>
            <span
              :class="[
                'badge',
                eventsStore.getEventStatus(event) === 'upcoming'
                  ? 'badge-primary'
                  : 'badge-secondary',
              ]"
            >
              {{ formatEventStatus(eventsStore.getEventStatus(event)) }}
            </span>
          </div>
        </div>
        <div v-if="myEvents.length === 0" class="text-center py-8 text-gray-500">
          Anda belum membuat acara apa pun.
        </div>
      </div>

      <!-- My Registered Events -->
      <div v-if="activeTab === 'registered_events'" class="space-y-4">
        <div
          v-for="event in myRegisteredEvents"
          :key="event.id"
          class="p-3 rounded-lg hover:bg-gray-50 cursor-pointer border border-gray-100"
          @click="$router.push(`/events/${event.id}`)"
        >
          <div class="flex justify-between items-start">
            <div>
              <h3 class="font-medium text-gray-900 mb-1">{{ event.title }}</h3>
              <p class="text-xs text-gray-600">
                {{ new Date(event.date || event.startTime).toLocaleDateString() }} •
                {{ event.location }}
              </p>
            </div>
            <span
              :class="[
                'badge',
                eventsStore.getEventStatus(event) === 'upcoming'
                  ? 'badge-primary'
                  : 'badge-secondary',
              ]"
            >
              {{ formatEventStatus(eventsStore.getEventStatus(event)) }}
            </span>
          </div>
        </div>
        <div v-if="myRegisteredEvents.length === 0" class="text-center py-8 text-gray-500">
          Anda belum mendaftar acara apa pun.
        </div>
      </div>

      <!-- My Joined Groups -->
      <div v-if="activeTab === 'joined_groups'" class="space-y-4">
        <div
          v-for="group in myJoinedGroups"
          :key="group.id"
          class="p-3 rounded-lg hover:bg-gray-50 cursor-pointer border border-gray-100"
          @click="$router.push(`/groups/${group.id}`)"
        >
          <div class="flex items-center justify-between">
            <div>
              <h3 class="font-medium text-gray-900 mb-1">
                {{ group.title || 'Grup Tanpa Judul' }}
              </h3>
              <p class="text-xs text-gray-500">
                {{ group.category || 'Umum' }} • {{ group.memberCount || 0 }} anggota
              </p>
            </div>
          </div>
        </div>
        <div v-if="myJoinedGroups.length === 0" class="text-center py-8 text-gray-500">
          Anda belum bergabung grup apa pun.
        </div>
      </div>

      <!-- My Owned Groups -->
      <div v-if="activeTab === 'owned_groups'" class="space-y-4">
        <div
          v-for="group in myOwnedGroups"
          :key="group.id"
          class="p-3 rounded-lg hover:bg-gray-50 cursor-pointer border border-gray-100"
          @click="$router.push(`/groups/${group.id}`)"
        >
          <div class="flex items-center justify-between">
            <div>
              <h3 class="font-medium text-gray-900 mb-1">
                {{ group.title || 'Grup Tanpa Judul' }}
              </h3>
              <p class="text-xs text-gray-500">
                {{ group.category || 'Umum' }} • {{ group.memberCount || 0 }} anggota
              </p>
            </div>
          </div>
        </div>
        <div v-if="myOwnedGroups.length === 0" class="text-center py-8 text-gray-500">
          Anda belum membuat grup apa pun.
        </div>
      </div>
    </BaseCard>

    <!-- Activity Feed -->

    <!-- Recent Activities - 3 Columns -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Recent Posts -->
      <BaseCard>
        <template #header>
          <div class="flex items-center justify-between">
            <h2 class="text-xl font-semibold">Postingan Terbaru</h2>
            <router-link to="/feed" class="text-sm text-blue-600 hover:text-blue-700"
              >Lihat semua</router-link
            >
          </div>
        </template>
        <div class="space-y-3">
          <div
            v-for="post in postsStore.posts.slice(0, 5)"
            :key="post.id"
            class="p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
            @click="$router.push(`/feed/${post.id}`)"
          >
            <div class="flex items-start gap-3 mb-2">
              <img
                v-if="post.author?.profileImage"
                :src="post.author.profileImage"
                class="w-8 h-8 rounded-full object-cover flex-shrink-0"
              />
              <div
                v-else
                class="w-8 h-8 bg-gradient-to-br from-blue-500 to-blue-500 rounded-full flex items-center justify-center text-white text-sm font-medium flex-shrink-0"
              >
                {{ post.author?.name?.charAt(0) || 'U' }}
              </div>
              <div class="flex-1 min-w-0">
                <p class="font-medium text-gray-900 text-sm line-clamp-2">{{ post.content }}</p>
                <p class="text-xs text-gray-500">
                  {{ post.author?.name || 'Pengguna Tidak Diketahui' }}
                </p>
              </div>
            </div>
            <div class="flex items-center gap-4 ml-11 mt-1 text-xs text-gray-500">
              <span class="flex items-center gap-1">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5"
                  ></path>
                </svg>
                {{ post.reactions?.length || 0 }}
              </span>
              <span class="flex items-center gap-1">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                  ></path>
                </svg>
                {{ post.comments?.length || 0 }}
              </span>
            </div>
          </div>
        </div>
      </BaseCard>

      <!-- Latest Job Postings -->
      <BaseCard>
        <template #header>
          <div class="flex items-center justify-between">
            <h2 class="text-xl font-semibold">Pekerjaan Terbaru</h2>
            <router-link to="/jobs" class="text-sm text-blue-600 hover:text-blue-700"
              >Lihat semua</router-link
            >
          </div>
        </template>
        <div class="space-y-3">
          <div
            v-for="job in latestJobs"
            :key="job.ID || job.id"
            class="p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
            @click="$router.push(`/jobs/${job.ID || job.id}`)"
          >
            <h3 class="font-medium text-gray-900 text-sm line-clamp-1">
              {{ job.Title || job.title }}
            </h3>
            <p class="text-xs text-gray-600 mb-2">
              {{ job.CompanyName || job.company || 'Company' }}
            </p>
            <div class="flex items-center gap-2">
              <span class="badge badge-success text-xs">{{
                job.JobType || job.jobType || 'Full-time'
              }}</span>
              <span class="text-xs text-gray-500">{{
                job.Location || job.location || 'Remote'
              }}</span>
            </div>
          </div>
          <div v-if="latestJobs.length === 0" class="text-center py-4 text-gray-500">
            Tidak ada postingan pekerjaan aktif ditemukan.
          </div>
        </div>
      </BaseCard>

      <!-- Upcoming Events -->
      <BaseCard>
        <template #header>
          <div class="flex items-center justify-between">
            <h2 class="text-xl font-semibold">Acara Mendatang</h2>
            <router-link to="/events" class="text-sm text-blue-600 hover:text-blue-700"
              >Lihat semua</router-link
            >
          </div>
        </template>
        <div class="space-y-3">
          <div
            v-for="event in eventsStore.upcomingEvents.slice(0, 5)"
            :key="event.ID || event.id"
            class="p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
            @click="$router.push(`/events/${event.ID || event.id}`)"
          >
            <h3 class="font-medium text-gray-900 text-sm line-clamp-1">
              {{ event.Title || event.title }}
            </h3>
            <div class="flex items-center gap-2 text-xs text-gray-600 mt-1">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              <span>{{ formatEventDate(event.startTime || event.start_time || event.date) }}</span>
            </div>
            <div class="flex items-center gap-2 text-xs text-gray-600 mt-1">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                />
              </svg>
              <span class="line-clamp-1">{{ event.Location || event.location || 'TBD' }}</span>
            </div>
            <div class="mt-2">
              <span
                :class="[
                  'badge text-xs',
                  eventsStore.getRemainingSeats(event.ID || event.id) > 0
                    ? 'badge-success'
                    : 'badge-error',
                ]"
              >
                {{ eventsStore.getRemainingSeats(event.ID || event.id) }} kursi tersisa
              </span>
            </div>
          </div>
          <div
            v-if="eventsStore.upcomingEvents.length === 0"
            class="text-center py-4 text-gray-500"
          >
            Tidak ada acara mendatang ditemukan.
          </div>
        </div>
      </BaseCard>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useForumStore } from '@/stores/forum'
import { useJobsStore } from '@/stores/jobs'
import { useEventsStore } from '@/stores/events'
import { useUserStore } from '@/stores/user'
import { useDiscussionGroupsStore } from '@/stores/discussionGroups'
import { usePostsStore } from '@/stores/posts'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import { showAlert } from '@/utils/alert.js'

const authStore = useAuthStore()
const forumStore = useForumStore()
const jobsStore = useJobsStore()
const eventsStore = useEventsStore()
const userStore = useUserStore()
const groupsStore = useDiscussionGroupsStore()
const postsStore = usePostsStore()

const currentUser = computed(() => userStore.getUserById(authStore.user?.ID || authStore.user?.id))

onMounted(() => {
  // Global fetches for recent activity feed
  jobsStore.fetchJobs({ limit: 5, status: 'open' })
  postsStore.fetchFeed(1, 5)
  eventsStore.fetchEvents({ limit: 5 })

  // Specific API fetches for My Activity tabs
  userStore.fetchActivitySummary()
  const role = authStore.user?.role

  if (['alumni', 'student'].includes(role)) {
    jobsStore.fetchMyApplications()
    eventsStore.fetchMyRegisteredEvents()
    groupsStore.fetchJoinedGroups()
  }
  if (['alumni', 'partner'].includes(role)) {
    jobsStore.fetchMyOwnedJobs()
    eventsStore.fetchMyOwnedEvents()
  }
  if (role === 'alumni') {
    groupsStore.fetchOwnedGroups()
  }
})

const myJobApplications = computed(() => jobsStore.myApplications)

const myJobPostings = computed(() => jobsStore.myOwnedJobs)

const myThreads = computed(() => {
  if (!authStore.user) return []
  return forumStore.threads.filter((thread) => thread.author.id === authStore.user.id)
})

const myEvents = computed(() => eventsStore.myOwnedEvents)
const myRegisteredEvents = computed(() => eventsStore.myRegisteredEvents)
const myJoinedGroups = computed(() => groupsStore.joinedGroups)
const myOwnedGroups = computed(() => groupsStore.ownedGroups)

const latestJobs = computed(() => {
  return jobsStore.jobs
    .filter(
      (j) =>
        j.status === 'active' ||
        j.Status === 'active' ||
        j.status === 'open' ||
        j.Status === 'open',
    )
    .slice(0, 5)
})

const activeTab = ref('')
const withdrawingId = ref(null)
const tabs = computed(() => {
  const t = []
  const role = authStore.user?.role
  if (role === 'student' || role === 'alumni') {
    t.push({
      id: 'applications',
      label: 'Lamaran Saya',
      count: myJobApplications.value?.length || 0,
    })
    t.push({
      id: 'registered_events',
      label: 'Acara Terdaftar',
      count: myRegisteredEvents.value?.length || 0,
    })
    t.push({
      id: 'joined_groups',
      label: 'Grup Bergabung',
      count: myJoinedGroups.value?.length || 0,
    })
  }
  if (role === 'alumni' || role === 'partner') {
    t.push({
      id: 'jobs',
      label: 'Postingan Pekerjaan Saya',
      count: myJobPostings.value?.length || 0,
    })
    t.push({ id: 'events', label: 'Acara Dimiliki', count: myEvents.value?.length || 0 })
  }
  if (role === 'alumni') {
    t.push({ id: 'owned_groups', label: 'Grup Dimiliki', count: myOwnedGroups.value?.length || 0 })
  }
  return t
})

import { watch } from 'vue'
watch(
  tabs,
  (newTabs) => {
    if (newTabs.length > 0 && !newTabs.find((t) => t.id === activeTab.value)) {
      activeTab.value = newTabs[0].id
    }
  },
  { immediate: true },
)

const handleWithdraw = async (app) => {
  if (
    !confirm(
      `Tarik kembali aplikasi Anda untuk "${app.job?.title || 'pekerjaan ini'}"? Tindakan ini tidak dapat dibatalkan.`,
    )
  )
    return
  withdrawingId.value = app.id
  try {
    await jobsStore.withdrawApplication(app.jobId)
    // Re-fetch to sync the updated status
    await jobsStore.fetchMyApplications()
  } catch (error) {
    showAlert(error.message || 'Gagal menarik kembali aplikasi.', 'Error')
  } finally {
    withdrawingId.value = null
  }
}

const formatEventDate = (dateString) => {
  if (!dateString) return 'Tanggal TBD'

  const date = new Date(dateString)

  // Check if date is invalid
  if (Number.isNaN(date.getTime())) {
    return 'Tanggal Tidak Valid'
  }

  try {
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  } catch (error) {
    return 'Error Tanggal'
  }
}
const formatEventStatus = (status) => {
  const map = {
    upcoming: 'Akan Datang',
    ongoing: 'Sedang Berlangsung',
    completed: 'Selesai',
    cancelled: 'Dibatalkan',
  }
  return map[status] || status
}
</script>
