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
      <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
        <input v-model="searchQuery" type="text" placeholder="Search jobs..." class="input" />
        <select v-model="selectedType" class="input">
          <option value="">All Job Types</option>
          <option v-for="type in jobsStore.jobTypes" :key="type" :value="type">
            {{ type }}
          </option>
        </select>
        <input v-model="locationFilter" type="text" placeholder="Location..." class="input" />
      </div>
    </BaseCard>

    <!-- Jobs List -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <BaseCard
        v-for="job in filteredJobs"
        :key="job.id"
        hover
        class="cursor-pointer overflow-hidden"
        @click="$router.push(`/jobs/${job.id}`)"
      >
        <!-- Job Image -->
        <img
          v-if="job.imageUrl"
          :src="job.imageUrl"
          :alt="job.title"
          class="w-full h-48 object-cover -mt-6 -mx-6 mb-4"
        />

        <div class="flex items-start justify-between mb-2">
          <h3 class="text-xl font-semibold text-gray-900 hover:text-blue-600 transition-colors">
            {{ job.title }}
          </h3>
          <span class="badge badge-success">{{ job.jobType }}</span>
        </div>
        <p class="text-lg text-gray-700 mb-3">{{ job.company }}</p>
        <p class="text-gray-600 mb-4 line-clamp-2">{{ job.description }}</p>
        <div class="flex flex-wrap items-center gap-2">
          <span class="badge badge-primary">{{ job.location }}</span>
          <span class="text-sm text-gray-500">Posted {{ formatDate(job.postedAt) }}</span>
        </div>
      </BaseCard>

      <EmptyState
        v-if="filteredJobs.length === 0"
        title="No jobs found"
        message="Try adjusting your search or filters"
        class="col-span-2"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useJobsStore } from '@/stores/jobs'
import { useAuthStore } from '@/stores/auth'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import EmptyState from '@/components/ui/EmptyState.vue'

const jobsStore = useJobsStore()
const authStore = useAuthStore()
const searchQuery = ref('')
const selectedType = ref('')
const locationFilter = ref('')

const filteredJobs = computed(() => {
  let jobs = jobsStore.jobs.filter((j) => j.status === 'active')

  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    jobs = jobs.filter(
      (j) =>
        j.title.toLowerCase().includes(query) ||
        j.company.toLowerCase().includes(query) ||
        j.description.toLowerCase().includes(query),
    )
  }

  if (selectedType.value) {
    jobs = jobs.filter((j) => j.jobType === selectedType.value)
  }

  if (locationFilter.value) {
    const location = locationFilter.value.toLowerCase()
    jobs = jobs.filter((j) => j.location.toLowerCase().includes(location))
  }

  return jobs
})

const formatDate = (dateString) => {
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
