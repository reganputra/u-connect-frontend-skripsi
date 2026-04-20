<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <h1 class="text-3xl font-bold text-gray-900">Events</h1>
      <router-link v-if="canCreateEvent" to="/events/create">
        <BaseButton variant="primary">Create Event</BaseButton>
      </router-link>
    </div>

    <!-- Filters -->
    <BaseCard>
      <div class="flex flex-wrap gap-4">
        <div class="flex-1 min-w-64">
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search title, organizer, location..."
            class="input"
          />
        </div>
        <select v-model="selectedStatus" class="input w-48">
          <option value="all">All Events</option>
          <option value="upcoming">Upcoming</option>
          <option value="ongoing">Ongoing</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>
    </BaseCard>

    <div v-if="eventsStore.loading && eventsStore.events.length === 0" class="py-12">
      <LoadingSpinner />
    </div>

    <!-- Events List -->
    <div v-else class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <BaseCard
        v-for="event in filteredEvents"
        :key="event.id"
        hover
        class="cursor-pointer overflow-hidden flex flex-col"
        @click="$router.push(`/events/${event.id}`)"
      >
        <!-- Event Image -->
        <img
          v-if="event.photoUrl"
          :src="event.photoUrl"
          :alt="event.title"
          class="w-full h-48 object-cover -mt-6 -mx-6 mb-4"
        />

        <div class="flex items-start justify-between mb-3">
          <h3 class="text-xl font-semibold text-gray-900 hover:text-blue-600 transition-colors">
            {{ event.title }}
          </h3>
          <span :class="['badge', statusBadgeClass(event)]">
            {{ eventsStore.getEventStatus(event).replace('_', ' ') }}
          </span>
        </div>
        <p class="text-gray-600 mb-4 line-clamp-2 grow">{{ event.description || '-' }}</p>

        <div class="space-y-2 mb-4">
          <div class="flex items-center gap-2 text-sm text-gray-700">
            <svg
              class="w-5 h-5 text-gray-400"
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
            {{ formatDate(event.startTime) }}
          </div>
          <div class="flex items-center gap-2 text-sm text-gray-700">
            <svg
              class="w-5 h-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
              />
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
            {{ event.location }}
          </div>
          <div class="flex items-center gap-2 text-sm text-gray-700">
            <svg
              class="w-5 h-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
              />
            </svg>
            {{ event.organizer || '-' }}
          </div>
        </div>

        <div class="flex items-center justify-between pt-4 border-t border-gray-200">
          <div class="flex items-center gap-2">
            <svg
              class="w-5 h-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
              />
            </svg>
            <span class="text-sm text-gray-600">
              {{ event.participantsCount || 0 }} / {{ event.capacity || 'Unlimited' }} attending
            </span>
          </div>
          <span
            :class="[
              'badge',
              !isFinite(eventsStore.getRemainingSeats(event.id)) ||
              eventsStore.getRemainingSeats(event.id) > 0
                ? 'badge-success'
                : 'badge-error',
            ]"
          >
            {{ formatSeats(eventsStore.getRemainingSeats(event.id)) }}
          </span>
        </div>
      </BaseCard>

      <EmptyState
        v-if="filteredEvents.length === 0"
        title="No events found"
        message="Try adjusting your search or filters"
        class="col-span-2"
      />
    </div>

    <BasePagination
      v-if="eventsStore.pagination.total > eventsStore.pagination.limit"
      :current-page="eventsStore.pagination.page"
      :total-pages="Math.ceil(eventsStore.pagination.total / eventsStore.pagination.limit)"
      :loading="eventsStore.loading"
      @change="handlePageChange"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useEventsStore } from '@/stores/events'
import { useAuthStore } from '@/stores/auth'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BasePagination from '@/components/ui/BasePagination.vue'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'
import EmptyState from '@/components/ui/EmptyState.vue'

const eventsStore = useEventsStore()
const authStore = useAuthStore()
const searchQuery = ref('')
const selectedStatus = ref('all')

const canCreateEvent = computed(() => ['alumni', 'student'].includes(authStore.user?.role))

onMounted(() => {
  fetchEvents(1)
})

watch(
  () => authStore.user?.id,
  () => {
    fetchEvents(1)
  },
)

const fetchEvents = async (page = 1) => {
  try {
    await eventsStore.fetchEvents({ page, limit: eventsStore.pagination.limit || 10 })
  } catch (error) {
    console.error('Failed to fetch events:', error)
  }
}

const handlePageChange = (page) => {
  fetchEvents(page)
}

const filteredEvents = computed(() => {
  let events = [...eventsStore.events]

  if (selectedStatus.value !== 'all') {
    events = events.filter((e) => eventsStore.getEventStatus(e) === selectedStatus.value)
  }

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    events = events.filter(
      (e) =>
        (e.title || '').toLowerCase().includes(query) ||
        (e.description || '').toLowerCase().includes(query) ||
        (e.location || '').toLowerCase().includes(query) ||
        (e.organizer || '').toLowerCase().includes(query),
    )
  }

  return events
})

const statusBadgeClass = (event) => {
  const status = eventsStore.getEventStatus(event)
  return (
    {
      upcoming: 'badge-primary',
      ongoing: 'badge-success',
      completed: 'badge-warning',
      cancelled: 'badge-error',
    }[status] || 'badge-primary'
  )
}

const formatDate = (dateString) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) return '-'

  return date.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const formatSeats = (seats) => {
  if (!isFinite(seats)) return 'Unlimited seats'
  return `${seats} seats left`
}
</script>
