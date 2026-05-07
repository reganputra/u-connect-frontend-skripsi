<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between flex-wrap gap-3">
      <div>
        <h1 class="text-3xl font-bold text-gray-900">Content Reports</h1>
        <p class="text-gray-500 text-sm mt-1">{{ reportsStore.pagination.total }} total reports</p>
      </div>
    </div>

    <!-- Filters -->
    <div class="flex gap-3 flex-wrap">
      <select v-model="filterStatus" @change="onFilterChange" class="input py-2 px-3 w-40">
        <option value="">All Status</option>
        <option value="pending">Pending</option>
        <option value="resolved">Resolved</option>
        <option value="rejected">Rejected</option>
      </select>
    </div>

    <!-- Error -->
    <div
      v-if="reportsStore.error"
      class="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm"
    >
      ⚠️ {{ reportsStore.error }}
    </div>

    <!-- Table -->
    <BaseCard>
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead class="bg-gray-50">
            <tr>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Target
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Reason
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Reporter
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Date
              </th>
              <th
                class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Status
              </th>
              <th
                class="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <!-- Skeleton -->
            <template v-if="reportsStore.loading">
              <tr v-for="i in 5" :key="i" class="animate-pulse">
                <td class="px-6 py-4"><div class="h-4 bg-gray-200 rounded w-28"></div></td>
                <td class="px-6 py-4"><div class="h-4 bg-gray-200 rounded w-20"></div></td>
                <td class="px-6 py-4"><div class="h-4 bg-gray-200 rounded w-24"></div></td>
                <td class="px-6 py-4"><div class="h-4 bg-gray-200 rounded w-20"></div></td>
                <td class="px-6 py-4"><div class="h-5 bg-gray-200 rounded w-16"></div></td>
                <td class="px-6 py-4"><div class="h-4 bg-gray-200 rounded w-24 ml-auto"></div></td>
              </tr>
            </template>

            <tr v-else-if="reportsStore.reports.length === 0">
              <td colspan="6" class="px-6 py-12 text-center text-gray-400">No reports found.</td>
            </tr>

            <tr
              v-else
              v-for="report in reportsStore.reports"
              :key="report.ID"
              class="hover:bg-gray-50"
            >
              <!-- Target -->
              <td class="px-6 py-4">
                <div class="flex items-center gap-2">
                  <span class="badge badge-primary uppercase text-xs">{{ report.TargetType }}</span>
                  <span v-if="report.TargetExists === false" class="badge badge-danger text-xs"
                    >Deleted</span
                  >
                </div>
                <div class="mt-1">
                  <a
                    v-if="report.TargetRedirectURL && report.TargetExists !== false"
                    :href="report.TargetRedirectURL"
                    target="_blank"
                    class="text-xs text-blue-600 hover:underline font-medium"
                    @click.stop
                    >{{ report.TargetLabel || `ID: ${report.TargetID}` }} ↗</a
                  >
                  <span v-else class="text-xs text-gray-400 italic">{{
                    report.TargetLabel || `ID: ${report.TargetID}`
                  }}</span>
                </div>
              </td>

              <!-- Reason -->
              <td class="px-6 py-4">
                <div class="text-sm font-medium text-gray-900 capitalize">
                  {{ report.ReportType?.replace('_', ' ') }}
                </div>
                <div v-if="report.Description" class="text-xs text-gray-500 truncate max-w-xs">
                  {{ report.Description }}
                </div>
                <div v-if="report.AdminNote" class="text-xs text-indigo-600 mt-1 italic">
                  Note: {{ report.AdminNote }}
                </div>
              </td>

              <!-- Reporter -->
              <td class="px-6 py-4 whitespace-nowrap">
                <div class="text-sm text-gray-900">
                  {{ report.Reporter?.Name || `User #${report.ReporterID}` }}
                </div>
                <div class="text-xs text-gray-400">{{ report.Reporter?.Email || '' }}</div>
              </td>

              <!-- Date -->
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {{ report.CreatedAt ? new Date(report.CreatedAt).toLocaleDateString() : '—' }}
              </td>

              <!-- Status -->
              <td class="px-6 py-4 whitespace-nowrap">
                <span :class="['badge', statusBadgeClass(report.Status)]">{{ report.Status }}</span>
              </td>

              <!-- Actions -->
              <td class="px-6 py-4 whitespace-nowrap text-right text-sm space-x-2">
                <template v-if="report.Status === 'pending'">
                  <button
                    @click="openResolveModal(report)"
                    class="text-green-600 hover:text-green-800 font-medium"
                  >
                    Resolve
                  </button>
                  <button
                    @click="openRejectModal(report)"
                    class="text-gray-500 hover:text-gray-800 font-medium"
                  >
                    Reject
                  </button>
                </template>
                <span v-else class="text-gray-300">—</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- Pagination -->
      <div
        v-if="reportsStore.pagination.total > reportsStore.pagination.limit"
        class="flex items-center justify-between px-6 py-4 border-t border-gray-100"
      >
        <p class="text-sm text-gray-500">Page {{ currentPage }} of {{ totalPages }}</p>
        <div class="flex gap-2">
          <BaseButton
            size="sm"
            variant="secondary"
            :disabled="currentPage <= 1"
            @click="goToPage(currentPage - 1)"
            >Previous</BaseButton
          >
          <BaseButton
            size="sm"
            variant="secondary"
            :disabled="currentPage >= totalPages"
            @click="goToPage(currentPage + 1)"
            >Next</BaseButton
          >
        </div>
      </div>
    </BaseCard>

    <!-- Resolve Modal -->
    <BaseModal v-model="showResolveModal">
      <template #title>Resolve Report</template>
      <div class="space-y-4">
        <div class="text-sm text-gray-600 space-y-1">
          <p>
            Resolving report on <strong class="capitalize">{{ resolveTarget?.TargetType }}</strong
            >:
          </p>
          <a
            v-if="resolveTarget?.TargetRedirectURL && resolveTarget?.TargetExists !== false"
            :href="resolveTarget?.TargetRedirectURL"
            target="_blank"
            class="inline-flex items-center gap-1 text-blue-600 hover:underline font-medium text-sm"
            >{{ resolveTarget?.TargetLabel || `ID: ${resolveTarget?.TargetID}` }} ↗</a
          >
          <span v-else class="text-gray-500 italic text-sm">{{
            resolveTarget?.TargetLabel || `ID: ${resolveTarget?.TargetID}`
          }}</span>
          <p
            v-if="resolveTarget?.TargetExists === false"
            class="text-amber-600 text-xs font-medium"
          >
            ⚠️ This content no longer exists. Deletion has no effect.
          </p>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Admin Note (optional)</label>
          <textarea
            v-model="resolveNote"
            rows="3"
            class="input"
            placeholder="e.g. Content violates community guidelines."
          ></textarea>
        </div>
        <label class="flex items-center gap-2 cursor-pointer text-sm">
          <input
            type="checkbox"
            v-model="deleteContent"
            class="rounded border-gray-300 text-red-600 focus:ring-red-500"
          />
          <span class="text-red-600 font-medium">Also permanently delete the reported content</span>
        </label>
      </div>
      <template #actions>
        <BaseButton variant="secondary" @click="showResolveModal = false">Cancel</BaseButton>
        <BaseButton
          :variant="deleteContent ? 'danger' : 'success'"
          @click="confirmResolve"
          :loading="actionLoading"
        >
          {{ deleteContent ? 'Resolve & Delete Content' : 'Mark Resolved' }}
        </BaseButton>
      </template>
    </BaseModal>

    <!-- Reject Modal -->
    <BaseModal v-model="showRejectModal">
      <template #title>Reject Report</template>
      <div class="space-y-4">
        <p class="text-sm text-gray-600">Please provide a reason for rejecting this report.</p>
        <textarea
          v-model="rejectNote"
          rows="3"
          class="input"
          placeholder="e.g. Does not violate our policies."
        ></textarea>
      </div>
      <template #actions>
        <BaseButton variant="secondary" @click="showRejectModal = false">Cancel</BaseButton>
        <BaseButton
          variant="danger"
          :disabled="!rejectNote.trim()"
          @click="confirmReject"
          :loading="actionLoading"
          >Reject Report</BaseButton
        >
      </template>
    </BaseModal>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useReportsStore } from '@/stores/reports'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import { showAlert } from '@/utils/alert.js'

const reportsStore = useReportsStore()
const filterStatus = ref('pending')
const currentPage = ref(1)
const actionLoading = ref(false)

const totalPages = computed(
  () => Math.ceil(reportsStore.pagination.total / reportsStore.pagination.limit) || 1,
)

const load = (page = 1) => {
  currentPage.value = page
  reportsStore.fetchAllReports({ status: filterStatus.value, page, limit: 10 })
}
const onFilterChange = () => load(1)
const goToPage = (page) => load(page)

const statusBadgeClass = (status) => ({
  'badge-warning': status === 'pending',
  'badge-success': status === 'resolved',
  'badge-danger': status === 'rejected',
})

// --- Resolve Modal ---
const showResolveModal = ref(false)
const resolveTarget = ref(null)
const resolveNote = ref('')
const deleteContent = ref(false)

const openResolveModal = (report) => {
  resolveTarget.value = report
  resolveNote.value = ''
  deleteContent.value = false
  showResolveModal.value = true
}

const confirmResolve = async () => {
  actionLoading.value = true
  try {
    await reportsStore.resolveReport(resolveTarget.value.ID, {
      adminNote: resolveNote.value,
      deleteContent: deleteContent.value,
    })
    showResolveModal.value = false
  } catch (e) {
    alert(e.message || 'Failed to resolve report')
  } finally {
    actionLoading.value = false
  }
}

// --- Reject Modal ---
const showRejectModal = ref(false)
const rejectTarget = ref(null)
const rejectNote = ref('')

const openRejectModal = (report) => {
  rejectTarget.value = report
  rejectNote.value = ''
  showRejectModal.value = true
}

const confirmReject = async () => {
  if (!rejectNote.value.trim()) return
  actionLoading.value = true
  try {
    await reportsStore.rejectReport(rejectTarget.value.ID, rejectNote.value)
    showRejectModal.value = false
  } catch (e) {
    showAlert(e.message || 'Failed to reject report', 'Error')
  } finally {
    actionLoading.value = false
  }
}

onMounted(() => load())
</script>
