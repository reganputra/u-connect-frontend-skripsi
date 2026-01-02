<template>
  <div class="space-y-6">
    <h1 class="text-3xl font-bold text-gray-900">Job Management</h1>

    <BaseCard>
      <template #header>
        <h2 class="text-xl font-semibold">All Job Postings</h2>
      </template>
      <div class="overflow-x-auto">
        <table class="w-full">
          <thead class="bg-gray-50 border-b border-gray-200">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Title</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Company
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Status
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Applicants
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Actions
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr v-for="job in jobsStore.jobs" :key="job.id" class="hover:bg-gray-50">
              <td class="px-6 py-4 font-medium text-gray-900">{{ job.title }}</td>
              <td class="px-6 py-4 text-sm text-gray-600">{{ job.company }}</td>
              <td class="px-6 py-4">
                <span
                  :class="['badge', job.status === 'active' ? 'badge-success' : 'badge-warning']"
                >
                  {{ job.status }}
                </span>
              </td>
              <td class="px-6 py-4 text-sm text-gray-600">{{ job.applicants.length }}</td>
              <td class="px-6 py-4 text-sm space-x-2">
                <button
                  v-if="job.status === 'pending'"
                  @click="approveJob(job.id)"
                  class="text-green-600 hover:text-green-800"
                >
                  Approve
                </button>
                <button class="text-red-600 hover:text-red-800">Delete</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </BaseCard>
  </div>
</template>

<script setup>
import { useJobsStore } from '@/stores/jobs'
import BaseCard from '@/components/ui/BaseCard.vue'

const jobsStore = useJobsStore()

const approveJob = (jobId) => {
  jobsStore.approveJob(jobId)
}
</script>
