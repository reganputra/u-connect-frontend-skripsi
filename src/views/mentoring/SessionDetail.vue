<template>
  <div v-if="session" class="max-w-3xl mx-auto">
    <BaseCard>
      <template #header>
        <h2 class="text-2xl font-bold">Mentoring Session</h2>
      </template>

      <div class="space-y-6">
        <div class="grid grid-cols-2 gap-6">
          <div>
            <p class="text-sm text-gray-600 mb-1">Mentor</p>
            <p class="font-semibold text-gray-900">{{ session.mentorName }}</p>
          </div>
          <div>
            <p class="text-sm text-gray-600 mb-1">Mentee</p>
            <p class="font-semibold text-gray-900">{{ session.menteeName }}</p>
          </div>
        </div>

        <div>
          <p class="text-sm text-gray-600 mb-1">Status</p>
          <span :class="['badge', statusClass]">{{ session.status }}</span>
        </div>

        <div v-if="session.schedule">
          <p class="text-sm text-gray-600 mb-1">Scheduled Date</p>
          <p class="font-medium text-gray-900">{{ formatDate(session.schedule) }}</p>
        </div>

        <div v-if="session.notes">
          <p class="text-sm text-gray-600 mb-1">Notes</p>
          <p class="text-gray-700 whitespace-pre-wrap">{{ session.notes }}</p>
        </div>

        <div class="pt-6 border-t border-gray-200">
          <p class="text-sm text-gray-600 mb-1">Requested</p>
          <p class="text-gray-700">{{ formatDate(session.requestedAt) }}</p>
        </div>
      </div>
    </BaseCard>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useMentoringStore } from '@/stores/mentoring'
import BaseCard from '@/components/ui/BaseCard.vue'

const route = useRoute()
const mentoringStore = useMentoringStore()

const session = computed(() => mentoringStore.getSessionById(route.params.id))

const statusClass = computed(() => {
  const classes = {
    pending: 'badge-warning',
    accepted: 'badge-success',
    completed: 'badge-primary',
    declined: 'badge-error',
  }
  return classes[session.value?.status] || 'badge-primary'
})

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
