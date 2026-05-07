<template>
  <div class="max-w-3xl mx-auto space-y-6">
    <div class="flex items-center justify-between mb-4">
      <router-link
        to="/mentoring"
        class="text-indigo-600 hover:text-indigo-800 font-medium text-sm flex items-center gap-1"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M10 19l-7-7m0 0l7-7m-7 7h18"
          />
        </svg>
        Back to Dashboard
      </router-link>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="text-center py-12">
      <p class="text-gray-500">Loading session details...</p>
    </div>

    <!-- Not Found State -->
    <div
      v-else-if="!session"
      class="text-center py-12 bg-white rounded-xl shadow-sm border border-gray-200"
    >
      <h2 class="text-2xl font-bold text-gray-900 mb-2">Session Not Found</h2>
      <p class="text-gray-600 mb-6">The mentoring session you're looking for doesn't exist.</p>
    </div>

    <BaseCard v-else>
      <template #header>
        <div class="flex items-center justify-between">
          <h2 class="text-2xl font-bold text-gray-900">Mentoring Session</h2>
          <span class="badge" :class="statusBadgeClass">{{ session.Status }}</span>
        </div>
      </template>

      <div class="space-y-6">
        <div>
          <h3 class="text-xl font-bold text-gray-900 mb-1">{{ session.Topic }}</h3>
          <p class="text-sm text-gray-600">
            {{
              new Date(session.SessionDate).toLocaleString(undefined, {
                weekday: 'long',
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
              })
            }}
          </p>
        </div>

        <div
          class="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-50 p-4 rounded-lg border border-gray-100"
        >
          <div v-if="isMentorView">
            <p class="text-sm text-gray-500 mb-1">Mentee</p>
            <div class="flex items-center gap-3">
              <div
                class="w-8 h-8 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-bold text-xs"
              >
                {{ session.Student?.User?.Name?.charAt(0) || 'S' }}
              </div>
              <p class="font-semibold text-gray-900">{{ session.Student?.User?.Name }}</p>
            </div>
          </div>
          <div v-else>
            <p class="text-sm text-gray-500 mb-1">Mentor</p>
            <div class="flex items-center gap-3">
              <div
                class="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center text-purple-600 font-bold text-xs"
              >
                {{ session.Mentor?.User?.Name?.charAt(0) || 'M' }}
              </div>
              <p class="font-semibold text-gray-900">{{ session.Mentor?.User?.Name }}</p>
            </div>
          </div>
        </div>

        <div v-if="session.Notes">
          <p class="text-sm text-gray-600 font-medium mb-2">Notes</p>
          <div class="bg-yellow-50 border border-yellow-200 p-4 rounded-lg">
            <p class="text-gray-800 whitespace-pre-wrap">{{ session.Notes }}</p>
          </div>
        </div>

        <!-- Mentor Actions -->
        <div
          v-if="isMentorView && session.Status === 'scheduled'"
          class="pt-6 border-t border-gray-100 flex gap-3"
        >
          <BaseButton variant="secondary" @click="handleUpdate('cancelled')" :loading="updating"
            >Cancel Session</BaseButton
          >
          <BaseButton
            variant="primary"
            @click="handleUpdate('completed')"
            :disabled="isFuture"
            :title="isFuture ? 'Session date hasn\'t passed yet' : ''"
            :loading="updating"
            >Mark as Completed</BaseButton
          >
        </div>
      </div>
    </BaseCard>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useMentoringStore } from '@/stores/mentoring'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import { showAlert } from '@/utils/alert.js'

const route = useRoute()
const authStore = useAuthStore()
const mentoringStore = useMentoringStore()

const loading = ref(true)
const updating = ref(false)
const session = ref(null)

const isMentorView = computed(() => authStore.user?.role === 'alumni')

const isFuture = computed(() => {
  if (!session.value) return false
  return new Date(session.value.SessionDate) > new Date()
})

const statusBadgeClass = computed(() => {
  if (!session.value) return ''
  const status = session.value.Status
  if (status === 'scheduled') return 'badge-primary'
  if (status === 'completed') return 'badge-success'
  if (status === 'cancelled') return 'bg-gray-100 text-gray-800'
  return 'badge-secondary'
})

const loadSession = async () => {
  const id = parseInt(route.params.id)
  if (isMentorView.value) {
    if (mentoringStore.mentorSessions.length === 0) {
      await mentoringStore.fetchMentorSessions()
    }
    session.value = mentoringStore.mentorSessions.find((s) => s.ID === id)
  } else {
    if (mentoringStore.studentSessions.length === 0) {
      await mentoringStore.fetchStudentSessions()
    }
    session.value = mentoringStore.studentSessions.find((s) => s.ID === id)
  }
}

onMounted(async () => {
  loading.value = true
  await loadSession()
  loading.value = false
})

const handleUpdate = async (status) => {
  if (!confirm(`Are you sure you want to mark this session as ${status}?`)) return
  updating.value = true
  try {
    await mentoringStore.updateSession(session.value.ID, { status })
    await loadSession() // Reload to reflect changes
  } catch (e) {
    showAlert(e.message || 'Failed to update session', 'Error')
  } finally {
    updating.value = false
  }
}
</script>
