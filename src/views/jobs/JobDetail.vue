<template>
  <div v-if="job" class="max-w-6xl mx-auto space-y-6">
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <!-- Main Content Area -->
      <div class="lg:col-span-2 space-y-6">
        <!-- Header Card -->
        <BaseCard class="relative overflow-hidden">
          <div class="absolute top-0 left-0 w-full h-2 bg-blue-600"></div>

          <div class="flex flex-col sm:flex-row items-start gap-5 pt-2">
            <!-- Company Logo -->
            <div
              v-if="job.imageUrl"
              class="w-20 h-20 rounded-xl overflow-hidden border border-gray-100 flex-shrink-0 shadow-sm"
            >
              <img :src="job.imageUrl" :alt="job.title" class="w-full h-full object-cover" />
            </div>
            <div
              v-else
              class="w-20 h-20 rounded-xl bg-gradient-to-br from-gray-800 to-black text-white flex items-center justify-center font-bold text-3xl flex-shrink-0 shadow-sm"
            >
              {{ (job.companyName || 'Company').charAt(0).toUpperCase() }}
            </div>

            <div class="flex-1">
              <h1 class="text-2xl md:text-3xl font-bold text-gray-900 mb-2 leading-tight">
                {{ job.title }}
              </h1>
              <p class="text-lg text-gray-600 font-medium mb-3">
                {{ job.companyName || 'Unknown Company' }}
              </p>

              <div class="flex flex-wrap items-center gap-3">
                <span
                  class="px-2.5 py-1 text-xs font-semibold rounded border border-blue-200 text-blue-600 bg-blue-50"
                >
                  {{ formatType(job.jobType) }}
                </span>
                <span class="text-sm text-gray-500 font-medium"
                  >Posted {{ formatDate(job.createdAt) }}</span
                >
              </div>
            </div>
          </div>
        </BaseCard>

        <!-- Job Description Card -->
        <BaseCard>
          <h2 class="text-xl font-bold text-gray-900 mb-4">Job Description</h2>
          <div class="prose max-w-none text-gray-700 whitespace-pre-wrap leading-relaxed">
            {{ job.description }}
          </div>
        </BaseCard>
      </div>

      <!-- Right Sidebar -->
      <div class="lg:col-span-1">
        <div class="sticky top-24 space-y-6">
          <BaseCard>
            <!-- Application Action -->
            <div class="mb-6">
              <div v-if="!isOwner">
                <div v-if="myApplication" class="space-y-3">
                  <div class="bg-gray-50 rounded-lg p-4 text-center border border-gray-100">
                    <p class="text-sm text-gray-500 mb-1">Your Application Status</p>
                    <span
                      :class="[
                        'px-3 py-1 rounded-full text-sm font-bold inline-block mt-1',
                        getApplicationBadgeClass(myApplication.Status),
                      ]"
                    >
                      {{
                        myApplication.Status.charAt(0).toUpperCase() + myApplication.Status.slice(1)
                      }}
                    </span>
                  </div>
                  <BaseButton
                    v-if="myApplication.Status === 'pending'"
                    variant="danger"
                    class="w-full"
                    :loading="withdrawing"
                    @click="handleWithdraw"
                  >
                    Withdraw Application
                  </BaseButton>
                </div>
                <div v-else-if="isJobOpen">
                  <router-link :to="`/jobs/${job.id}/apply`">
                    <BaseButton
                      variant="primary"
                      class="w-full py-3 text-lg font-bold shadow-md hover:shadow-lg transition-all"
                      >Apply Now</BaseButton
                    >
                  </router-link>
                </div>
                <div v-else-if="job.status === 'filled'">
                  <BaseButton variant="secondary" class="w-full" disabled
                    >Position Filled</BaseButton
                  >
                </div>
                <div v-else>
                  <BaseButton variant="secondary" class="w-full" disabled
                    >Position Closed</BaseButton
                  >
                </div>
              </div>
              <div v-else>
                <router-link :to="`/jobs/${job.id}/applicants`">
                  <BaseButton variant="primary" class="w-full">View Applicants</BaseButton>
                </router-link>
              </div>
            </div>

            <hr class="border-gray-200 mb-6" />

            <!-- Job Summary -->
            <h3 class="text-lg font-bold text-gray-900 mb-4">Job Summary</h3>
            <ul class="space-y-4">
              <li class="flex items-start gap-3">
                <svg
                  class="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"
                  />
                </svg>
                <div>
                  <p class="text-xs text-gray-500 font-medium uppercase tracking-wider">Views</p>
                  <p class="text-sm font-medium text-gray-900 mt-0.5">
                    {{ formatCount(job.viewCount || 0) }}
                  </p>
                </div>
              </li>

              <li class="flex items-start gap-3">
                <svg
                  class="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0"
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
                <div>
                  <p class="text-xs text-gray-500 font-medium uppercase tracking-wider">Location</p>
                  <p class="text-sm text-gray-900 font-medium mt-0.5">{{ job.location }}</p>
                </div>
              </li>

              <li v-if="job.salary" class="flex items-start gap-3">
                <svg
                  class="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <div>
                  <p class="text-xs text-gray-500 font-medium uppercase tracking-wider">
                    Salary Range
                  </p>
                  <p class="text-sm text-gray-900 font-medium mt-0.5">{{ job.salary }}</p>
                </div>
              </li>

              <li class="flex items-start gap-3">
                <svg
                  class="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0"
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
                <div>
                  <p class="text-xs text-gray-500 font-medium uppercase tracking-wider">Job Type</p>
                  <p class="text-sm text-gray-900 font-medium mt-0.5">
                    {{ formatType(job.jobType) }}
                  </p>
                </div>
              </li>

              <li class="flex items-start gap-3">
                <svg
                  class="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
                <div>
                  <p class="text-xs text-gray-500 font-medium uppercase tracking-wider">Openings</p>
                  <p class="text-sm text-gray-900 font-medium mt-0.5">
                    {{ job.openings ?? 1 }} available
                  </p>
                </div>
              </li>

              <li class="flex items-start gap-3">
                <svg
                  class="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
                <div>
                  <p class="text-xs text-gray-500 font-medium uppercase tracking-wider">Status</p>
                  <div class="mt-1">
                    <span
                      :class="[
                        'px-2.5 py-0.5 rounded text-xs font-bold inline-block',
                        getStatusPillClass(job.status),
                      ]"
                    >
                      {{ formatStatus(job.status) }}
                    </span>
                  </div>
                </div>
              </li>

              <li class="flex items-start gap-3">
                <svg
                  class="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0"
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
                <div>
                  <p class="text-xs text-gray-500 font-medium uppercase tracking-wider">
                    Posted By
                  </p>
                  <div class="text-sm text-gray-900 font-medium mt-0.5">
                    <UserLink :user-id="job.ownerId" :user-name="job.owner?.name" />
                  </div>
                </div>
              </li>
            </ul>

            <!-- Admin / Secondary Actions -->
            <div
              v-if="isOwner || Number(authStore.user?.id) !== Number(job.ownerId)"
              class="pt-6 mt-6 border-t border-gray-100"
            >
              <div v-if="isOwner" class="space-y-3">
                <BaseButton
                  variant="outline"
                  class="w-full flex justify-center"
                  :loading="jobsStore.loading"
                  :disabled="job.status === 'filled'"
                  :title="
                    job.status === 'filled' ? 'Position is filled — cannot manually reopen' : ''
                  "
                  @click="handleToggleStatus"
                >
                  {{
                    job.status === 'open' || job.status === 'active' ? 'Close Job' : 'Reopen Job'
                  }}
                </BaseButton>
                <div class="flex gap-2">
                  <BaseButton
                    variant="secondary"
                    class="flex-1 flex justify-center"
                    @click="openEditModal"
                    >Edit</BaseButton
                  >
                  <BaseButton
                    variant="danger"
                    class="flex-1 flex justify-center"
                    :loading="jobsStore.loading"
                    @click="handleDelete"
                    >Delete</BaseButton
                  >
                </div>
              </div>

              <div v-else>
                <button
                  @click="showReportModal = true"
                  class="text-sm text-gray-500 hover:text-red-600 flex items-center justify-center w-full transition-colors font-medium py-2"
                >
                  <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                    />
                  </svg>
                  Report this Job
                </button>
              </div>
            </div>
          </BaseCard>
        </div>
      </div>
    </div>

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
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M6 18L18 6M6 6l12 12"
                />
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
              <img
                v-if="imagePreview || editForm.image_url"
                :src="imagePreview || editForm.image_url"
                class="w-20 h-20 object-cover rounded"
              />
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
            <input
              v-model="editForm.salary_range"
              type="text"
              placeholder="e.g. 5.000.000 - 8.000.000"
              class="input"
            />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-2">Number of Openings</label>
            <input
              v-model.number="editForm.openings"
              type="number"
              min="1"
              class="input"
              placeholder="1"
            />
            <p class="mt-1 text-xs text-gray-500">
              Position closes automatically when all openings are filled.
            </p>
          </div>
          <div class="flex justify-end gap-3 pt-4">
            <BaseButton variant="secondary" @click="showEditModal = false">Cancel</BaseButton>
            <BaseButton variant="primary" @click="handleUpdate" :loading="jobsStore.loading"
              >Save Changes</BaseButton
            >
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

    <!-- Image Cropper -->
    <ImageCropper
      v-model="showCropper"
      :src="cropperSrc"
      :aspect-ratio="1"
      title="Crop Company Logo"
      :show-skip="true"
      @crop="handleCropComplete"
      @skip="handleSkipCrop"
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
import ImageCropper from '@/components/ui/ImageCropper.vue'
import { useReportsStore } from '@/stores/reports'

const route = useRoute()
const router = useRouter()
const jobsStore = useJobsStore()
const authStore = useAuthStore()
const reportsStore = useReportsStore()

const job = computed(() => jobsStore.currentJob)

const isOwner = computed(() => {
  if (!job.value || !authStore.user) return false
  return Number(authStore.user.id) === Number(job.value.ownerId)
})

const myApplication = computed(() => {
  if (!job.value || isOwner.value) return null
  const jobId = job.value.id
  return jobsStore.myApplications.find((a) => String(a.jobId) === String(jobId)) || null
})

const isJobOpen = computed(() => {
  const s = job.value?.status
  return s === 'open' || s === 'active'
})

const withdrawing = ref(false)
const showEditModal = ref(false)
const showReportModal = ref(false)
const reportingLoading = ref(false)
const imagePreview = ref(null)
const selectedFile = ref(null)

// Cropper state
const showCropper = ref(false)
const cropperSrc = ref('')
const pendingOriginalFile = ref(null)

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

onMounted(() => {
  jobsStore.fetchJobById(route.params.id)
  if (authStore.user && authStore.user.role !== 'partner') {
    jobsStore.fetchMyApplications()
  }
})

const handleWithdraw = async () => {
  if (!confirm('Withdraw your application? This cannot be undone.')) return
  const jobId = job.value.id
  withdrawing.value = true
  try {
    await jobsStore.withdrawApplication(jobId)
    await jobsStore.fetchMyApplications()
  } catch (err) {
    alert(err.message || 'Failed to withdraw application.')
  } finally {
    withdrawing.value = false
  }
}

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
    await jobsStore.updateJob(job.value.id, formData)
    showEditModal.value = false
    selectedFile.value = null
    imagePreview.value = null
  } catch (error) {
    alert(error.message || 'Failed to update job')
  }
}

const handleImageChange = (event) => {
  const file = event.target.files[0]
  if (!file) return
  event.target.value = ''
  pendingOriginalFile.value = file
  const reader = new FileReader()
  reader.onload = (e) => {
    cropperSrc.value = e.target.result
    showCropper.value = true
  }
  reader.readAsDataURL(file)
}

const handleCropComplete = (result) => {
  selectedFile.value = result.file
  imagePreview.value = result.dataUrl
  pendingOriginalFile.value = null
}

const handleSkipCrop = () => {
  selectedFile.value = pendingOriginalFile.value
  imagePreview.value = cropperSrc.value
  pendingOriginalFile.value = null
}

const handleToggleStatus = async () => {
  const currentStatus = job.value.status
  if (currentStatus === 'filled') return
  const newStatus = currentStatus === 'open' || currentStatus === 'active' ? 'closed' : 'open'

  const formData = new FormData()
  formData.append('status', newStatus)

  try {
    await jobsStore.updateJob(job.value.id, formData)
  } catch (error) {
    alert(error.message || 'Failed to update job status')
  }
}

const handleReport = async (reportData) => {
  reportingLoading.value = true
  try {
    await reportsStore.submitReport({
      target_type: 'job',
      target_id: job.value.id,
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

const formatType = (type) => {
  if (!type) return ''
  return type
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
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

const getStatusPillClass = (status) => {
  if (status === 'open' || status === 'active') return 'bg-green-50 text-green-600'
  if (status === 'filled') return 'bg-yellow-50 text-yellow-600'
  return 'bg-red-50 text-red-600'
}

const getApplicationBadgeClass = (status) => {
  if (status === 'accepted') return 'bg-green-100 text-green-800'
  if (status === 'rejected') return 'bg-red-100 text-red-800'
  if (status === 'pending') return 'bg-blue-100 text-blue-800'
  return 'bg-gray-100 text-gray-800'
}

const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

const formatCount = (num) => {
  if (!num) return '0'
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M'
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'k'
  }
  return num.toString()
}
</script>
