<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <h1 class="text-3xl font-extrabold text-gray-900 tracking-tight">Temukan Acara</h1>
      <router-link v-if="canCreateEvent" to="/events/create">
        <BaseButton variant="primary" class="shadow-sm hover:shadow transition-all font-semibold">
          Buat Acara
        </BaseButton>
      </router-link>
    </div>

    <!-- Filters -->
    <div
      class="bg-white p-3 rounded-xl border border-gray-200 shadow-sm flex flex-col md:flex-row gap-3"
    >
      <div class="relative flex-1">
        <svg
          class="w-5 h-5 text-gray-400 absolute left-3 top-2.5"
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
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Cari acara berdasarkan judul, lokasi, atau penyelenggara..."
          class="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
        />
      </div>
      <div class="w-full md:w-48 relative">
        <select
          v-model="selectedStatus"
          class="w-full pl-4 pr-10 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all appearance-none cursor-pointer font-medium text-gray-700"
        >
          <option value="all">Semua Acara</option>
          <option value="upcoming">Akan Datang</option>
          <option value="ongoing">Sedang Berlangsung</option>
          <option value="completed">Selesai</option>
          <option value="cancelled">Dibatalkan</option>
        </select>
        <svg
          class="w-4 h-4 text-gray-500 absolute right-3 top-3 pointer-events-none"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </div>
    </div>

    <!-- Loading -->
    <div
      v-if="eventsStore.loading && eventsStore.events.length === 0"
      class="py-12 flex justify-center"
    >
      <LoadingSpinner />
    </div>

    <!-- Events Grid -->
    <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <div
        v-for="event in filteredEvents"
        :key="event.id"
        class="bg-white border border-gray-200 rounded-2xl overflow-hidden hover:shadow-lg hover:border-gray-300 hover:-translate-y-0.5 transition-all duration-300 cursor-pointer flex flex-col group relative"
        @click="$router.push(`/events/${event.id}`)"
      >
        <!-- Image & Floating Badge -->
        <div class="relative h-48 w-full overflow-hidden bg-gray-100 flex-shrink-0">
          <img
            v-if="event.photoUrl"
            :src="event.photoUrl"
            :alt="event.title"
            class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div
            v-else
            class="w-full h-full flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-50 text-blue-200 group-hover:scale-105 transition-transform duration-500"
          >
            <svg class="w-16 h-16 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="1.5"
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>

          <!-- Floating Date Badge -->
          <div
            class="absolute top-4 right-4 bg-white/95 backdrop-blur-sm rounded-lg shadow-md border border-gray-100 flex flex-col items-center justify-center w-12 h-14 overflow-hidden z-10"
          >
            <span
              class="text-[10px] font-bold text-red-600 uppercase tracking-wider bg-red-50/80 w-full text-center py-0.5"
              >{{ getMonth(event.startTime) }}</span
            >
            <span class="text-xl font-extrabold text-gray-900 leading-none mt-1">{{
              getDay(event.startTime)
            }}</span>
          </div>

          <!-- Status Overlay (if not upcoming) -->
          <div
            v-if="
              eventsStore.getEventStatus(event) !== 'upcoming' &&
              eventsStore.getEventStatus(event) !== 'ongoing'
            "
            class="absolute inset-0 bg-black/40 flex items-center justify-center backdrop-blur-[2px] z-20"
          >
            <span
              class="px-4 py-1.5 bg-white/95 text-gray-900 rounded-full font-bold text-sm shadow tracking-wide uppercase"
            >
              {{ formatEventStatus(eventsStore.getEventStatus(event)) }}
            </span>
          </div>
        </div>

        <!-- Content -->
        <div class="p-5 flex flex-col flex-grow">
          <!-- Title -->
          <h3
            class="text-lg font-bold text-gray-900 leading-snug mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors"
          >
            {{ event.title }}
          </h3>

          <!-- Description snippet -->
          <p class="text-sm text-gray-500 line-clamp-2 mb-4 flex-grow">
            {{ event.description || 'Tidak ada deskripsi yang disediakan.' }}
          </p>

          <!-- Meta Info -->
          <div class="space-y-2.5 mb-5">
            <div class="flex items-start gap-2.5 text-sm text-gray-700">
              <svg
                class="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              <span class="font-medium">{{ formatTime(event.startTime) }}</span>
            </div>
            <div class="flex items-start gap-2.5 text-sm text-gray-600">
              <svg
                class="w-4 h-4 text-gray-400 mt-0.5 flex-shrink-0"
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
              <span class="line-clamp-1">{{ event.location }}</span>
            </div>
          </div>

          <!-- Footer Row -->
          <div class="flex items-center justify-between pt-4 border-t border-gray-100 mt-auto">
            <div class="text-xs text-gray-500 flex items-center gap-2">
              <span
                class="w-6 h-6 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-600 font-bold text-[10px]"
                >{{ (event.organizer || 'O').charAt(0).toUpperCase() }}</span
              >
              <span class="truncate max-w-[100px] font-medium">{{
                event.organizer || 'Tidak Diketahui'
              }}</span>
            </div>

            <div
              v-if="
                eventsStore.getEventStatus(event) === 'upcoming' ||
                eventsStore.getEventStatus(event) === 'ongoing'
              "
            >
              <span
                v-if="!isFinite(eventsStore.getRemainingSeats(event.id))"
                class="text-xs font-bold text-green-700 bg-green-50 border border-green-100 px-2.5 py-1 rounded-md"
              >
                Tersedia
              </span>
              <span
                v-else-if="eventsStore.getRemainingSeats(event.id) > 0"
                class="text-xs font-bold text-orange-700 bg-orange-50 border border-orange-100 px-2.5 py-1 rounded-md flex items-center gap-1"
              >
                <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
                {{ eventsStore.getRemainingSeats(event.id) }} tersisa
              </span>
              <span
                v-else
                class="text-xs font-bold text-red-700 bg-red-50 border border-red-100 px-2.5 py-1 rounded-md"
              >
                Habis Terjual
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <EmptyState
      v-if="!eventsStore.loading && filteredEvents.length === 0"
      title="Tidak ada acara ditemukan"
      message="Kami tidak dapat menemukan acara yang sesuai dengan kriteria pencarian Anda."
      class="py-12"
    />

    <!-- Pagination -->
    <div class="flex justify-center pb-8 pt-4">
      <BasePagination
        v-if="eventsStore.pagination.total > eventsStore.pagination.limit"
        :current-page="eventsStore.pagination.page"
        :total-pages="Math.ceil(eventsStore.pagination.total / eventsStore.pagination.limit)"
        :loading="eventsStore.loading"
        @change="handlePageChange"
      />
    </div>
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
    await eventsStore.fetchEvents({ page, limit: eventsStore.pagination.limit || 12 })
  } catch (error) {
    console.error('Gagal mengambil acara:', error)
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

// --- Helpers ---

const formatEventStatus = (status) => {
  const map = {
    upcoming: 'Akan Datang',
    ongoing: 'Sedang Berlangsung',
    completed: 'Selesai',
    cancelled: 'Dibatalkan'
  }
  return map[status] || status
}

// --- Date Format Helpers ---

const getMonth = (dateString) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) return '-'
  return date.toLocaleDateString('id-ID', { month: 'short' })
}

const getDay = (dateString) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) return '-'
  return date.toLocaleDateString('id-ID', { day: 'numeric' })
}

const formatTime = (dateString) => {
  if (!dateString) return '-'
  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) return '-'
  return date.toLocaleDateString('id-ID', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
</script>
