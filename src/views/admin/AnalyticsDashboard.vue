<template>
  <div class="max-w-7xl mx-auto space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Dasbor Analitik</h1>
        <p class="text-gray-600 mt-1">Metrik keterlibatan dan aktivitas platform</p>
      </div>
      <BaseButton variant="secondary" :loading="analyticsStore.loading" @click="refreshData">
        <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
          />
        </svg>
        Segarkan
      </BaseButton>
    </div>

    <!-- Loading State -->
    <div v-if="analyticsStore.loading && !hasData" class="text-center py-12">
      <LoadingSpinner size="lg" />
      <p class="text-gray-500 mt-4">Memuat data analitik...</p>
    </div>

    <!-- Error State -->
    <div v-else-if="analyticsStore.error" class="bg-red-50 border border-red-200 rounded-lg p-6">
      <p class="text-red-600">{{ analyticsStore.error }}</p>
      <button @click="refreshData" class="mt-2 text-red-600 underline hover:text-red-800">
        Coba lagi
      </button>
    </div>

    <!-- Content -->
    <div v-else-if="hasData" class="space-y-6">
      <!-- Overview Cards -->
      <OverviewCards :overview="analyticsStore.overview" />

      <!-- Trends Chart -->
      <TrendsChart :trends="analyticsStore.trends" />

      <!-- Two Column Layout -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Top Content Table -->
        <TopContentTable :top-content="analyticsStore.topContent" />

        <!-- User Activity Summary -->
        <div class="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">Ringkasan Aktivitas Pengguna</h3>

          <div v-if="userStats.length > 0" class="space-y-4">
            <div
              v-for="stat in userStats"
              :key="stat.label"
              class="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
            >
              <div class="flex items-center gap-3">
                <div
                  :class="['w-10 h-10 rounded-lg flex items-center justify-center', stat.bgClass]"
                >
                  <svg
                    class="w-5 h-5"
                    :class="stat.iconClass"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      :d="stat.icon"
                    />
                  </svg>
                </div>
                <span class="text-sm font-medium text-gray-700">{{ stat.label }}</span>
              </div>
              <span class="text-lg font-bold text-gray-900">{{ formatNumber(stat.value) }}</span>
            </div>
          </div>

          <div v-else class="text-center py-8 text-gray-500">
            Tidak ada data aktivitas pengguna yang tersedia
          </div>

          <!-- Total Users Summary -->
          <div class="mt-6 pt-6 border-t border-gray-200">
            <div class="flex items-center justify-between">
              <span class="text-sm font-medium text-gray-600">Total Pengguna Terdaftar</span>
              <span class="text-2xl font-bold text-gray-900">
                {{ formatNumber(analyticsStore.overview?.total_users || 0) }}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else class="text-center py-12">
      <p class="text-gray-500">Tidak ada data analitik yang tersedia</p>
      <button @click="refreshData" class="mt-2 text-blue-600 underline hover:text-blue-800">
        Muat data
      </button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useAnalyticsStore } from '@/stores/analytics'
import OverviewCards from '@/components/analytics/OverviewCards.vue'
import TrendsChart from '@/components/analytics/TrendsChart.vue'
import TopContentTable from '@/components/analytics/TopContentTable.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'

const analyticsStore = useAnalyticsStore()

onMounted(async () => {
  await analyticsStore.loadAllAnalytics()
})

const hasData = computed(() => {
  return analyticsStore.overview !== null
})

const userStats = computed(() => {
  const overview = analyticsStore.overview
  if (!overview) return []

  return [
    {
      label: 'Pengguna Baru (7 hari)',
      value: overview.new_users_last_7d || 0,
      bgClass: 'bg-green-100',
      iconClass: 'text-green-600',
      icon: 'M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z',
    },
    {
      label: 'Pengguna Aktif Kemarin',
      value: overview.yesterday?.active_users || 0,
      bgClass: 'bg-purple-100',
      iconClass: 'text-purple-600',
      icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z',
    },
  ]
})

const refreshData = () => {
  analyticsStore.loadAllAnalytics()
}

const formatNumber = (num) => {
  if (!num) return '0'
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M'
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'k'
  }
  return num.toString()
}

onMounted(() => {
  if (!hasData.value) {
    refreshData()
  }
})
</script>
