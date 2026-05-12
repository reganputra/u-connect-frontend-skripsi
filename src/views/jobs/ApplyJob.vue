<template>
  <div v-if="job" class="max-w-3xl mx-auto">
    <!-- Job is filled or closed: show message instead of form -->
    <BaseCard v-if="jobStatus === 'filled'">
      <div class="text-center py-10">
        <div
          class="w-16 h-16 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-4"
        >
          <svg class="w-8 h-8 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
        <h2 class="text-xl font-bold text-gray-900 mb-2">Posisi Terisi</h2>
        <p class="text-gray-600 mb-6">
          Semua posisi untuk lowongan ini telah terisi. Lamaran tidak lagi diterima.
        </p>
        <BaseButton variant="primary" @click="$router.push('/jobs')"
          >Lihat Lowongan Lain</BaseButton
        >
      </div>
    </BaseCard>

    <BaseCard v-else-if="jobStatus === 'closed'">
      <div class="text-center py-10">
        <div
          class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4"
        >
          <svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636"
            />
          </svg>
        </div>
        <h2 class="text-xl font-bold text-gray-900 mb-2">Posisi Ditutup</h2>
        <p class="text-gray-600 mb-6">Lowongan ini tidak lagi menerima lamaran.</p>
        <BaseButton variant="primary" @click="$router.push('/jobs')"
          >Lihat Lowongan Lain</BaseButton
        >
      </div>
    </BaseCard>

    <!-- Active apply form -->
    <BaseCard v-else>
      <template #header>
        <div>
          <h2 class="text-2xl font-bold mb-2">Lamar untuk {{ job.title }}</h2>
          <p class="text-gray-600">{{ job.companyName || 'Perusahaan Tidak Diketahui' }}</p>
        </div>
      </template>

      <form @submit.prevent="handleSubmit" class="space-y-6">
        <div class="bg-gray-50 border border-gray-200 rounded-lg p-4">
          <h3 class="font-semibold text-gray-900 mb-2">Informasi Pelamar</h3>
          <p class="text-sm text-gray-600">
            Nama: {{ authStore.user?.Name || authStore.user?.name }}
          </p>
          <p class="text-sm text-gray-600">
            Email: {{ authStore.user?.Email || authStore.user?.email }}
          </p>
        </div>

        <div class="mb-4">
          <label for="cv" class="block text-sm font-medium text-gray-700 mb-2">
            Unggah CV/Resume <span class="text-red-500">*</span>
          </label>
          <input
            id="cv"
            type="file"
            accept=".pdf"
            @change="handleFileChange"
            class="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          />
          <p class="mt-1 text-sm text-gray-500">Format PDF saja, maksimal 5MB</p>
          <p v-if="fileError" class="mt-1 text-sm text-red-600 flex items-center gap-1">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
            {{ fileError }}
          </p>
        </div>

        <div class="mb-4">
          <label for="coverLetter" class="block text-sm font-medium text-gray-700 mb-2">
            Surat Lamaran (opsional)
          </label>
          <textarea
            id="coverLetter"
            v-model="form.coverLetter"
            rows="8"
            class="input"
            placeholder="Jelaskan mengapa Anda cocok untuk posisi ini..."
          ></textarea>
        </div>

        <div class="flex justify-end gap-3 pt-4">
          <BaseButton type="button" variant="secondary" @click="$router.push(`/jobs/${job.id}`)">
            Batal
          </BaseButton>
          <BaseButton
            type="submit"
            variant="primary"
            :loading="jobsStore.loading"
            :disabled="!form.cvFile"
          >
            Kirim Lamaran
          </BaseButton>
        </div>
      </form>
    </BaseCard>

    <!-- Success Modal -->
    <BaseModal v-model="showSuccess" title="Lamaran Terkirim!" @close="$router.push('/jobs')">
      <div class="text-center py-4">
        <div
          class="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4"
        >
          <svg class="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M5 13l4 4L19 7"
            />
          </svg>
        </div>
        <p class="text-gray-700">
          Lamaran Anda telah berhasil dikirim. Pemberi kerja akan meninjau dan menghubungi Anda jika
          Anda cocok.
        </p>
      </div>
      <template #actions>
        <BaseButton variant="primary" @click="$router.push('/jobs')">
          Kembali ke Lowongan
        </BaseButton>
      </template>
    </BaseModal>
  </div>
  <div v-else class="max-w-3xl mx-auto flex justify-center py-12">
    <LoadingSpinner />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useJobsStore } from '@/stores/jobs'
import { useAuthStore } from '@/stores/auth'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'
import { showAlert } from '@/utils/alert.js'

const route = useRoute()
const router = useRouter()
const jobsStore = useJobsStore()
const authStore = useAuthStore()

const job = computed(() => jobsStore.currentJob)

const jobStatus = computed(() => {
  const s = job.value?.status
  if (s === 'filled') return 'filled'
  if (s === 'open' || s === 'active') return 'open'
  return 'closed'
})

const form = ref({
  cvFile: null,
  coverLetter: '',
})

const showSuccess = ref(false)
const fileError = ref('')

onMounted(() => {
  if (!jobsStore.currentJob || jobsStore.currentJob.id !== parseInt(route.params.id)) {
    jobsStore.fetchJobById(route.params.id)
  }
})

const handleFileChange = (event) => {
  fileError.value = ''
  const file = event.target.files[0]
  if (!file) return

  if (file.type !== 'application/pdf') {
    fileError.value = 'Hanya file PDF yang diterima. Silakan pilih PDF yang valid.'
    event.target.value = ''
    form.value.cvFile = null
    return
  }

  const maxSizeMB = 5
  if (file.size > maxSizeMB * 1024 * 1024) {
    fileError.value = `File terlalu besar. Ukuran maksimal adalah ${maxSizeMB}MB.`
    event.target.value = ''
    form.value.cvFile = null
    return
  }

  form.value.cvFile = file
}

const handleSubmit = async () => {
  const formData = new FormData()
  if (form.value.cvFile) {
    formData.append('resume', form.value.cvFile)
  }
  if (form.value.coverLetter) {
    formData.append('cover_letter', form.value.coverLetter)
  }

  try {
    await jobsStore.applyForJob(route.params.id, formData)
    showSuccess.value = true
  } catch (error) {
    showAlert(error.message || 'Gagal mengirim lamaran', 'Error')
  }
}
</script>
