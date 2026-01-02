<template>
  <div class="space-y-6">
    <h1 class="text-3xl font-bold text-gray-900">Event Management</h1>

    <BaseCard>
      <template #header>
        <h2 class="text-xl font-semibold">All Events</h2>
      </template>
      <div class="space-y-4">
        <div
          v-for="event in eventsStore.events"
          :key="event.id"
          class="p-4 border border-gray-200 rounded-lg"
        >
          <div class="flex items-start justify-between">
            <div class="flex-1">
              <h3 class="font-semibold text-gray-900 mb-2">{{ event.title }}</h3>
              <div class="text-sm text-gray-600 space-y-1">
                <p>{{ formatDate(event.date) }}</p>
                <p>{{ event.location }}</p>
                <p>{{ event.attendees.length }} / {{ event.capacity }} attendees</p>
              </div>
            </div>
            <div class="flex gap-2">
              <BaseButton variant="ghost" size="sm">Edit</BaseButton>
              <BaseButton variant="ghost" size="sm">
                <svg
                  class="w-4 h-4 text-red-600"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                  />
                </svg>
              </BaseButton>
            </div>
          </div>
        </div>
      </div>
    </BaseCard>
  </div>
</template>

<script setup>
import { useEventsStore } from '@/stores/events'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

const eventsStore = useEventsStore()

const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}
</script>
