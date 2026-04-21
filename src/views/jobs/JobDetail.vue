<template>
  <div v-if="job" class="max-w-4xl mx-auto space-y-6">
    <BaseCard>
      <!-- Job Image -->
      <img
        v-if="job.ImageURL || job.imageUrl"
        :src="job.ImageURL || job.imageUrl"
        :alt="job.Title || job.title"
        class="w-full h-64 object-cover rounded-lg mb-6"
      />

      <div class="flex items-start justify-between mb-4">
        <div class="flex-1">
          <h1 class="text-3xl font-bold text-gray-900 mb-2">{{ job.Title || job.title }}</h1>
          <p class="text-xl text-gray-700 mb-4">{{ job.CompanyName || job.company || job.company_name }}</p>
          <div class="flex flex-wrap items-center gap-3">
            <span class="badge badge-success">{{ formatType(job.JobType || job.jobType) }}</span>
            <span class="badge badge-primary">{{ job.Location || job.location }}</span>
            <span :class="['badge', getStatusBadgeClass(job.Status || job.status)]">
              {{ formatStatus(job.Status || job.status) }}
            </span>
            <span v-if="(job.Openings ?? job.openings) !== null && (job.Openings ?? job.openings) !== undefined" class="text-sm text-gray-500">
              {{ job.Openings ?? job.openings }} opening{{ (job.Openings ?? job.openings) !== 1 ? 's' : '' }} remaining
            </span>
            <span class="text-sm text-gray-500">
              Posted by
              <UserLink :user-id="job.UserID || job.postedBy?.id" :user-name="job.User?.Name || job.postedBy?.name" color="gray" />
            </span>
            <span class="text-sm text-gray-500">{{ formatDate(job.CreatedAt || job.postedAt) }}</span>
          </div>
        </div>
        <!-- Apply / Application status for non-owners -->
        <div v-if="!isOwner">
          <!-- Already applied: show status + optional withdraw -->
          <div v-if="myApplication" class="text-right">
            <div v-if="myApplication.Status === 'pending'" class="flex flex-col items-end gap-2">
              <span class="badge badge-primary">Applied ✓</span>
              <BaseButton
                variant="danger"
                size="sm"
                :loading="withdrawing"
                @click="handleWithdraw"
              >
                Withdraw Application
              </BaseButton>
            </div>
            <div v-else class="flex flex-col items-end gap-2">
              <span :class="['badge', myApplication.Status === 'accepted' ? 'badge-success' : myApplication.Status === 'rejected' ? 'badge-error' : 'badge-secondary']">
                {{ myApplication.Status.charAt(0).toUpperCase() + myApplication.Status.slice(1) }}
              </span>
              <p class="text-xs text-gray-500">Your application status</p>
            </div>
          </div>
          <!-- Not applied yet -->
          <div v-else-if="isJobOpen">
            <router-link :to="`/jobs/${job.ID || job.id}/apply`">
              <BaseButton variant="primary" size="lg">Apply Now</BaseButton>
            </router-link>
          </div>
          <div v-else-if="(job.Status || job.status) === 'filled'">
            <BaseButton variant="secondary" size="lg" disabled>Position Filled</BaseButton>
          </div>
          <div v-else>
            <BaseButton variant="secondary" size="lg" disabled>Position Closed</BaseButton>
          </div>
        </div>
      </div>

      <div class="space-y-6 mt-6">
        <div>
          <h2 class="text-xl font-semibold text-gray-900 mb-3">Job Description</h2>
          <p class="text-gray-700 whitespace-pre-wrap">{{ job.Description || job.description }}</p>
        </div>

        <div v-if="job.SalaryRange || job.salary_range">
          <h2 class="text-xl font-semibold text-gray-900 mb-3">Salary Range</h2>
          <p class="text-gray-700">{{ job.SalaryRange || job.salary_range }}</p>
        </div>

        <!-- Manage Applicants (Poster Only) -->
        <div v-if="isOwner" class="pt-6 border-t border-gray-200">
          <div class="flex items-center justify-between">
            <p class="text-sm text-gray-600">Manage this job posting</p>
            <router-link :to="`/jobs/${job.ID || job.id}/applicants`">
              <BaseButton variant="secondary" size="sm">View Applicants</BaseButton>
            </router-link>
          </div>
        </div>

        <!-- Edit/Delete Actions (Poster Only) -->
        <div
          v-if="isOwner"
          class="flex gap-2 pt-6 border-t border-gray-200"
        >
          <BaseButton
            variant="secondary"
            size="sm"
            :loading="jobsStore.loading"
            :disabled="(job.Status || job.status) === 'filled'"
            :title="(job.Status || job.status) === 'filled' ? 'Position is filled — cannot manually reopen' : ''"
            @click="handleToggleStatus"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                v-if="(job.Status || job.status) === 'open' || (job.Status || job.status) === 'active'"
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
            {{ (job.Status || job.status) === 'open' || (job.Status || job.status) === 'active' ? 'Close Job' : 'Reopen Job' }}
          </BaseButton>
          <BaseButton variant="secondary" size="sm" @click="openEditModal">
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
          <BaseButton variant="danger" size="sm" :loading="jobsStore.loading" @click="handleDelete">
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
          v-else-if="Number(authStore.user?.id) !== Number(job.UserID || job.postedBy?.id)"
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
      class="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      @click.self="showEditModal = false"
    >
      <BaseCard class="max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        <template #header>
          <div class="flex items-center justify-between">
            <h3 class="text-xl font-semibold">Edit Job Posting</h3>
            <button @click="showEditModal = false" class="text-gray-500 hover:text-gray-700">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </template>
        <div class="space-y-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Job Title</label>
            <input v-model="editForm.title" type="text" class="input" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Company Name</label>
            <input v-model="editForm.company_name" type="text" class="input" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Image (optional)</label>
            <div class="flex items-center gap-4">
              <img v-if="imagePreview || editForm.image_url" :src="imagePreview || editForm.image_url" class="w-20 h-20 object-cover rounded" />
              <input
                type="file"
                accept="image/*"
                class="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                @change="handleImageChange"
              />
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea v-model="editForm.description" rows="6" class="input"></textarea>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Location</label>
              <input v-model="editForm.location" type="text" class="input" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-2">Job Type</label>
              <select v-model="editForm.job_type" class="input">
                <option v-for="type in jobsStore.jobTypes" :key="type" :value="type">
                  {{ formatType(type) }}
                </option>
              </select>
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Salary Range</label>
            <input v-model="editForm.salary_range" type="text" placeholder="e.g. 5.000.000 - 8.000.000" class="input" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Number of Openings</label>
            <input v-model.number="editForm.openings" type="number" min="1" class="input" placeholder="1" />
            <p class="mt-1 text-xs text-gray-500">Position closes automatically when all openings are filled.</p>
          </div>
          <div class="flex justify-end gap-3 pt-4">
            <BaseButton variant="secondary" @click="showEditModal = false">Cancel</BaseButton>
            <BaseButton variant="primary" @click="handleUpdate" :loading="jobsStore.loading">Save Changes</BaseButton>
          </div>
        </div>
      </BaseCard>
    </div>

    <!-- Report Modal -->
    <ReportModal
      :show="showReportModal"
      :loading="reportingLoading"
      @close="showReportModal = false"
      @submit="handleReport"
    />
  </div>

  <div v-else class="max-w-4xl mx-auto flex justify-center py-12">
    <LoadingSpinner />
  </div>
</template>

<script setup>
import { computed, ref, onMounted } from 'vue'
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

const job = computed(() => jobsStore.currentJob)
const isOwner = computed(() => {
  if (!job.value || !authStore.user) return false
  return Number(authStore.user.id) === Number(job.value.UserID || job.value.postedBy?.id)
})

// Check if the current user has already applied to this job
const myApplication = computed(() => {
  if (!job.value || isOwner.value) return null
  const jobId = job.value.ID || job.value.id
  return jobsStore.myApplications.find(
    (a) => String(a.JobID) === String(jobId)
  ) || null
})

const withdrawing = ref(false)

const handleWithdraw = async () => {
  if (!confirm('Withdraw your application? This cannot be undone.')) return
  const jobId = job.value.ID || job.value.id
  withdrawing.value = true
  try {
    await jobsStore.withdrawApplication(jobId)
    // Refresh so myApplication updates
    await jobsStore.fetchMyApplications()
  } catch (err) {
    alert(err.message || 'Failed to withdraw application.')
  } finally {
    withdrawing.value = false
  }
}

const showEditModal = ref(false)
const showReportModal = ref(false)
const reportingLoading = ref(false)
const imagePreview = ref(null)
const selectedFile = ref(null)

const editForm = ref({
  title: '',
  company_name: '',
  description: '',
  location: '',
  job_type: '',
  salary_range: '',
  image_url: '',
  openings: 1,
})

const isJobOpen = computed(() => {
  const s = job.value?.Status || job.value?.status
  return s === 'open' || s === 'active'
})

onMounted(() => {
  jobsStore.fetchJobById(route.params.id)
  // Fetch user's own applications to detect if already applied (enables withdraw UX)
  if (authStore.user && authStore.user.role !== 'partner') {
    jobsStore.fetchMyApplications()
  }
})


const handleUpdate = async () => {
  const formData = new FormData()
  formData.append('title', editForm.value.title)
  formData.append('company_name', editForm.value.company_name)
  formData.append('description', editForm.value.description)
  formData.append('location', editForm.value.location)
  formData.append('job_type', editForm.value.job_type)
  formData.append('salary_range', editForm.value.salary_range)
  if (editForm.value.openings && editForm.value.openings > 0) {
    formData.append('openings', editForm.value.openings)
  }
  
  if (selectedFile.value) {
    formData.append('image', selectedFile.value)
  }

  try {
    await jobsStore.updateJob(job.value.ID || job.value.id, formData)
    showEditModal.value = false
    selectedFile.value = null
    imagePreview.value = null
  } catch (error) {
    alert(error.message || 'Failed to update job')
  }
}

const handleImageChange = (event) => {
  const file = event.target.files[0]
  if (file) {
    selectedFile.value = file
    const reader = new FileReader()
    reader.onload = (e) => {
      imagePreview.value = e.target.result
    }
    reader.readAsDataURL(file)
  }
}

const handleToggleStatus = async () => {
  const currentStatus = job.value.Status || job.value.status
  // Cannot manually toggle a filled job
  if (currentStatus === 'filled') return
  const newStatus = (currentStatus === 'open' || currentStatus === 'active') ? 'closed' : 'open'

  const formData = new FormData()
  formData.append('status', newStatus)

  try {
    await jobsStore.updateJob(job.value.ID || job.value.id, formData)
  } catch (error) {
    alert(error.message || 'Failed to update job status')
  }
}

const handleReport = async (reportData) => {
  reportingLoading.value = true
  try {
    await reportsStore.submitReport({
      target_type: 'job',
      target_id: job.value.ID || job.value.id,
      ...reportData,
    })
    alert('Report submitted successfully.')
    showReportModal.value = false
  } catch (error) {
    alert(error.message || 'Failed to submit report.')
  } finally {
    reportingLoading.value = false
  }
}

const handleDelete = async () => {
  if (confirm('Are you sure you want to delete this job posting? This action cannot be undone.')) {
    try {
      await jobsStore.deleteJob(job.value.ID || job.value.id)
      router.push('/jobs')
    } catch (error) {
      alert(error.message || 'Failed to delete job')
    }
  }
}

const openEditModal = () => {
  if (job.value) {
    editForm.value = {
      title: job.value.Title || job.value.title,
      company_name: job.value.CompanyName || job.value.company || job.value.company_name,
      description: job.value.Description || job.value.description,
      location: job.value.Location || job.value.location,
      job_type: job.value.JobType || job.value.jobType,
      salary_range: job.value.SalaryRange || job.value.salary_range,
      image_url: job.value.ImageURL || job.value.imageUrl,
      openings: job.value.Openings ?? job.value.openings ?? 1,
    }
    showEditModal.value = true
  }
}

const formatStatus = (status) => {
  if (!status) return ''
  if (status === 'open' || status === 'active') return 'Open'
  if (status === 'filled') return 'Filled'
  return 'Closed'
}

const getStatusBadgeClass = (status) => {
  if (status === 'open' || status === 'active') return 'badge-success'
  if (status === 'filled') return 'badge-warning'
  return 'badge-secondary'
}

const formatType = (type) => {
  if (!type) return ''
  return type.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
}

const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
}
</script>
