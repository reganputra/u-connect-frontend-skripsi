<template>
  <div class="flex flex-col lg:flex-row gap-8">
    <!-- Sidebar Filters (Left) -->
    <aside class="w-full lg:w-64 flex-shrink-0 space-y-6">
      <div class="flex items-center justify-between mb-2">
        <h1 class="text-3xl font-bold text-gray-900">Lowongan</h1>
      </div>

      <div class="space-y-6">
        <!-- Search -->
        <div>
          <label class="block text-sm font-semibold text-gray-900 mb-3">Cari</label>
          <div class="relative">
            <input
              v-model="searchQuery"
              type="text"
              placeholder="Judul lowongan atau perusahaan..."
              class="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all bg-gray-50"
              @input="debouncedSearch"
            />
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
          </div>
        </div>

        <hr class="border-gray-200" />

        <!-- Job Type Checkboxes -->
        <div>
          <label class="block text-sm font-semibold text-gray-900 mb-3">Jenis Lowongan</label>
          <div class="space-y-2">
            <label class="flex items-center gap-3 cursor-pointer group">
              <input
                type="radio"
                v-model="selectedType"
                value=""
                class="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 focus:ring-blue-500"
                @change="handleSearch"
              />
              <span class="text-gray-700 group-hover:text-gray-900">Semua Jenis</span>
            </label>
            <label
              v-for="type in jobsStore.jobTypes"
              :key="type"
              class="flex items-center gap-3 cursor-pointer group"
            >
              <input
                type="radio"
                v-model="selectedType"
                :value="type"
                class="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 focus:ring-blue-500"
                @change="handleSearch"
              />
              <span class="text-gray-700 group-hover:text-gray-900">{{ formatType(type) }}</span>
            </label>
          </div>
        </div>

        <hr class="border-gray-200" />

        <!-- Status Checkboxes -->
        <div>
          <label class="block text-sm font-semibold text-gray-900 mb-3">Status</label>
          <div class="space-y-2">
            <label class="flex items-center gap-3 cursor-pointer group">
              <input
                type="radio"
                v-model="selectedStatus"
                value=""
                class="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 focus:ring-blue-500"
                @change="handleSearch"
              />
              <span class="text-gray-700 group-hover:text-gray-900">Semua Status</span>
            </label>
            <label class="flex items-center gap-3 cursor-pointer group">
              <input
                type="radio"
                v-model="selectedStatus"
                value="open"
                class="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 focus:ring-blue-500"
                @change="handleSearch"
              />
              <span class="text-gray-700 group-hover:text-gray-900">Buka</span>
            </label>
            <label class="flex items-center gap-3 cursor-pointer group">
              <input
                type="radio"
                v-model="selectedStatus"
                value="filled"
                class="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 focus:ring-blue-500"
                @change="handleSearch"
              />
              <span class="text-gray-700 group-hover:text-gray-900">Terisi</span>
            </label>
            <label class="flex items-center gap-3 cursor-pointer group">
              <input
                type="radio"
                v-model="selectedStatus"
                value="closed"
                class="w-4 h-4 text-blue-600 bg-gray-100 border-gray-300 focus:ring-blue-500"
                @change="handleSearch"
              />
              <span class="text-gray-700 group-hover:text-gray-900">Tutup</span>
            </label>
          </div>
        </div>
      </div>
    </aside>

    <!-- Main Content (Right) -->
    <main class="flex-1 space-y-6">
      <div class="flex items-center justify-between">
        <h2 class="text-xl font-bold text-gray-900">
          Lowongan <span class="text-blue-500">Terkini</span>
        </h2>
        <router-link v-if="authStore.user?.role !== 'student'" to="/jobs/post">
          <button
            class="text-blue-600 font-semibold text-sm hover:text-blue-700 transition-colors flex items-center gap-1"
          >
            Posting Lowongan
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>
        </router-link>
      </div>

      <!-- Jobs Grid -->
      <div
        v-if="jobsStore.loading && jobsStore.jobs.length === 0"
        class="flex justify-center py-12"
      >
        <LoadingSpinner />
      </div>

      <div v-else class="space-y-6">
        <div class="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          <div
            v-for="job in jobsStore.jobs"
            :key="job.id"
            class="bg-white border border-gray-200 rounded-lg p-5 flex flex-col hover:border-gray-300 hover:shadow-md transition-all cursor-pointer group"
            @click="$router.push(`/jobs/${job.id}`)"
          >
            <!-- Card Header: Logo & Type -->
            <div class="flex items-start justify-between mb-4">
              <div
                v-if="job.imageUrl"
                class="w-10 h-10 rounded-lg overflow-hidden border border-gray-100 flex-shrink-0"
              >
                <img :src="job.imageUrl" :alt="job.title" class="w-full h-full object-cover" />
              </div>
              <div
                v-else
                class="w-10 h-10 rounded-lg bg-gradient-to-br from-gray-800 to-black text-white flex items-center justify-center font-bold text-lg flex-shrink-0"
              >
                {{ (job.companyName || 'Company').charAt(0).toUpperCase() }}
              </div>

              <span
                class="px-2.5 py-1 text-xs font-semibold rounded border border-blue-200 text-blue-600 bg-white"
              >
                {{ formatType(job.jobType) }}
              </span>
            </div>

            <!-- Card Body: Title, Company, Desc -->
            <div class="mb-4 flex-grow">
              <h3
                class="text-lg font-bold text-gray-900 group-hover:text-blue-600 transition-colors mb-1 line-clamp-1"
              >
                {{ job.title }}
              </h3>
              <p class="text-sm text-gray-500 mb-3 line-clamp-1">
                {{ job.companyName || 'Perusahaan Tidak Diketahui' }}
                <span v-if="job.location" class="mx-1">•</span>
                {{ job.location }}
              </p>

              <p class="text-sm text-gray-500 line-clamp-2 leading-relaxed">
                {{ job.description }}
              </p>
            </div>

            <!-- Card Footer: "Categories" (Status/Date) -->
            <div class="flex flex-wrap items-center gap-2 mt-auto pt-2">
              <span
                :class="[
                  'px-3 py-1 rounded-full text-xs font-bold',
                  getStatusPillClass(job.status),
                ]"
              >
                {{ formatStatus(job.status) }}
              </span>
              <span class="text-xs text-gray-400 ml-auto font-medium">{{
                formatDate(job.createdAt)
              }}</span>
            </div>
          </div>
        </div>

        <EmptyState
          v-if="jobsStore.jobs.length === 0"
          title="Tidak ada lowongan ditemukan"
          message="Coba sesuaikan pencarian atau filter Anda"
        />

        <!-- Pagination -->
        <div
          v-if="jobsStore.pagination.total > jobsStore.pagination.limit"
          class="mt-8 flex justify-center pb-8"
        >
          <BasePagination
            v-model:current-page="jobsStore.pagination.page"
            :total-items="jobsStore.pagination.total"
            :items-per-page="jobsStore.pagination.limit"
            @update:current-page="handlePageChange"
          />
        </div>
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import { useJobsStore } from '@/stores/jobs'
import { useAuthStore } from '@/stores/auth'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import BasePagination from '@/components/ui/BasePagination.vue'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'

const jobsStore = useJobsStore()
const authStore = useAuthStore()
const searchQuery = ref('')
const selectedType = ref('')
const selectedStatus = ref('open')

onMounted(() => {
  fetchJobs()
})

const fetchJobs = (page = 1) => {
  jobsStore.fetchJobs({
    search: searchQuery.value,
    job_type: selectedType.value,
    status: selectedStatus.value,
    page: page,
    limit: 10,
  })
}

let searchTimeout = null
const debouncedSearch = () => {
  clearTimeout(searchTimeout)
  searchTimeout = setTimeout(() => {
    fetchJobs(1)
  }, 400)
}

const handleSearch = () => {
  fetchJobs(1)
}

const resetFilters = () => {
  searchQuery.value = ''
  selectedType.value = ''
  selectedStatus.value = 'open'
  fetchJobs(1)
}

const handlePageChange = (page) => {
  fetchJobs(page)
}

const formatType = (type) => {
  if (!type) return ''
  if (type.toLowerCase() === 'internship') return 'Magang'
  if (type.toLowerCase() === 'contract') return 'Kontrak'
  return type
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}

const formatStatus = (status) => {
  if (!status) return ''
  if (status === 'open') return 'Buka'
  if (status === 'filled') return 'Terisi'
  return 'Tutup'
}

const getStatusPillClass = (status) => {
  if (status === 'open') return 'bg-green-50 text-green-600'
  if (status === 'filled') return 'bg-yellow-50 text-yellow-600'
  return 'bg-red-50 text-red-600'
}

const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  const now = new Date()
  const diffInDays = Math.floor((now - date) / (1000 * 60 * 60 * 24))

  if (diffInDays === 0) return 'Hari ini'
  if (diffInDays === 1) return 'Kemarin'
  if (diffInDays < 7) return `${diffInDays} hari yang lalu`
  if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} minggu yang lalu`
  return date.toLocaleDateString()
}
</script>
