<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold text-gray-900">Content Reports</h1>
      <div class="flex gap-2">
        <select v-model="filterStatus" class="input py-2 px-4 w-40">
          <option value="all">All Status</option>
          <option value="pending">Pending</option>
          <option value="resolved">Resolved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>
    </div>

    <BaseCard>
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th
                scope="col"
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Type
              </th>
              <th
                scope="col"
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Content
              </th>
              <th
                scope="col"
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Reason
              </th>
              <th
                scope="col"
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Reporter
              </th>
              <th
                scope="col"
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Status
              </th>
              <th
                scope="col"
                class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr v-for="report in filteredReports" :key="report.id">
              <td class="px-6 py-4 whitespace-nowrap">
                <span class="badge badge-primary uppercase text-xs">{{ report.type }}</span>
              </td>
              <td class="px-6 py-4">
                <div class="text-sm font-medium text-gray-900">{{ report.contentTitle }}</div>
                <div class="text-sm text-gray-500">ID: {{ report.contentId }}</div>
              </td>
              <td class="px-6 py-4">
                <div class="text-sm text-gray-900">{{ report.reason }}</div>
                <div class="text-xs text-gray-500 truncate max-w-xs">{{ report.description }}</div>
                <div v-if="report.status === 'rejected'" class="mt-1 text-xs text-red-600">
                  Rejected: {{ report.rejectionReason }}
                </div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900">{{ report.reporterName }}</div>
                <div class="text-xs text-gray-500">ID: {{ report.reporterId }}</div>
              </td>
              <td class="px-6 py-4 whitespace-nowrap">
                <span
                  :class="[
                    'px-2 inline-flex text-xs leading-5 font-semibold rounded-full',
                    report.status === 'pending'
                      ? 'bg-yellow-100 text-yellow-800'
                      : report.status === 'resolved'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-red-100 text-red-800',
                  ]"
                >
                  {{ report.status }}
                </span>
              </td>
              <td class="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                <button
                  v-if="report.status === 'pending'"
                  @click="handleResolve(report.id)"
                  class="text-green-600 hover:text-green-900 mr-4"
                >
                  Resolve
                </button>
                <button
                  v-if="report.status === 'pending'"
                  @click="initiateReject(report)"
                  class="text-gray-600 hover:text-gray-900 mr-4"
                >
                  Reject
                </button>
                <button
                  @click="handleDeleteContent(report)"
                  class="text-red-600 hover:text-red-900"
                >
                  Delete Content
                </button>
              </td>
            </tr>
            <tr v-if="filteredReports.length === 0">
              <td colspan="6" class="px-6 py-8 text-center text-gray-500">
                No reports found matching your filter.
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </BaseCard>

    <!-- Reject Modal -->
    <BaseModal :show="showRejectModal" @close="showRejectModal = false">
      <template #title>Reject Report</template>
      <div class="space-y-4">
        <p class="text-sm text-gray-600">Please provide a reason for rejecting this report.</p>
        <textarea
          v-model="rejectionReason"
          rows="3"
          class="input"
          placeholder="Reason for rejection..."
        ></textarea>
        <div class="flex justify-end gap-3">
          <BaseButton variant="secondary" @click="showRejectModal = false">Cancel</BaseButton>
          <BaseButton variant="danger" :disabled="!rejectionReason.trim()" @click="confirmReject">
            Reject Report
          </BaseButton>
        </div>
      </div>
    </BaseModal>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import { useReportsStore } from '@/stores/reports'

const reportsStore = useReportsStore()
const filterStatus = ref('all')

const filteredReports = computed(() => {
  let result = reportsStore.reports
  if (filterStatus.value !== 'all') {
    result = result.filter((r) => r.status === filterStatus.value)
  }
  return result.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
})

const handleResolve = (id) => {
  if (confirm('Mark this report as resolved?')) {
    reportsStore.resolveReport(id)
  }
}

const handleDeleteContent = (report) => {
  if (
    confirm(`Are you sure you want to delete this ${report.type}? This action cannot be undone.`)
  ) {
    const success = reportsStore.deleteContent(report.type, report.contentId)
    if (success) {
      alert('Content deleted and report resolved.')
      reportsStore.resolveReport(report.id)
    }
  }
}

const showRejectModal = ref(false)
const rejectionReason = ref('')
const selectedReport = ref(null)

const initiateReject = (report) => {
  selectedReport.value = report
  rejectionReason.value = ''
  showRejectModal.value = true
}

const confirmReject = () => {
  if (selectedReport.value && rejectionReason.value.trim()) {
    reportsStore.rejectReport(selectedReport.value.id, rejectionReason.value)
    showRejectModal.value = false
    selectedReport.value = null
    rejectionReason.value = ''
  }
}
</script>
