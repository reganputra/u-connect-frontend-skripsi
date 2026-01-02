<template>
  <div class="space-y-6">
    <h1 class="text-3xl font-bold text-gray-900">User Profile</h1>

    <BaseCard>
      <template #header>
        <h2 class="text-xl font-semibold">User Information</h2>
      </template>
      <div class="grid grid-cols-2 gap-6">
        <div>
          <p class="text-sm text-gray-600 mb-1">Name</p>
          <p class="font-medium text-gray-900">John Doe</p>
        </div>
        <div>
          <p class="text-sm text-gray-600 mb-1">Email</p>
          <p class="font-medium text-gray-900">john@example.com</p>
        </div>
        <div>
          <p class="text-sm text-gray-600 mb-1">Role</p>
          <span class="badge badge-primary">student</span>
        </div>
        <div>
          <p class="text-sm text-gray-600 mb-1">Graduation Year</p>
          <p class="font-medium text-gray-900">2020</p>
        </div>
      </div>
    </BaseCard>

    <BaseCard>
      <template #header>
        <h2 class="text-xl font-semibold">Tracer Study History</h2>
      </template>
      <div class="space-y-4">
        <div v-for="snapshot in mockSnapshots" :key="snapshot.id" class="p-4 bg-gray-50 rounded-lg">
          <div class="flex items-center justify-between mb-2">
            <p class="font-medium text-gray-900">Employment Update</p>
            <span class="text-sm text-gray-500">{{ snapshot.date }}</span>
          </div>
          <div class="text-sm text-gray-700">
            <p><strong>Company:</strong> {{ snapshot.company }}</p>
            <p><strong>Position:</strong> {{ snapshot.position }}</p>
            <p><strong>Salary:</strong> ${{ snapshot.salary.toLocaleString() }}</p>
          </div>
        </div>
      </div>
    </BaseCard>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import BaseCard from '@/components/ui/BaseCard.vue'

const mockSnapshots = ref([
  { id: 1, date: '2024-01-15', company: 'Tech Corp', position: 'Software Engineer', salary: 75000 },
  {
    id: 2,
    date: '2023-06-20',
    company: 'Startup Inc',
    position: 'Junior Developer',
    salary: 55000,
  },
])
</script>
