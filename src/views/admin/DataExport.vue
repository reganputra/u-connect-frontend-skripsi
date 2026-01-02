<template>
  <div class="space-y-6">
    <h1 class="text-3xl font-bold text-gray-900">Data Export</h1>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <BaseCard>
        <template #header>
          <h2 class="text-xl font-semibold">Export Users</h2>
        </template>
        <p class="text-gray-600 mb-4">
          Export all user data including profiles and employment information.
        </p>
        <div class="flex gap-3">
          <BaseButton variant="primary">Export CSV</BaseButton>
          <BaseButton variant="outline">Export Excel</BaseButton>
        </div>
      </BaseCard>

      <BaseCard>
        <template #header>
          <h2 class="text-xl font-semibold">Export Tracer Snapshots</h2>
        </template>
        <p class="text-gray-600 mb-4">
          Export employment update history for tracer study analysis.
        </p>
        <div class="flex gap-3">
          <BaseButton variant="primary">Export CSV</BaseButton>
          <BaseButton variant="outline">Export Excel</BaseButton>
        </div>
      </BaseCard>

      <BaseCard>
        <template #header>
          <h2 class="text-xl font-semibold">Export Event RSVPs</h2>
        </template>
        <p class="text-gray-600 mb-4">Export event attendance data and RSVP lists.</p>
        <div class="flex gap-3">
          <BaseButton variant="primary">Export CSV</BaseButton>
          <BaseButton variant="outline">Export Excel</BaseButton>
        </div>
      </BaseCard>

      <BaseCard>
        <template #header>
          <h2 class="text-xl font-semibold">Export Job Applications</h2>
        </template>
        <p class="text-gray-600 mb-4">Export job posting and application data.</p>
        <div class="flex gap-3">
          <BaseButton variant="primary">Export CSV</BaseButton>
          <BaseButton variant="outline">Export Excel</BaseButton>
        </div>
      </BaseCard>
    </div>
  </div>
</template>

<script setup>
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
</script>
