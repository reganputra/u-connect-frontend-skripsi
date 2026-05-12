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
        <h2 class="text-2xl font-bold text-gray-900 mb-2">Akses Terbatas</h2>
        <p class="text-gray-600 mb-6">
          Hanya alumni dan mitra yang dapat memposting lowongan pekerjaan. Mahasiswa dapat melihat
          dan melamar pekerjaan.
        </p>
        <BaseButton variant="primary" @click="$router.push('/jobs')"> Lihat Lowongan </BaseButton>
      </div>
    </BaseCard>
  </div>

  <!-- Post Job Form (Alumni Only) -->
  <div v-else class="max-w-3xl mx-auto">
    <BaseCard>
      <template #header>
        <h2 class="text-2xl font-bold">Posting Lowongan</h2>
      </template>

      <form @submit.prevent="handleSubmit" class="space-y-6">
        <!-- Job Image -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">
            Gambar Lowongan (opsional)
          </label>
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

        <!-- Partner warning if no company profile -->
        <div
          v-if="authStore.user?.role === 'partner' && !partnerCompanyName"
          class="bg-amber-50 border border-amber-200 rounded-lg p-4 flex gap-3"
        >
          <svg
            class="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5"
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
          <div>
            <p class="text-sm font-medium text-amber-800">Profil perusahaan diperlukan</p>
            <p class="text-sm text-amber-700 mt-0.5">
              Anda perlu mengatur profil perusahaan sebelum memposting lowongan.
              <router-link to="/profile/company/edit" class="underline font-medium"
                >Atur sekarang →</router-link
              >
            </p>
          </div>
        </div>

        <BaseInput
          id="title"
          v-model="form.title"
          label="Judul Pekerjaan"
          placeholder="contoh: Senior Frontend Developer"
          required
        />

        <!-- Company Name: auto-filled & read-only for partners -->
        <div>
          <label for="company" class="block text-sm font-medium text-gray-700 mb-2">
            Nama Perusahaan <span class="text-red-500">*</span>
          </label>
          <input
            id="company"
            v-model="form.company_name"
            type="text"
            class="input"
            :readonly="authStore.user?.role === 'partner'"
            :class="{ 'bg-gray-50 cursor-not-allowed': authStore.user?.role === 'partner' }"
            placeholder="Nama perusahaan"
            required
          />
          <p v-if="authStore.user?.role === 'partner'" class="mt-1 text-xs text-gray-500">
            Otomatis diatur dari profil perusahaan Anda.
          </p>
        </div>

        <div class="mb-4">
          <label for="description" class="block text-sm font-medium text-gray-700 mb-2">
            Deskripsi Pekerjaan <span class="text-red-500">*</span>
          </label>
          <textarea
            id="description"
            v-model="form.description"
            rows="6"
            class="input"
            placeholder="Jelaskan peran, tanggung jawab, info gaji, dan apa yang membuat kesempatan ini hebat..."
            required
          ></textarea>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <BaseInput
            id="location"
            v-model="form.location"
            label="Lokasi"
            placeholder="contoh: Jakarta, Remote"
            required
          />

          <div class="mb-4">
            <label for="jobType" class="block text-sm font-medium text-gray-700 mb-2">
              Jenis Pekerjaan <span class="text-red-500">*</span>
            </label>
            <select id="jobType" v-model="form.job_type" class="input" required>
              <option value="">Pilih jenis pekerjaan</option>
              <option v-for="type in jobsStore.jobTypes" :key="type" :value="type">
                {{ formatType(type) }}
              </option>
            </select>
          </div>
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <BaseInput
            id="salary_range"
            v-model="form.salary_range"
            label="Rentang Gaji (opsional)"
            placeholder="contoh: 5.000.000 - 8.000.000"
          />
          <div>
            <label for="openings" class="block text-sm font-medium text-gray-700 mb-2">
              Jumlah Posisi
            </label>
            <input
              id="openings"
              v-model.number="form.openings"
              type="number"
              min="1"
              class="input"
              placeholder="1"
            />
            <p class="mt-1 text-xs text-gray-500">
              Default ke 1. Posisi otomatis ditutup saat terisi.
            </p>
          </div>
        </div>

        <div class="flex justify-end gap-3 pt-4">
          <BaseButton type="button" variant="secondary" @click="$router.push('/jobs')">
            Batal
          </BaseButton>
          <BaseButton type="submit" variant="primary" :loading="jobsStore.loading">
            Posting Lowongan
          </BaseButton>
        </div>
      </form>
    </BaseCard>

    <!-- Image Cropper -->
    <ImageCropper
      v-model="showCropper"
      :src="cropperSrc"
      :aspect-ratio="1"
      title="Potong Logo Perusahaan"
      :show-skip="true"
      @crop="handleCropComplete"
      @skip="handleSkipCrop"
    />
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useJobsStore } from '@/stores/jobs'
import { useAuthStore } from '@/stores/auth'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import ImageCropper from '@/components/ui/ImageCropper.vue'
import { showAlert } from '@/utils/alert.js'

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
  openings: 1,
})

// Reactive: reflects the freshest company_name from auth store after fetchCurrentUser()
const partnerCompanyName = computed(() =>
  authStore.user?.role === 'partner' ? authStore.user?.company_name || '' : '',
)

// Keep form field in sync whenever partnerCompanyName updates (e.g. after fetchCurrentUser)
watch(partnerCompanyName, (name) => {
  if (authStore.user?.role === 'partner') {
    form.value.company_name = name
  }
})

onMounted(async () => {
  // Refresh user — /api/me now returns company_name for partner accounts
  await authStore.fetchCurrentUser()
  if (authStore.user?.role === 'partner') {
    form.value.company_name = authStore.user?.company_name || ''
  }
})

const imagePreview = ref(null)
const selectedFile = ref(null)

// Cropper state
const showCropper = ref(false)
const cropperSrc = ref('')
const pendingOriginalFile = ref(null)

const hasCompanyProfile = computed(() => !!partnerCompanyName.value)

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
  if (form.value.openings && form.value.openings > 0) {
    formData.append('openings', form.value.openings)
  }

  if (selectedFile.value) {
    formData.append('image', selectedFile.value)
  }

  try {
    await jobsStore.postJob(formData)
    router.push('/jobs')
  } catch (error) {
    showAlert(error.message || 'Gagal memposting lowongan', 'Error')
  }
}

const formatType = (type) => {
  if (!type) return ''
  return type
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ')
}
</script>
