<template>
  <div class="space-y-6">
    <h1 class="text-3xl font-bold text-gray-900">Tracer Study Data</h1>

    <BaseCard>
      <div class="space-y-4">
        <p class="text-gray-700">
          View and export passive employment data snapshots collected from user profile updates.
        </p>

        <div class="flex gap-4">
          <BaseButton variant="primary">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            Export to CSV
          </BaseButton>
          <BaseButton variant="outline">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
            Export to Excel
          </BaseButton>
        </div>
      </div>
    </BaseCard>

    <BaseCard>
      <template #header>
        <h2 class="text-xl font-semibold">Recent Snapshots</h2>
      </template>
      <div class="overflow-x-auto">
        <table class="w-full">
          <thead class="bg-gray-50 border-b border-gray-200">
            <tr>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">User</th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Changes
              </th>
              <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Timestamp
              </th>
            </tr>
          </thead>
          <tbody class="bg-white divide-y divide-gray-200">
            <tr v-for="snapshot in mockSnapshots" :key="snapshot.id" class="hover:bg-gray-50">
              <td class="px-6 py-4 whitespace-nowrap font-medium text-gray-900">
                {{ snapshot.user }}
              </td>
              <td class="px-6 py-4 text-sm text-gray-600">{{ snapshot.changes }}</td>
              <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                {{ snapshot.timestamp }}
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </BaseCard>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

const mockSnapshots = ref([
  {
    id: 1,
    user: 'John Doe',
    changes: 'Updated company to Tech Corp',
    timestamp: '2024-01-15 10:30',
  },
  {
    id: 2,
    user: 'Jane Smith',
    changes: 'Updated salary to $85,000',
    timestamp: '2024-01-14 15:20',
  },
  {
    id: 3,
    user: 'Bob Johnson',
    changes: 'Changed employment status to employed',
    timestamp: '2024-01-13 09:15',
  },
])
</script>
