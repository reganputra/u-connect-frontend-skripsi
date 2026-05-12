<template>
  <div v-if="job" class="max-w-4xl mx-auto space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Kelola Pelamar</h1>
        <p class="text-gray-600">Untuk {{ job.title }}</p>
        <p class="text-xs text-gray-400 mt-1">Lamaran yang ditarik tidak ditampilkan di sini.</p>
      </div>
      <router-link :to="`/jobs/${job.id}`">
        <BaseButton variant="secondary">Kembali ke Lowongan</BaseButton>
      </router-link>
    </div>

    <!-- Applicants List -->
    <div
      v-if="jobsStore.loading && jobsStore.applicants.length === 0"
      class="flex justify-center py-12"
    >
      <LoadingSpinner />
    </div>

    <div v-else class="space-y-4">
      <BaseCard v-for="applicant in jobsStore.applicants" :key="applicant.id">
        <div class="flex items-start justify-between">
          <div class="flex gap-4">
            <div
              class="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-xl overflow-hidden"
            >
              <img
                v-if="applicant.applicant?.picture"
                :src="applicant.applicant.picture"
                class="w-full h-full object-cover"
              />
              <span v-else>{{ (applicant.applicant?.name || 'A').charAt(0) }}</span>
            </div>
            <div>
              <h3 class="text-lg font-semibold text-gray-900">
                {{ applicant.applicant?.name || 'Pelamar Tidak Diketahui' }}
              </h3>
              <p class="text-sm text-gray-600">{{ applicant.applicant?.email }}</p>
              <div class="mt-2 flex items-center gap-2">
                <span :class="['badge', getStatusBadge(applicant.status)]">
                  {{ formatStatus(applicant.status) }}
                </span>
                <span class="text-xs text-gray-500">
                  Melamar {{ formatDate(applicant.createdAt) }}
                </span>
              </div>
            </div>
          </div>

          <div class="flex flex-col gap-2">
            <button
              v-if="applicant.resumeUrl"
              @click="downloadCV(applicant)"
              class="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center gap-1"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              Lihat CV
            </button>
            <router-link
              :to="`/profile/${applicant.userId}`"
              class="text-purple-600 hover:text-purple-800 text-sm font-medium flex items-center gap-1"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
              Lihat Profil
            </router-link>
          </div>
        </div>

        <div class="mt-4 pt-4 border-t border-gray-100">
          <div v-if="applicant.coverLetter" class="mb-4">
            <h4 class="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1">
              Surat Lamaran
            </h4>
            <p class="text-gray-700 text-sm whitespace-pre-wrap">{{ applicant.coverLetter }}</p>
          </div>

          <div class="flex items-center gap-2">
            <span class="text-sm font-medium text-gray-700">Set Status:</span>
            <select
              :value="applicant.status"
              @change="(e) => updateStatus(applicant.id, e.target.value)"
              class="input py-1 px-2 w-auto text-sm"
              :disabled="jobsStore.loading"
            >
              <option value="pending">Menunggu</option>
              <option value="reviewed">Ditinjau</option>
              <option value="accepted">Diterima</option>
              <option value="rejected">Ditolak</option>
            </select>
          </div>
        </div>
      </BaseCard>

      <EmptyState
        v-if="jobsStore.applicants.length === 0"
        title="Belum ada pelamar"
        message="Tunggu kandidat melamar."
      />
    </div>
  </div>
  <div v-else class="max-w-4xl mx-auto flex justify-center py-12">
    <LoadingSpinner />
  </div>
</template>

<script setup>
import { computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useJobsStore } from '@/stores/jobs'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'

const route = useRoute()
const jobsStore = useJobsStore()

const job = computed(() => jobsStore.currentJob)

onMounted(() => {
  if (!jobsStore.currentJob || jobsStore.currentJob.id !== parseInt(route.params.id)) {
    jobsStore.fetchJobById(route.params.id)
  }
  jobsStore.fetchJobApplicants(route.params.id)
})

const downloadCV = (applicant) => {
  if (!applicant.resumeUrl) return
  // If it's already a signed Cloudinary URL (contains cloudinary.com and signature/expires_at)
  // or a full URL that's NOT the restricted raw URL pattern
  const isSigned =
    applicant.resumeUrl.includes('signature=') || applicant.resumeUrl.includes('expires_at=')

  if (isSigned) {
    window.open(applicant.resumeUrl, '_blank')
  } else {
    // Fallback/Safety: In case the URL is still the old raw one or if we want to ensure it works
    // though the backend should now be sending signed URLs.
    // If it's a relative path (unlikely given the issue description), prepend base URL
    let url = applicant.resumeUrl
    if (!url.startsWith('http')) {
      url = `${import.meta.env.VITE_API_URL || 'http://localhost:8080'}${url}`
    }
    window.open(url, '_blank')
  }
}

const getStatusBadge = (status) => {
  switch (status) {
    case 'accepted':
      return 'badge-success'
    case 'rejected':
      return 'badge-error'
    case 'reviewed':
      return 'badge-primary'
    case 'withdrawn':
      return 'bg-gray-200 text-gray-600'
    case 'pending':
    default:
      return 'bg-gray-100 text-gray-800'
  }
}

const formatStatus = (status) => {
  if (!status) return ''
  if (status === 'withdrawn') return 'Ditarik'
  return status.charAt(0).toUpperCase() + status.slice(1)
}

const formatDate = (dateString) => {
  if (!dateString) return ''
  return new Date(dateString).toLocaleDateString('id-ID')
}

const updateStatus = async (applicationId, newStatus) => {
  try {
    await jobsStore.updateApplicationStatus(applicationId, newStatus)
    // Refresh applicants to get the latest signed URLs if needed
    // or just rely on the fact that the store update preserves the signed URL
    // unless the backend response for PUT status also returns a signed URL.
  } catch (error) {
    alert(error.message || 'Gagal memperbarui status')
  }
}
</script>
