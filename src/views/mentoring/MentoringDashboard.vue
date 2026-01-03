<template>
  <div class="space-y-6">
    <!-- Header/Welcome -->
    <div class="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-xl p-8 text-white">
      <h1 class="text-3xl font-bold mb-2">Mentoring Program</h1>
      <p class="text-purple-100">Connect, Learn, and Grow with fellow alumni.</p>
    </div>

    <!-- Student View -->
    <div v-if="authStore.user?.role === 'student'" class="space-y-6">
      <div v-if="currentMentor" class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <!-- My Mentor Card -->
        <BaseCard class="md:col-span-1">
          <template #header>
            <h2 class="text-xl font-bold">My Mentor</h2>
          </template>
          <div class="text-center">
            <div
              class="w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-3xl font-bold mx-auto mb-4"
            >
              {{ currentMentor.name.charAt(0) }}
            </div>
            <h3 class="text-lg font-semibold">{{ currentMentor.name }}</h3>
            <p class="text-gray-600 mb-1">
              {{ currentMentor.jobTitle }} at {{ currentMentor.company }}
            </p>
            <div class="flex flex-wrap justify-center gap-2 mt-2">
              <span
                v-for="skill in currentMentor.expertise"
                :key="skill"
                class="badge badge-primary text-xs"
                >{{ skill }}</span
              >
            </div>
            <div class="mt-6 flex justify-center gap-2">
              <BaseButton size="sm" variant="secondary">Message</BaseButton>
              <BaseButton size="sm" variant="primary">Schedule Session</BaseButton>
            </div>
          </div>
        </BaseCard>

        <!-- Upcoming Sessions -->
        <BaseCard class="md:col-span-2">
          <template #header>
            <h2 class="text-xl font-bold">Upcoming Sessions</h2>
          </template>
          <div v-if="sessions.length > 0" class="space-y-4">
            <div
              v-for="session in sessions"
              :key="session.id"
              class="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-100"
            >
              <div>
                <h4 class="font-semibold text-gray-900">{{ session.topic }}</h4>
                <p class="text-sm text-gray-600">{{ new Date(session.date).toLocaleString() }}</p>
              </div>
              <a
                :href="session.meetLink"
                target="_blank"
                class="text-blue-600 hover:text-blue-800 text-sm font-medium"
                >Join Meeting</a
              >
            </div>
          </div>
          <EmptyState
            v-else
            title="No upcoming sessions"
            message="Schedule a session with your mentor!"
          />
        </BaseCard>
      </div>

      <div v-else class="text-center py-12">
        <h2 class="text-2xl font-bold text-gray-900 mb-4">Find a Mentor</h2>
        <p class="text-gray-600 mb-8 max-w-lg mx-auto">
          Browse our directory of experienced alumni who are ready to guide you in your career
          journey.
        </p>
        <router-link to="/mentoring/find">
          <BaseButton variant="primary" size="lg">Browse Mentors</BaseButton>
        </router-link>
      </div>
    </div>

    <!-- Alumni/Mentor View -->
    <div v-else-if="authStore.user?.role === 'alumni'" class="space-y-6">
      <!-- If already a mentor -->
      <div v-if="myMentorProfile" class="space-y-6">
        <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
          <BaseCard>
            <p class="text-sm text-gray-500">Mentees</p>
            <p class="text-3xl font-bold">
              {{ myMentorProfile.currentMentees.length }} / {{ myMentorProfile.maxMentees }}
            </p>
          </BaseCard>
          <BaseCard>
            <p class="text-sm text-gray-500">Pending Requests</p>
            <p class="text-3xl font-bold text-orange-500">{{ pendingRequests.length }}</p>
          </BaseCard>
        </div>

        <!-- Pending Requests -->
        <BaseCard v-if="pendingRequests.length > 0">
          <template #header>
            <h2 class="text-xl font-bold">Mentorship Requests</h2>
          </template>
          <div class="space-y-4">
            <div
              v-for="request in pendingRequests"
              :key="request.id"
              class="p-4 border border-gray-200 rounded-lg"
            >
              <div class="flex justify-between items-start mb-2">
                <div>
                  <h3 class="font-semibold text-gray-900">{{ request.menteeName }}</h3>
                  <p class="text-xs text-gray-500">
                    Sent on {{ new Date(request.createdAt).toLocaleDateString() }}
                  </p>
                </div>
                <div class="flex gap-2">
                  <BaseButton size="sm" variant="danger" @click="handleReject(request.id)"
                    >Decline</BaseButton
                  >
                  <BaseButton size="sm" variant="success" @click="handleAccept(request.id)"
                    >Accept</BaseButton
                  >
                </div>
              </div>
              <p class="text-gray-700 bg-gray-50 p-3 rounded text-sm italic">
                "{{ request.message }}"
              </p>
            </div>
          </div>
        </BaseCard>
      </div>

      <!-- Apply to become mentor -->
      <div v-else class="text-center py-12 bg-white rounded-xl shadow-sm border border-gray-200">
        <div
          class="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4"
        >
          <svg
            class="w-8 h-8 text-purple-600"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
            />
          </svg>
        </div>
        <h2 class="text-2xl font-bold text-gray-900 mb-2">Become a Mentor</h2>
        <p class="text-gray-600 mb-8 max-w-lg mx-auto">
          Share your expertise and help the next generation of graduates succeed.
        </p>
        <router-link to="/mentoring/apply">
          <BaseButton variant="primary" size="lg">Apply Now</BaseButton>
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useMentoringStore } from '@/stores/mentoring'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import EmptyState from '@/components/ui/EmptyState.vue'

const authStore = useAuthStore()
const mentoringStore = useMentoringStore()

// For Students
const currentMentor = computed(() => {
  if (authStore.user?.role !== 'student') return null
  return mentoringStore.getMyMentorship(authStore.user.id)
})

// For Alumni/Mentors
const myMentorProfile = computed(() => {
  if (authStore.user?.role !== 'alumni') return null
  return mentoringStore.getMentorByUserId(authStore.user.id)
})

const pendingRequests = computed(() => {
  if (!myMentorProfile.value) return []
  return mentoringStore.getRequestsForMentor(myMentorProfile.value.id)
})

const sessions = computed(() => {
  // Mock sessions for now
  return mentoringStore.sessions.filter(
    (s) =>
      (authStore.user?.role === 'student' && s.menteeId === authStore.user.id) ||
      (authStore.user?.role === 'alumni' && s.mentorId === myMentorProfile.value?.id),
  )
})

const handleAccept = (requestId) => {
  mentoringStore.respondToRequest(requestId, 'accepted')
}

const handleReject = (requestId) => {
  mentoringStore.respondToRequest(requestId, 'rejected')
}
</script>
