<template>
  <div class="max-w-4xl mx-auto space-y-6">
    <!-- Header -->
    <div>
      <h1 class="text-3xl font-bold text-gray-900">My Reports</h1>
      <p class="text-gray-500 text-sm mt-1">Content you have reported for review</p>
    </div>

    <!-- Error -->
    <div v-if="reportsStore.error" class="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
      ⚠️ {{ reportsStore.error }}
    </div>

    <!-- Skeleton -->
    <BaseCard v-if="reportsStore.loading">
      <div class="space-y-4">
        <div v-for="i in 3" :key="i" class="animate-pulse flex items-start gap-4 py-4 border-b border-gray-100 last:border-0">
          <div class="h-6 bg-gray-200 rounded w-20 flex-shrink-0"></div>
          <div class="flex-1 space-y-2">
            <div class="h-4 bg-gray-200 rounded w-32"></div>
            <div class="h-3 bg-gray-200 rounded w-48"></div>
          </div>
          <div class="h-5 bg-gray-200 rounded w-16 flex-shrink-0"></div>
        </div>
      </div>
    </BaseCard>

    <!-- Empty state -->
    <BaseCard v-else-if="reportsStore.reports.length === 0">
      <div class="py-16 text-center">
        <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2zm9-13.5V9"/>
          </svg>
        </div>
        <p class="text-gray-500 font-medium">No reports submitted yet</p>
        <p class="text-gray-400 text-sm mt-1">When you report content, it will appear here.</p>
      </div>
    </BaseCard>

    <!-- Reports list -->
    <BaseCard v-else>
      <div class="divide-y divide-gray-100">
        <div v-for="report in reportsStore.reports" :key="report.ID" class="py-4 flex flex-col sm:flex-row sm:items-start gap-3">
          <!-- Target type badge -->
          <div class="flex-shrink-0 pt-0.5">
            <span class="badge badge-primary uppercase text-xs">{{ report.TargetType }}</span>
          </div>

          <!-- Details -->
          <div class="flex-1 min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <span class="text-sm font-medium text-gray-900 capitalize">
                {{ report.ReportType?.replace('_', ' ') }}
              </span>
              <router-link v-if="getTargetUrl(report)" :to="getTargetUrl(report)" class="text-xs text-blue-600 hover:underline" target="_blank" title="View reported content">
                · View {{ report.TargetType }} #{{ report.TargetID }}
              </router-link>
              <span v-else class="text-xs text-gray-400">· Target ID: {{ report.TargetID }}</span>
            </div>
            <p v-if="report.Description" class="text-sm text-gray-500 mt-1 truncate max-w-md">
              {{ report.Description }}
            </p>
            <div v-if="report.AdminNote" class="mt-1 text-xs text-indigo-600 italic">
              Admin note: {{ report.AdminNote }}
            </div>
            <p class="text-xs text-gray-400 mt-1">
              {{ report.CreatedAt ? new Date(report.CreatedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : '—' }}
            </p>
          </div>

          <!-- Status -->
          <div class="flex-shrink-0">
            <span :class="['badge', statusClass(report.Status)]">{{ report.Status }}</span>
          </div>
        </div>
      </div>

      <!-- Pagination -->
      <div v-if="reportsStore.pagination.total > reportsStore.pagination.limit" class="flex items-center justify-between pt-4 border-t border-gray-100 mt-4">
        <p class="text-sm text-gray-500">Page {{ currentPage }} of {{ totalPages }}</p>
        <div class="flex gap-2">
          <BaseButton size="sm" variant="secondary" :disabled="currentPage <= 1" @click="goToPage(currentPage - 1)">Previous</BaseButton>
          <BaseButton size="sm" variant="secondary" :disabled="currentPage >= totalPages" @click="goToPage(currentPage + 1)">Next</BaseButton>
        </div>
      </div>
    </BaseCard>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useReportsStore } from '@/stores/reports'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

const reportsStore = useReportsStore()
const currentPage = ref(1)

const totalPages = computed(() =>
  Math.ceil(reportsStore.pagination.total / reportsStore.pagination.limit) || 1
)

const load = (page = 1) => {
  currentPage.value = page
  reportsStore.fetchMyReports({ page, limit: 10 })
}

const goToPage = (page) => load(page)

const statusClass = (status) => ({
  'badge-warning': status === 'pending',
  'badge-success': status === 'resolved',
  'badge-danger': status === 'rejected',
})

const getTargetUrl = (report) => {
  if (!report.TargetID) return null
  switch (report.TargetType) {
    case 'post': return `/feed/${report.TargetID}`
    case 'event': return `/events/${report.TargetID}`
    case 'job': return `/jobs/${report.TargetID}`
    case 'user': return `/profile/${report.TargetID}`
    case 'group': return `/groups/${report.TargetID}`
    default: return null // For nested resources like comments, we lack parent ID here
  }
}

onMounted(() => load())
</script>
