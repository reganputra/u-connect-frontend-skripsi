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
  </div>
</template>

<script setup>
import BaseCard from '@/components/ui/BaseCard.vue'
</script>
