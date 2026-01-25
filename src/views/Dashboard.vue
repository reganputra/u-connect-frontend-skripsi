<template>
  <div class="space-y-6">
    <!-- Welcome Section -->
    <div class="bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl p-8 text-white">
      <h1 class="text-3xl font-bold mb-2">Welcome back, {{ authStore.user?.name }}!</h1>
      <p class="text-blue-100">Here's what's happening in your community today</p>
    </div>

    <!-- Quick Stats -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
      <BaseCard hover>
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-600 mb-1">Forum Threads</p>
            <p class="text-2xl font-bold text-gray-900">{{ forumStore.threads.length }}</p>
          </div>
          <div class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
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
        </div>
      </BaseCard>

      <BaseCard hover>
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-600 mb-1">Job Postings</p>
            <p class="text-2xl font-bold text-gray-900">
              {{ jobsStore.jobs.filter((j) => j.status === 'active').length }}
            </p>
          </div>
          <div class="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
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
        </div>
      </BaseCard>

      <BaseCard hover>
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-600 mb-1">Upcoming Events</p>
            <p class="text-2xl font-bold text-gray-900">{{ eventsStore.upcomingEvents.length }}</p>
          </div>
          <div class="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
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
        </div>
      </BaseCard>

      <BaseCard hover>
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-600 mb-1">Notifications</p>
            <p class="text-2xl font-bold text-gray-900">{{ notificationsStore.unreadCount }}</p>
          </div>
          <div class="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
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
        </div>
      </BaseCard>
    </div>

    <!-- Quick Actions -->
    <BaseCard>
      <template #header>
        <h2 class="text-xl font-semibold">Quick Actions</h2>
      </template>
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <router-link
          to="/profile/edit"
          class="flex flex-col items-center p-4 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <div class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-2">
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
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
              />
            </svg>
          </div>
          <span class="text-sm font-medium text-gray-900">Edit Profile</span>
        </router-link>

        <router-link
          to="/forum/create"
          class="flex flex-col items-center p-4 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <div class="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-2">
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
                d="M12 4v16m8-8H4"
              />
            </svg>
          </div>
          <span class="text-sm font-medium text-gray-900">Create Thread</span>
        </router-link>

        <router-link
          to="/jobs"
          class="flex flex-col items-center p-4 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <div class="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-2">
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
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
          <span class="text-sm font-medium text-gray-900">Browse Jobs</span>
        </router-link>

        <router-link
          to="/events"
          class="flex flex-col items-center p-4 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <div class="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-2">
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
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>
          <span class="text-sm font-medium text-gray-900">RSVP Events</span>
        </router-link>

        <a
          href="https://tracerstudy.upnjatim.ac.id/"
          target="_blank"
          rel="noopener noreferrer"
          class="flex flex-col items-center p-4 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <div class="w-12 h-12 bg-teal-100 rounded-lg flex items-center justify-center mb-2">
            <svg
              class="w-6 h-6 text-teal-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          </div>
          <span class="text-sm font-medium text-gray-900 flex items-center gap-1">
            Tracer Study
            <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"
              />
            </svg>
          </span>
        </a>
      </div>
    </BaseCard>

    <!-- My Activity Section -->
    <BaseCard>
      <div class="border-b border-gray-200 mb-4">
        <nav class="-mb-px flex space-x-8">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            @click="activeTab = tab.id"
            :class="[
              activeTab === tab.id
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300',
              'whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm flex items-center gap-2',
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
          v-for="job in myJobApplications"
          :key="job.id"
          class="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 cursor-pointer border border-gray-100"
          @click="$router.push(`/jobs/${job.id}`)"
        >
          <div>
            <h3 class="font-medium text-gray-900">{{ job.title }}</h3>
            <p class="text-sm text-gray-600">{{ job.company }}</p>
          </div>
          <div class="text-right">
            <span
              :class="[
                'badge',
                job.applicationStatus === 'hired' ? 'badge-success' : 'badge-primary',
              ]"
            >
              {{ job.applicationStatus || 'Pending' }}
            </span>
            <p class="text-xs text-gray-500 mt-1">
              Applied {{ new Date(job.appliedAt).toLocaleDateString() }}
            </p>
          </div>
        </div>
        <div v-if="myJobApplications.length === 0" class="text-center py-8 text-gray-500">
          No active job applications.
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
              <span class="text-xs text-gray-400">•</span>
              <span class="text-xs text-gray-500">{{ job.applicants.length }} applicants</span>
            </div>
          </div>
          <router-link :to="`/jobs/${job.id}/applicants`" @click.stop>
            <BaseButton size="sm" variant="secondary">Manage</BaseButton>
          </router-link>
        </div>
        <div v-if="myJobPostings.length === 0" class="text-center py-8 text-gray-500">
          You haven't posted any jobs yet.
        </div>
      </div>

      <!-- My Threads -->
      <div v-if="activeTab === 'threads'" class="space-y-4">
        <div
          v-for="thread in myThreads"
          :key="thread.id"
          class="p-3 rounded-lg hover:bg-gray-50 cursor-pointer border border-gray-100"
          @click="$router.push(`/forum/${thread.id}`)"
        >
          <h3 class="font-medium text-gray-900 mb-1">{{ thread.title }}</h3>
          <div class="flex items-center gap-4 text-xs text-gray-500">
            <span>{{ thread.category }}</span>
            <span>{{ thread.votes }} votes</span>
            <span>{{ thread.replyCount }} replies</span>
          </div>
        </div>
        <div v-if="myThreads.length === 0" class="text-center py-8 text-gray-500">
          You haven't created any discussion threads.
        </div>
      </div>

      <!-- My Events -->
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
                {{ new Date(event.date).toLocaleDateString() }} • {{ event.location }}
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
              {{ eventsStore.getEventStatus(event) }}
            </span>
          </div>
        </div>
        <div v-if="myEvents.length === 0" class="text-center py-8 text-gray-500">
          You haven't created any events.
        </div>
      </div>
    </BaseCard>

    <!-- Activity Feed -->

    <!-- Recent Activities - 3 Columns -->
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Recent Forum Threads -->
      <BaseCard>
        <template #header>
          <div class="flex items-center justify-between">
            <h2 class="text-xl font-semibold">Recent Discussions</h2>
            <router-link to="/forum" class="text-sm text-blue-600 hover:text-blue-700"
              >View all</router-link
            >
          </div>
        </template>
        <div class="space-y-3">
          <div
            v-for="thread in forumStore.threads.slice(0, 5)"
            :key="thread.id"
            class="p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
            @click="$router.push(`/forum/${thread.id}`)"
          >
            <div class="flex items-start gap-3 mb-2">
              <div
                class="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-sm font-medium flex-shrink-0"
              >
                {{ thread.author.name.charAt(0) }}
              </div>
              <div class="flex-1 min-w-0">
                <h3 class="font-medium text-gray-900 text-sm line-clamp-1">{{ thread.title }}</h3>
                <p class="text-xs text-gray-500">{{ thread.author.name }}</p>
              </div>
            </div>
            <div class="flex items-center gap-2 ml-11">
              <span class="badge badge-primary text-xs">{{ thread.category }}</span>
              <span class="text-xs text-gray-500">{{ thread.replyCount }} replies</span>
            </div>
          </div>
        </div>
      </BaseCard>

      <!-- Latest Job Postings -->
      <BaseCard>
        <template #header>
          <div class="flex items-center justify-between">
            <h2 class="text-xl font-semibold">Latest Jobs</h2>
            <router-link to="/jobs" class="text-sm text-blue-600 hover:text-blue-700"
              >View all</router-link
            >
          </div>
        </template>
        <div class="space-y-3">
          <div
            v-for="job in jobsStore.jobs.filter((j) => j.status === 'active').slice(0, 5)"
            :key="job.id"
            class="p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
            @click="$router.push(`/jobs/${job.id}`)"
          >
            <h3 class="font-medium text-gray-900 text-sm line-clamp-1">{{ job.title }}</h3>
            <p class="text-xs text-gray-600 mb-2">{{ job.company }}</p>
            <div class="flex items-center gap-2">
              <span class="badge badge-success text-xs">{{ job.jobType }}</span>
              <span class="text-xs text-gray-500">{{ job.location }}</span>
            </div>
          </div>
        </div>
      </BaseCard>

      <!-- Upcoming Events -->
      <BaseCard>
        <template #header>
          <div class="flex items-center justify-between">
            <h2 class="text-xl font-semibold">Upcoming Events</h2>
            <router-link to="/events" class="text-sm text-blue-600 hover:text-blue-700"
              >View all</router-link
            >
          </div>
        </template>
        <div class="space-y-3">
          <div
            v-for="event in eventsStore.upcomingEvents.slice(0, 5)"
            :key="event.id"
            class="p-3 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
            @click="$router.push(`/events/${event.id}`)"
          >
            <h3 class="font-medium text-gray-900 text-sm line-clamp-1">{{ event.title }}</h3>
            <div class="flex items-center gap-2 text-xs text-gray-600 mt-1">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                />
              </svg>
              <span>{{ formatEventDate(event.date) }}</span>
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
              <span class="line-clamp-1">{{ event.location }}</span>
            </div>
            <div class="mt-2">
              <span
                :class="[
                  'badge text-xs',
                  eventsStore.getRemainingSeats(event.id) > 0 ? 'badge-success' : 'badge-error',
                ]"
              >
                {{ eventsStore.getRemainingSeats(event.id) }} seats left
              </span>
            </div>
          </div>
        </div>
      </BaseCard>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useForumStore } from '@/stores/forum'
import { useJobsStore } from '@/stores/jobs'
import { useEventsStore } from '@/stores/events'
import { useNotificationsStore } from '@/stores/notifications'
import { useUserStore } from '@/stores/user'
import BaseCard from '@/components/ui/BaseCard.vue'

const authStore = useAuthStore()
const forumStore = useForumStore()
const jobsStore = useJobsStore()
const eventsStore = useEventsStore()
const notificationsStore = useNotificationsStore()
const userStore = useUserStore()

const currentUser = computed(() => userStore.getUserById(authStore.user?.id))

const myJobApplications = computed(() => {
  if (!authStore.user) return []
  return jobsStore.jobs
    .filter((job) => job.applicants.some((a) => a.applicantId === authStore.user.id))
    .map((job) => {
      const application = job.applicants.find((a) => a.applicantId === authStore.user.id)
      return { ...job, applicationStatus: application.status, appliedAt: application.appliedAt }
    })
})

const myJobPostings = computed(() => {
  if (!authStore.user) return []
  return jobsStore.jobs.filter((job) => job.postedBy.id === authStore.user.id)
})

const myThreads = computed(() => {
  if (!authStore.user) return []
  return forumStore.threads.filter((thread) => thread.author.id === authStore.user.id)
})

const myEvents = computed(() => {
  if (!authStore.user) return []
  return eventsStore.events.filter((event) => event.createdBy.id === authStore.user.id)
})

const activeTab = ref('applications')
const tabs = computed(() => {
  const t = []
  if (!authStore.isCompanyEmployee) {
    t.push({ id: 'applications', label: 'My Applications', count: myJobApplications.value.length })
  }
  if (authStore.user?.role === 'alumni' || authStore.isCompanyEmployee) {
    t.push({ id: 'jobs', label: 'My Job Postings', count: myJobPostings.value.length })
  }
  t.push({ id: 'threads', label: 'My Threads', count: myThreads.value.length })
  t.push({ id: 'events', label: 'My Events', count: myEvents.value.length })
  return t
})

const formatEventDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
</script>
