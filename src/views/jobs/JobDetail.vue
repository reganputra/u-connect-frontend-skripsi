<template>
  <div v-if="job" class="max-w-4xl mx-auto space-y-6">
    <BaseCard>
      <!-- Job Image -->
      <img
        v-if="job.imageUrl"
        :src="job.imageUrl"
        :alt="job.title"
        class="w-full h-64 object-cover rounded-lg mb-6"
      />

      <div class="flex items-start justify-between mb-4">
        <div class="flex-1">
          <h1 class="text-3xl font-bold text-gray-900 mb-2">{{ job.title }}</h1>
          <p class="text-xl text-gray-700 mb-4">{{ job.company }}</p>
          <div class="flex flex-wrap items-center gap-3">
            <span class="badge badge-success">{{ job.jobType }}</span>
            <span class="badge badge-primary">{{ job.location }}</span>
            <span :class="['badge', job.status === 'active' ? 'badge-success' : 'badge-secondary']">
              {{ job.status === 'active' ? 'Open' : 'Closed' }}
            </span>
            <span class="text-sm text-gray-500">
              Posted by
              <UserLink :user-id="job.postedBy.id" :user-name="job.postedBy.name" color="gray" />
            </span>
            <span class="text-sm text-gray-500">{{ formatDate(job.postedAt) }}</span>
          </div>
        </div>
        <div v-if="job.status === 'active'">
          <router-link :to="`/jobs/${job.id}/apply`">
            <BaseButton variant="primary" size="lg">Apply Now</BaseButton>
          </router-link>
        </div>
        <div v-else>
          <BaseButton variant="secondary" size="lg" disabled> Position Closed </BaseButton>
        </div>
      </div>

      <div class="space-y-6 mt-6">
        <div>
          <h2 class="text-xl font-semibold text-gray-900 mb-3">Job Description</h2>
          <p class="text-gray-700 whitespace-pre-wrap">{{ job.description }}</p>
        </div>

        <div>
          <h2 class="text-xl font-semibold text-gray-900 mb-3">Requirements</h2>
          <p class="text-gray-700 whitespace-pre-wrap">{{ job.requirements }}</p>
        </div>

        <div v-if="job.applicants.length > 0" class="pt-6 border-t border-gray-200">
          <div class="flex items-center justify-between">
            <p class="text-sm text-gray-600">{{ job.applicants.length }} applicants</p>
            <router-link
              v-if="authStore.user?.id === job.postedBy.id"
              :to="`/jobs/${job.id}/applicants`"
            >
              <BaseButton variant="secondary" size="sm">Manage Applicants</BaseButton>
            </router-link>
          </div>
        </div>

        <!-- Edit/Delete Actions (Poster Only) -->
        <div
          v-if="authStore.user?.id === job.postedBy.id"
          class="flex gap-2 pt-6 border-t border-gray-200"
        >
          <BaseButton
            :variant="job.status === 'active' ? 'secondary' : 'primary'"
            size="sm"
            @click="handleToggleStatus"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                v-if="job.status === 'active'"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"
              />
              <path
                v-else
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            {{ job.status === 'active' ? 'Close Job' : 'Reopen Job' }}
          </BaseButton>
          <BaseButton variant="secondary" size="sm" @click="showEditModal = true">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
              />
            </svg>
            Edit
          </BaseButton>
          <BaseButton variant="danger" size="sm" @click="handleDelete">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
            Delete
          </BaseButton>
        </div>

        <!-- Report Button (For non-posters) -->
        <div
          v-else-if="authStore.user?.id !== job.postedBy.id"
          class="flex gap-2 pt-6 border-t border-gray-200"
        >
          <button
            @click="showReportModal = true"
            class="text-sm text-gray-500 hover:text-red-600 flex items-center transition-colors"
          >
            <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            Report Job
          </button>
        </div>
      </div>
    </BaseCard>

    <!-- Edit Modal -->
    <div
      v-if="showEditModal"
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
      @click.self="showEditModal = false"
    >
      <BaseCard class="max-w-3xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <template #header>
          <h3 class="text-xl font-semibold">Edit Job Posting</h3>
        </template>
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Job Title</label>
            <input v-model="editForm.title" type="text" class="input" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Company</label>
            <input v-model="editForm.company" type="text" class="input" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Image (optional)</label>
            <input
              type="file"
              accept="image/*"
              class="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              @change="handleImageUpload"
            />
            <p v-if="editForm.imageUrl" class="text-xs text-green-600 mt-1">Image selected</p>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea v-model="editForm.description" rows="6" class="input"></textarea>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Requirements</label>
            <textarea v-model="editForm.requirements" rows="6" class="input"></textarea>
          </div>
          <div class="grid grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Location</label>
              <input v-model="editForm.location" type="text" class="input" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Job Type</label>
              <select v-model="editForm.jobType" class="input">
                <option v-for="type in jobsStore.jobTypes" :key="type" :value="type">
                  {{ type }}
                </option>
              </select>
            </div>
          </div>
          <div class="flex justify-end gap-3">
            <BaseButton variant="secondary" @click="showEditModal = false">Cancel</BaseButton>
            <BaseButton variant="primary" @click="handleUpdate">Save Changes</BaseButton>
          </div>
        </div>
      </BaseCard>
    </div>

    <div class="flex justify-center">
      <router-link :to="`/jobs/${job.id}/apply`">
        <BaseButton variant="primary" size="lg">Apply for this Position</BaseButton>
      </router-link>
    </div>

    <!-- Report Modal -->
    <ReportModal
      :show="showReportModal"
      :loading="reportingLoading"
      @close="showReportModal = false"
      @submit="handleReport"
    />
  </div>

  <div v-else class="max-w-4xl mx-auto">
    <BaseCard>
      <LoadingSpinner />
    </BaseCard>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useJobsStore } from '@/stores/jobs'
import { useAuthStore } from '@/stores/auth'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'
import UserLink from '@/components/ui/UserLink.vue'
import ReportModal from '@/components/common/ReportModal.vue'
import { useReportsStore } from '@/stores/reports'

const route = useRoute()
const router = useRouter()
const jobsStore = useJobsStore()
const authStore = useAuthStore()
const reportsStore = useReportsStore()

const job = computed(() => jobsStore.getJobById(route.params.id))
const showEditModal = ref(false)
const showReportModal = ref(false)
const reportingLoading = ref(false)
const editForm = ref({
  title: '',
  company: '',
  description: '',
  requirements: '',
  location: '',
  jobType: '',
  imageUrl: '',
})

const handleUpdate = () => {
  const success = jobsStore.updateJob(parseInt(route.params.id), editForm.value)
  if (success) {
    showEditModal.value = false
  }
}

const handleImageUpload = (event) => {
  const file = event.target.files[0]
  if (file) {
    const reader = new FileReader()
    reader.onload = (e) => {
      editForm.value.imageUrl = e.target.result
    }
    reader.readAsDataURL(file)
  }
}

const handleToggleStatus = () => {
  const newStatus = jobsStore.toggleJobStatus(parseInt(route.params.id))
  if (newStatus) {
    const statusText = newStatus === 'active' ? 'opened' : 'closed'
    alert(`Job successfully ${statusText}!`)
  }
}

const handleReport = async (reportData) => {
  reportingLoading.value = true
  try {
    const success = await reportsStore.submitReport({
      type: 'job',
      contentId: job.value.id,
      contentTitle: job.value.title,
      reporterId: authStore.user.id,
      reporterName: authStore.user.name,
      ...reportData,
    })

    if (success) {
      alert('Report submitted successfully.')
      showReportModal.value = false
    }
  } catch (error) {
    alert('Failed to submit report.')
  } finally {
    reportingLoading.value = false
  }
}

const handleDelete = () => {
  if (confirm('Are you sure you want to delete this job posting? This action cannot be undone.')) {
    jobsStore.deleteJob(parseInt(route.params.id))
    router.push('/jobs')
  }
}

// Watch for modal open to populate form
const openEditModal = () => {
  if (job.value) {
    editForm.value = {
      title: job.value.title,
      company: job.value.company,
      description: job.value.description,
      requirements: job.value.requirements,
      location: job.value.location,
      jobType: job.value.jobType,
      imageUrl: job.value.imageUrl,
    }
    showEditModal.value = true
  }
}

const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
}
</script>
