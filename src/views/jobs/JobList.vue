<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <h1 class="text-3xl font-bold text-gray-900">Job Board</h1>
      <router-link v-if="authStore.user?.role !== 'student'" to="/jobs/post">
        <BaseButton variant="primary">
          <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 4v16m8-8H4"
            />
          </svg>
          Post a Job
        </BaseButton>
      </router-link>
    </div>

    <!-- Filters -->
    <BaseCard>
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <input v-model="searchQuery" type="text" placeholder="Search jobs or company..." class="input" />
        <select v-model="selectedType" class="input">
          <option value="">All Job Types</option>
          <option v-for="type in jobsStore.jobTypes" :key="type" :value="type">
            {{ formatType(type) }}
          </option>
        </select>
        <select v-model="selectedStatus" class="input">
          <option value="">All Statuses</option>
          <option value="open">Open</option>
          <option value="filled">Filled</option>
          <option value="closed">Closed</option>
        </select>
        <div class="flex items-center gap-2">
           <BaseButton variant="primary" @click="handleSearch" :loading="jobsStore.loading" class="flex-1">
             Search
           </BaseButton>
           <BaseButton variant="outline" @click="resetFilters">
             Reset
           </BaseButton>
        </div>
      </div>
    </BaseCard>

    <!-- Jobs List -->
    <div v-if="jobsStore.loading && jobsStore.jobs.length === 0" class="flex justify-center py-12">
      <LoadingSpinner />
    </div>
    
    <div v-else class="space-y-6">
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <BaseCard
          v-for="job in jobsStore.jobs"
          :key="job.ID"
          hover
          class="cursor-pointer overflow-hidden flex flex-col"
          @click="$router.push(`/jobs/${job.ID}`)"
        >
          <!-- Job Image -->
          <img
            v-if="job.ImageURL || job.imageUrl"
            :src="job.ImageURL || job.imageUrl"
            :alt="job.Title || job.title"
            class="w-full h-48 object-cover -mt-6 -mx-6 mb-4"
          />

          <div class="flex items-start justify-between mb-2">
            <h3 class="text-xl font-semibold text-gray-900 hover:text-blue-600 transition-colors">
              {{ job.Title || job.title }}
            </h3>
            <div class="flex gap-2 flex-shrink-0">
              <span class="badge badge-success">{{ formatType(job.JobType || job.jobType) }}</span>
              <span :class="['badge', getStatusBadgeClass(job.Status || job.status)]">
                {{ formatStatus(job.Status || job.status) }}
              </span>
            </div>
          </div>
          <p class="text-lg text-gray-700 mb-3">{{ job.CompanyName || job.company || job.company_name }}</p>
          <p class="text-gray-600 mb-4 line-clamp-2 flex-grow">{{ job.Description || job.description }}</p>
          <div class="flex flex-wrap items-center gap-2 mt-auto">
            <span v-if="job.Location || job.location" class="badge badge-primary">{{ job.Location || job.location }}</span>
            <span class="text-sm text-gray-500">Posted {{ formatDate(job.CreatedAt || job.postedAt) }}</span>
          </div>
        </BaseCard>
      </div>

      <EmptyState
        v-if="jobsStore.jobs.length === 0"
        title="No jobs found"
        message="Try adjusting your search or filters"
      />

      <!-- Pagination -->
      <div v-if="jobsStore.pagination.total > jobsStore.pagination.limit" class="mt-8 flex justify-center">
        <BasePagination
          v-model:current-page="jobsStore.pagination.page"
          :total-items="jobsStore.pagination.total"
          :items-per-page="jobsStore.pagination.limit"
          @update:current-page="handlePageChange"
        />
      </div>
    </div>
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
  return type.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
}

const formatStatus = (status) => {
  if (!status) return ''
  if (status === 'open') return 'Open'
  if (status === 'filled') return 'Filled'
  return 'Closed'
}

const getStatusBadgeClass = (status) => {
  if (status === 'open') return 'badge-success'
  if (status === 'filled') return 'badge-warning'
  return 'badge-secondary'
}

const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  const now = new Date()
  const diffInDays = Math.floor((now - date) / (1000 * 60 * 60 * 24))

  if (diffInDays === 0) return 'today'
  if (diffInDays === 1) return 'yesterday'
  if (diffInDays < 7) return `${diffInDays} days ago`
  if (diffInDays < 30) return `${Math.floor(diffInDays / 7)} weeks ago`
  return date.toLocaleDateString()
}
</script>
