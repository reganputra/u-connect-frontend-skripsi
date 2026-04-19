<template>
  <!-- Access Denied for Students -->
  <div v-if="authStore.user?.role === 'student'" class="max-w-3xl mx-auto">
    <BaseCard>
      <div class="text-center py-12">
        <svg
          class="w-16 h-16 text-red-500 mx-auto mb-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
          />
        </svg>
        <h2 class="text-2xl font-bold text-gray-900 mb-2">Access Restricted</h2>
        <p class="text-gray-600 mb-6">
          Only alumni can post job listings. Students can browse and apply for jobs.
        </p>
        <BaseButton variant="primary" @click="$router.push('/jobs')"> Browse Jobs </BaseButton>
      </div>
    </BaseCard>
  </div>

  <!-- Post Job Form (Alumni Only) -->
  <div v-else class="max-w-3xl mx-auto">
    <BaseCard>
      <template #header>
        <h2 class="text-2xl font-bold">Post a Job</h2>
      </template>

      <form @submit.prevent="handleSubmit" class="space-y-6">
        <BaseInput
          id="title"
          v-model="form.title"
          label="Job Title"
          placeholder="e.g., Senior Frontend Developer"
          required
        />

        <BaseInput id="company" v-model="form.company_name" label="Company Name" required />

        <div class="mb-4">
          <label for="description" class="block text-sm font-medium text-gray-700 mb-2">
            Job Description <span class="text-red-500">*</span>
          </label>
          <textarea
            id="description"
            v-model="form.description"
            rows="6"
            class="input"
            placeholder="Describe the role, responsibilities, salary info, and what makes this opportunity great..."
            required
          ></textarea>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <BaseInput
            id="location"
            v-model="form.location"
            label="Location"
            placeholder="e.g., Jakarta, Remote"
            required
          />

          <div class="mb-4">
            <label for="jobType" class="block text-sm font-medium text-gray-700 mb-2">
              Job Type <span class="text-red-500">*</span>
            </label>
            <select id="jobType" v-model="form.job_type" class="input" required>
              <option value="">Select job type</option>
              <option v-for="type in jobsStore.jobTypes" :key="type" :value="type">
                {{ formatType(type) }}
              </option>
            </select>
          </div>
        </div>

        <BaseInput
          id="salary_range"
          v-model="form.salary_range"
          label="Salary Range (optional)"
          placeholder="e.g., 5.000.000 - 8.000.000"
        />

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2"> Job Image (optional) </label>
          <div class="flex items-center gap-4">
            <img v-if="imagePreview" :src="imagePreview" class="w-20 h-20 object-cover rounded" />
            <input
              type="file"
              accept="image/*"
              class="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
              @change="handleImageChange"
            />
          </div>
        </div>

        <div class="flex justify-end gap-3 pt-4">
          <BaseButton type="button" variant="secondary" @click="$router.push('/jobs')">
            Cancel
          </BaseButton>
          <BaseButton type="submit" variant="primary" :loading="jobsStore.loading">
            Post Job
          </BaseButton>
        </div>
      </form>
    </BaseCard>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useJobsStore } from '@/stores/jobs'
import { useAuthStore } from '@/stores/auth'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

const router = useRouter()
const jobsStore = useJobsStore()
const authStore = useAuthStore()

const form = ref({
  title: '',
  company_name: '',
  description: '',
  location: '',
  job_type: '',
  salary_range: '',
})

const imagePreview = ref(null)
const selectedFile = ref(null)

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

const handleSubmit = async () => {
  const formData = new FormData()
  formData.append('title', form.value.title)
  formData.append('company_name', form.value.company_name)
  formData.append('description', form.value.description)
  formData.append('location', form.value.location)
  formData.append('job_type', form.value.job_type)
  if (form.value.salary_range) {
    formData.append('salary_range', form.value.salary_range)
  }
  
  if (selectedFile.value) {
    formData.append('image', selectedFile.value)
  }

  try {
    await jobsStore.postJob(formData)
    router.push('/jobs')
  } catch (error) {
    alert(error.message || 'Failed to post job')
  }
}

const formatType = (type) => {
  if (!type) return ''
  return type.split('-').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ')
}
</script>
