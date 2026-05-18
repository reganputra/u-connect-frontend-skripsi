<template>
  <div class="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
    <div class="flex items-center justify-between mb-4">
      <h3 class="text-lg font-semibold text-gray-900">Tren Aktivitas (30 Hari)</h3>
      <select
        :value="activeMetric"
        @change="activeMetric = $event.target.value"
        class="text-sm border border-gray-300 rounded-lg px-3 py-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <option v-for="metric in metrics" :key="metric.key" :value="metric.key">
          {{ metric.label }}
        </option>
      </select>
    </div>

    <!-- Simple SVG Chart -->
    <div class="h-64 w-full">
      <svg
        v-if="chartData.length > 0"
        class="w-full h-full"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
      >
        <!-- Grid lines -->
        <line
          v-for="i in 5"
          :key="'grid-' + i"
          :y1="20 * (i - 1)"
          :y2="20 * (i - 1)"
          x1="0"
          x2="100"
          stroke="#e5e7eb"
          stroke-width="0.5"
        />

        <!-- Area fill -->
        <path :d="areaPath" fill="rgba(59, 130, 246, 0.2)" />

        <!-- Line -->
        <path :d="linePath" fill="none" stroke="#3b82f6" stroke-width="1" />

        <!-- Data points -->
        <circle
          v-for="(point, i) in chartData"
          :key="'point-' + i"
          :cx="point.x"
          :cy="point.y"
          r="1.5"
          fill="#3b82f6"
        />
      </svg>

      <div v-else class="h-full flex items-center justify-center text-gray-400">
        Tidak ada data tren yang tersedia
      </div>
    </div>

    <!-- Legend -->
    <div class="flex items-center justify-between mt-4 text-xs text-gray-500">
      <span>{{ formatDate(startDate) }}</span>
      <span class="font-medium text-gray-700">
        {{ currentMetricLabel }}: {{ formatNumber(currentTotal) }}
      </span>
      <span>{{ formatDate(endDate) }}</span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  trends: {
    type: Array,
    default: () => [],
  },
})

const metrics = [
  { key: 'post_views', label: 'Tampilan Postingan' },
  { key: 'group_views', label: 'Tampilan Grup' },
  { key: 'active_users', label: 'Pengguna Aktif' },
  { key: 'new_users', label: 'Pengguna Baru' },
]

const activeMetric = ref('post_views')

const currentMetricLabel = computed(() => {
  return metrics.find((m) => m.key === activeMetric.value)?.label || activeMetric.value
})

const chartData = computed(() => {
  if (!props.trends || props.trends.length === 0) return []

  const values = props.trends.map((t) => t[activeMetric.value] || 0)
  const max = Math.max(...values, 1)
  const min = Math.min(...values, 0)
  const range = max - min || 1

  return props.trends.map((t, i) => ({
    x: (i / (props.trends.length - 1 || 1)) * 100,
    y: 100 - (((t[activeMetric.value] || 0) - min) / range) * 80 - 10,
    value: t[activeMetric.value] || 0,
  }))
})

const areaPath = computed(() => {
  if (chartData.value.length === 0) return ''
  const points = chartData.value.map((p) => `${p.x},${p.y}`).join(' ')
  return `M 0,100 L ${points} L 100,100 Z`
})

const linePath = computed(() => {
  if (chartData.value.length === 0) return ''
  return chartData.value.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ')
})

const currentTotal = computed(() => {
  return chartData.value.reduce((sum, p) => sum + p.value, 0)
})

const startDate = computed(() => {
  if (!props.trends.length) return ''
  return props.trends[0].date
})

const endDate = computed(() => {
  if (!props.trends.length) return ''
  return props.trends[props.trends.length - 1].date
})

const formatDate = (dateString) => {
  if (!dateString) return ''
  const date = new Date(dateString)
  return date.toLocaleDateString('id-ID', { month: 'short', day: 'numeric' })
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
</script>
