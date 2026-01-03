<template>
  <div v-if="job" class="max-w-4xl mx-auto space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Manage Applicants</h1>
        <p class="text-gray-600">For {{ job.title }}</p>
      </div>
      <router-link :to="`/jobs/${job.id}`">
        <BaseButton variant="secondary">Back to Job</BaseButton>
      </router-link>
    </div>

    <!-- Applicants List -->
    <div class="space-y-4">
      <BaseCard v-for="applicant in job.applicants" :key="applicant.id">
        <div class="flex items-start justify-between">
          <div class="flex gap-4">
            <div
              class="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-xl"
            >
              {{ applicant.applicantName.charAt(0) }}
            </div>
            <div>
              <h3 class="text-lg font-semibold text-gray-900">{{ applicant.applicantName }}</h3>
              <p class="text-sm text-gray-600">{{ applicant.applicantEmail }}</p>
              <div class="mt-2 flex items-center gap-2">
                <span :class="['badge', getStatusBadge(applicant.status)]">
                  {{ applicant.status }}
                </span>
                <span class="text-xs text-gray-500">
                  Applied {{ new Date(applicant.appliedAt).toLocaleDateString() }}
                </span>
              </div>
            </div>
          </div>

          <div class="flex flex-col gap-2">
            <a
              :href="`#`"
              @click.prevent="openCV(applicant)"
              class="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center gap-1"
            >
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              View CV
            </a>
            <router-link
              :to="`/profile/${applicant.applicantId}`"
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
              View Profile
            </router-link>
          </div>
        </div>

        <div class="mt-4 pt-4 border-t border-gray-100">
          <p class="text-gray-700 text-sm mb-3 whitespace-pre-wrap">{{ applicant.coverLetter }}</p>

          <div class="flex items-center gap-2">
            <span class="text-sm font-medium text-gray-700">Set Status:</span>
            <select
              :value="applicant.status"
              @change="(e) => updateStatus(applicant.id, e.target.value)"
              class="input py-1 px-2 w-auto text-sm"
            >
              <option value="pending">Pending</option>
              <option value="reviewing">Reviewing</option>
              <option value="interview">Interview</option>
              <option value="rejected">Rejected</option>
              <option value="hired">Hired</option>
            </select>
          </div>
        </div>
      </BaseCard>

      <EmptyState
        v-if="job.applicants.length === 0"
        title="No applicants yet"
        message="Wait for candidates to apply."
      />
    </div>
  </div>
  <div v-else class="max-w-4xl mx-auto">
    <BaseCard>
      <LoadingSpinner />
    </BaseCard>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useJobsStore } from '@/stores/jobs'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'

const route = useRoute()
const jobsStore = useJobsStore()

const job = computed(() => jobsStore.getJobById(route.params.id))

const getStatusBadge = (status) => {
  switch (status) {
    case 'hired':
      return 'badge-success'
    case 'rejected':
      return 'badge-error'
    case 'interview':
      return 'badge-warning'
    case 'reviewing':
      return 'badge-primary'
    default:
      return 'bg-gray-100 text-gray-800'
  }
}

const updateStatus = (applicantId, newStatus) => {
  jobsStore.updateApplicationStatus(job.value.id, applicantId, newStatus)
}

const openCV = (applicant) => {
  alert(
    `Opening CV: ${applicant.cvFileName}\n(This is a mock application, in production this would open the PDF file)`,
  )
}
</script>
