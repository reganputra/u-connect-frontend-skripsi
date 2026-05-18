<template>
  <div class="bg-white rounded-xl border border-gray-200 shadow-sm">
    <div class="p-6 border-b border-gray-200">
      <div class="flex items-center justify-between">
        <h3 class="text-lg font-semibold text-gray-900">Konten Terpopuler Berdasarkan Tampilan</h3>
        <div class="flex gap-2">
          <button
            v-for="type in contentTypes"
            :key="type.key"
            @click="activeType = type.key"
            :class="[
              'px-3 py-1 text-xs rounded-full transition-colors',
              activeType === type.key
                ? 'bg-blue-100 text-blue-700'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200',
            ]"
          >
            {{ type.label }}
          </button>
        </div>
      </div>
    </div>

    <div class="overflow-x-auto">
      <table class="w-full">
        <thead class="bg-gray-50">
          <tr>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
              Peringkat
            </th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">ID</th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
              Tampilan
            </th>
            <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
              Tindakan
            </th>
          </tr>
        </thead>
        <tbody class="divide-y divide-gray-200">
          <tr
            v-for="(item, index) in currentContent"
            :key="item.target_id || item.id"
            class="hover:bg-gray-50"
          >
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
              <span
                :class="[
                  'inline-flex items-center justify-center w-6 h-6 rounded-full text-xs font-bold',
                  index < 3 ? 'bg-yellow-100 text-yellow-700' : 'bg-gray-100 text-gray-600',
                ]"
              >
                {{ index + 1 }}
              </span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
              #{{ item.target_id || item.id }}
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
              <span class="font-medium">{{ formatNumber(item.view_count || 0) }}</span>
              <span class="text-gray-400 text-xs ml-1">tampilan</span>
            </td>
            <td class="px-6 py-4 whitespace-nowrap text-sm">
              <router-link
                :to="getItemLink(item)"
                class="text-blue-600 hover:text-blue-800 hover:underline"
              >
                Lihat
              </router-link>
            </td>
          </tr>
          <tr v-if="currentContent.length === 0">
            <td colspan="4" class="px-6 py-8 text-center text-gray-500">
              Tidak ada data yang tersedia
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  topContent: {
    type: Object,
    default: () => ({
      post: [],
      group: [],
    }),
  },
})

const contentTypes = [
  { key: 'post', label: 'Postingan' },
  { key: 'group', label: 'Grup' },
]

const activeType = ref('post')

const currentContent = computed(() => {
  return props.topContent[activeType.value] || []
})

const getItemLink = (item) => {
  const id = item.target_id || item.id
  switch (activeType.value) {
    case 'post':
      return `/feed/${id}`
    case 'group':
      return `/groups/${id}`
    default:
      return '/'
  }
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
