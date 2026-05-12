<template>
  <div class="space-y-8">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-3xl font-bold text-gray-900">Dasbor Admin</h1>
        <p class="text-gray-500 mt-1 text-sm">Ringkasan statistik platform</p>
      </div>
      <BaseButton variant="secondary" @click="refresh" :loading="adminStore.loading">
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

    <!-- Error -->
    <div
      v-if="adminStore.error"
      class="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm flex items-center gap-2"
    >
      <svg class="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
        />
      </svg>
      Gagal memuat data dasbor: {{ adminStore.error }}
    </div>

    <!-- Skeleton -->
    <div v-if="adminStore.loading && !adminStore.stats" class="space-y-6">
      <div class="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div
          v-for="i in 5"
          :key="i"
          class="bg-white rounded-xl p-5 border border-gray-100 shadow-sm animate-pulse"
        >
          <div class="h-3 bg-gray-200 rounded w-2/3 mb-3"></div>
          <div class="h-8 bg-gray-200 rounded w-1/2"></div>
        </div>
      </div>
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div
          v-for="i in 2"
          :key="i"
          class="bg-white rounded-xl p-6 border border-gray-100 shadow-sm animate-pulse h-64"
        ></div>
      </div>
    </div>

    <!-- Content -->
    <template v-else-if="adminStore.stats">
      <!-- Stat Cards (5 counts, no reports) -->
      <div class="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div
          v-for="card in statCards"
          :key="card.label"
          class="bg-white rounded-xl p-5 border border-gray-100 shadow-sm hover:shadow-md transition-all group"
        >
          <div class="flex items-center justify-between mb-3">
            <p class="text-xs font-medium text-gray-500 uppercase tracking-wide">
              {{ card.label }}
            </p>
            <div
              :class="`w-8 h-8 rounded-lg flex items-center justify-center bg-${card.color}-100`"
            >
              <svg
                :class="`w-4 h-4 text-${card.color}-600`"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  :d="card.icon"
                />
              </svg>
            </div>
          </div>
          <p class="text-3xl font-bold text-gray-900">{{ card.value ?? '—' }}</p>
        </div>
      </div>

      <!-- Charts Row -->
      <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <!-- Doughnut: Platform Composition -->
        <div class="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
          <h2 class="text-base font-semibold text-gray-800 mb-4">Komposisi Platform</h2>
          <div class="flex items-center gap-6">
            <div class="relative w-48 h-48 flex-shrink-0">
              <canvas ref="doughnutRef"></canvas>
              <!-- Centre label -->
              <div
                class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none"
              >
                <span class="text-2xl font-bold text-gray-900">{{ totalContent }}</span>
                <span class="text-xs text-gray-500">total</span>
              </div>
            </div>
            <div class="flex flex-col gap-2 flex-1">
              <div
                v-for="item in doughnutItems"
                :key="item.label"
                class="flex items-center justify-between"
              >
                <div class="flex items-center gap-2">
                  <span
                    class="w-3 h-3 rounded-full flex-shrink-0"
                    :style="`background:${item.color}`"
                  ></span>
                  <span class="text-sm text-gray-600">{{ item.label }}</span>
                </div>
                <span class="text-sm font-semibold text-gray-800">{{ item.value }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- Bar: Content Breakdown -->
        <div class="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
          <h2 class="text-base font-semibold text-gray-800 mb-4">Rincian Konten</h2>
          <div class="h-48">
            <canvas ref="barRef"></canvas>
          </div>
        </div>
      </div>

      <!-- Pending Reports Banner (separate, not in charts) -->
      <div
        v-if="adminStore.stats.reports_pending > 0"
        class="flex items-center justify-between p-4 bg-amber-50 border border-amber-200 rounded-xl"
      >
        <div class="flex items-center gap-3">
          <div class="w-9 h-9 bg-amber-100 rounded-lg flex items-center justify-center">
            <svg
              class="w-5 h-5 text-amber-600"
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
          </div>
          <div>
            <p class="font-semibold text-amber-800 text-sm">
              {{ adminStore.stats.reports_pending }} laporan tertunda menunggu review
            </p>
            <p class="text-xs text-amber-600">
              Review dan selesaikan laporan ini untuk menjaga platform tetap aman.
            </p>
          </div>
        </div>
        <router-link to="/admin/reports">
          <BaseButton variant="secondary" size="sm">Review Laporan</BaseButton>
        </router-link>
      </div>
    </template>

    <!-- No data fallback -->
    <div
      v-else-if="!adminStore.loading && !adminStore.error"
      class="p-8 text-center text-gray-400 bg-gray-50 rounded-xl border border-gray-100"
    >
      <p class="text-sm">Tidak ada statistik tersedia. Klik Segarkan untuk memuat.</p>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import {
  Chart,
  DoughnutController,
  BarController,
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
} from 'chart.js'
import { useAdminStore } from '@/stores/admin'
import BaseButton from '@/components/ui/BaseButton.vue'

Chart.register(
  DoughnutController,
  BarController,
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  Tooltip,
  Legend,
)

const adminStore = useAdminStore()

// --- Stat cards (no reports) ---
const statCards = computed(() => {
  const s = adminStore.stats || {}
  return [
    {
      label: 'Total Pengguna',
      value: s.users,
      color: 'blue',
      icon: 'M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z',
    },
    {
      label: 'Postingan',
      value: s.posts,
      color: 'green',
      icon: 'M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z',
    },
    {
      label: 'Grup',
      value: s.groups,
      color: 'purple',
      icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z',
    },
    {
      label: 'Acara',
      value: s.events,
      color: 'orange',
      icon: 'M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z',
    },
    {
      label: 'Pekerjaan',
      value: s.jobs,
      color: 'teal',
      icon: 'M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z',
    },
  ]
})

const COLORS = ['#6366f1', '#22c55e', '#a855f7', '#f97316', '#14b8a6']

const doughnutItems = computed(() => {
  const s = adminStore.stats || {}
  return [
    { label: 'Postingan', value: s.posts ?? 0, color: COLORS[1] },
    { label: 'Grup', value: s.groups ?? 0, color: COLORS[2] },
    { label: 'Acara', value: s.events ?? 0, color: COLORS[3] },
    { label: 'Pekerjaan', value: s.jobs ?? 0, color: COLORS[4] },
  ]
})

const totalContent = computed(() => {
  const s = adminStore.stats || {}
  return (s.posts ?? 0) + (s.groups ?? 0) + (s.events ?? 0) + (s.jobs ?? 0)
})

// --- Chart refs ---
const doughnutRef = ref(null)
const barRef = ref(null)
let doughnutChart = null
let barChart = null

const buildCharts = () => {
  const s = adminStore.stats
  if (!s) return

  // Destroy existing
  doughnutChart?.destroy()
  barChart?.destroy()

  const labels = ['Postingan', 'Grup', 'Acara', 'Pekerjaan']
  const data = [s.posts ?? 0, s.groups ?? 0, s.events ?? 0, s.jobs ?? 0]
  const colors = [COLORS[1], COLORS[2], COLORS[3], COLORS[4]]

  // Doughnut
  if (doughnutRef.value) {
    doughnutChart = new Chart(doughnutRef.value, {
      type: 'doughnut',
      data: {
        labels,
        datasets: [
          { data, backgroundColor: colors, borderWidth: 2, borderColor: '#fff', hoverOffset: 6 },
        ],
      },
      options: {
        cutout: '70%',
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => ` ${ctx.label}: ${ctx.parsed}`,
            },
          },
        },
        animation: { animateScale: true },
      },
    })
  }

  // Bar
  if (barRef.value) {
    barChart = new Chart(barRef.value, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'Jumlah',
            data,
            backgroundColor: colors,
            borderRadius: 6,
            borderSkipped: false,
          },
        ],
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => ` ${ctx.parsed.y} ${ctx.label}`,
            },
          },
        },
        scales: {
          x: { grid: { display: false }, ticks: { font: { size: 12 } } },
          y: {
            beginAtZero: true,
            grid: { color: '#f3f4f6' },
            ticks: { precision: 0, font: { size: 11 } },
          },
        },
      },
    })
  }
}

watch(
  () => adminStore.stats,
  async (val) => {
    if (val) {
      await nextTick()
      buildCharts()
    }
  },
)

const refresh = async () => {
  await adminStore.fetchDashboardStats()
}

onMounted(async () => {
  await adminStore.fetchDashboardStats()
  if (adminStore.stats) {
    await nextTick()
    buildCharts()
  }
})
</script>
