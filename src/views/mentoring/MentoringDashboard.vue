<template>
  <div class="space-y-6">
    <!-- Header/Welcome -->
    <div class="bg-gradient-to-r from-purple-600 to-indigo-600 rounded-xl p-8 text-white">
      <h1 class="text-3xl font-bold mb-2">Mentoring Program</h1>
      <p class="text-purple-100">Connect, Learn, and Grow with fellow alumni.</p>
    </div>

    <!-- Student View -->
    <div v-if="authStore.user?.role === 'student'" class="space-y-6">
      <!-- Navigation Tabs -->
      <div class="bg-white rounded-lg shadow-sm border border-gray-200">
        <nav class="flex space-x-1 p-2" aria-label="Mentoring navigation">
          <router-link
            to="/mentoring"
            class="flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors"
            :class="
              $route.path === '/mentoring'
                ? 'bg-purple-100 text-purple-700'
                : 'text-gray-600 hover:bg-gray-100'
            "
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
              />
            </svg>
            Dashboard
          </router-link>
          <router-link
            to="/mentoring/find"
            class="flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors"
            :class="
              $route.path === '/mentoring/find'
                ? 'bg-purple-100 text-purple-700'
                : 'text-gray-600 hover:bg-gray-100'
            "
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            Browse Mentors
          </router-link>
          <router-link
            to="/mentoring/request"
            class="flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-colors"
            :class="
              $route.path === '/mentoring/request'
                ? 'bg-purple-100 text-purple-700'
                : 'text-gray-600 hover:bg-gray-100'
            "
          >
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 4v16m8-8H4"
              />
            </svg>
            Request Match
          </router-link>
        </nav>
      </div>

      <div v-if="myMentors.length > 0" class="grid grid-cols-1 md:grid-cols-3 gap-6">
        <!-- My Mentors Card -->
        <BaseCard class="md:col-span-1">
          <template #header>
            <h2 class="text-xl font-bold">My Mentors</h2>
          </template>
          <div class="space-y-8">
            <div
              v-for="mentor in myMentors"
              :key="mentor.id"
              class="text-center pb-6 border-b border-gray-100 last:border-0 last:pb-0"
            >
              <div
                class="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-3"
              >
                {{ mentor.name.charAt(0) }}
              </div>
              <h3 class="text-lg font-semibold">{{ mentor.name }}</h3>
              <p class="text-gray-600 mb-1 text-sm">
                {{ mentor.jobTitle }} at {{ mentor.company }}
              </p>
              <div class="flex flex-wrap justify-center gap-2 mt-2">
                <span
                  v-for="skill in mentor.expertise"
                  :key="skill"
                  class="badge badge-primary text-xs"
                  >{{ skill }}</span
                >
              </div>
              <div class="mt-4 flex justify-center gap-2">
                <router-link :to="`/profile/${mentor.userId}`">
                  <BaseButton size="xs" variant="secondary">Profile</BaseButton>
                </router-link>
                <BaseButton size="xs" variant="primary" @click="openScheduleForMentor(mentor)"
                  >Schedule</BaseButton
                >
              </div>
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
                <p class="text-sm text-gray-600">
                  With {{ getMentorName(session.mentorId) }} •
                  {{ new Date(session.date).toLocaleString() }}
                </p>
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
            message="Schedule a session with one of your mentors!"
          />
        </BaseCard>
      </div>

      <!-- Students Without Mentors - Empty Dashboard -->
      <div v-else class="space-y-6">
        <!-- My Mentors - Empty State -->
        <BaseCard>
          <template #header>
            <h2 class="text-xl font-bold">My Mentors</h2>
          </template>
          <EmptyState
            title="No mentors yet"
            message="Browse our directory to find a mentor or request admin assistance for a personalized match."
          >
            <template #actions>
              <div class="flex gap-3 justify-center">
                <router-link to="/mentoring/find">
                  <BaseButton variant="primary">Browse Mentors</BaseButton>
                </router-link>
                <router-link to="/mentoring/request">
                  <BaseButton variant="secondary">Request Match</BaseButton>
                </router-link>
              </div>
            </template>
          </EmptyState>
        </BaseCard>

        <!-- Upcoming Sessions - Empty State -->
        <BaseCard>
          <template #header>
            <h2 class="text-xl font-bold">Upcoming Sessions</h2>
          </template>
          <EmptyState
            title="No upcoming sessions"
            message="Once you're matched with a mentor, you can schedule sessions here."
          />
        </BaseCard>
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

        <!-- Ongoing Mentorships (My Mentees) -->
        <BaseCard v-if="myMentees.length > 0">
          <template #header>
            <h2 class="text-xl font-bold">My Mentees</h2>
          </template>
          <div class="space-y-4">
            <div
              v-for="mentee in myMentees"
              :key="mentee.id"
              class="flex items-center justify-between p-4 bg-white border border-gray-100 rounded-lg shadow-sm"
            >
              <div class="flex items-center gap-3">
                <div
                  class="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center text-indigo-600 font-bold"
                >
                  {{ mentee.name.charAt(0) }}
                </div>
                <div>
                  <h4 class="font-semibold text-gray-900">{{ mentee.name }}</h4>
                  <p class="text-xs text-gray-500">{{ mentee.major || 'Student' }}</p>
                </div>
              </div>
              <div class="flex gap-2">
                <router-link :to="`/profile/${mentee.id}`">
                  <BaseButton size="sm" variant="secondary">Profile</BaseButton>
                </router-link>
                <BaseButton size="sm" variant="primary" @click="openScheduleForMentee(mentee)"
                  >Schedule</BaseButton
                >
                <BaseButton size="sm" variant="danger" @click="handleEndMentorship(mentee.id)"
                  >End Mentorship</BaseButton
                >
              </div>
            </div>
          </div>
        </BaseCard>

        <!-- Upcoming Sessions (For Mentor) -->
        <BaseCard v-if="sessions.length > 0">
          <template #header>
            <h2 class="text-xl font-bold">Upcoming Sessions</h2>
          </template>
          <div class="space-y-4">
            <div
              v-for="session in sessions"
              :key="session.id"
              class="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-100"
            >
              <div>
                <h4 class="font-semibold text-gray-900">{{ session.topic }}</h4>
                <p class="text-sm text-gray-600">
                  With {{ getMenteeName(session.menteeId) }} •
                  {{ new Date(session.date).toLocaleString() }}
                </p>
              </div>
              <a
                :href="session.meetLink"
                target="_blank"
                class="text-blue-600 hover:text-blue-800 text-sm font-medium"
                >Join Meeting</a
              >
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

    <!-- Schedule Session Modal -->
    <BaseModal :show="showScheduleModal" @close="showScheduleModal = false">
      <template #title>Schedule a Session</template>
      <div class="space-y-4">
        <div>
          <p v-if="selectedMentorForSession" class="text-sm text-gray-500 mb-2">
            With Mentor: <strong>{{ selectedMentorForSession.name }}</strong>
          </p>
          <p v-if="selectedMentee" class="text-sm text-gray-500 mb-2">
            With Mentee: <strong>{{ selectedMentee.name }}</strong>
          </p>
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Topic</label>
          <input
            v-model="sessionForm.topic"
            type="text"
            class="input"
            placeholder="e.g. Code Review"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Date & Time</label>
          <input v-model="sessionForm.date" type="datetime-local" class="input" />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Meeting Link</label>
          <input
            v-model="sessionForm.meetLink"
            type="text"
            class="input"
            placeholder="Google Meet / Zoom URL"
          />
        </div>
      </div>
      <template #footer>
        <BaseButton variant="secondary" @click="showScheduleModal = false">Cancel</BaseButton>
        <BaseButton variant="primary" @click="submitSession">Schedule</BaseButton>
      </template>
    </BaseModal>

    <!-- Decline Request Modal -->
    <BaseModal :show="showDeclineModal" @close="showDeclineModal = false">
      <template #title>Decline Mentorship Request</template>
      <div class="space-y-4">
        <p v-if="selectedRequest" class="text-sm text-gray-600">
          Declining request from <strong>{{ selectedRequest.menteeName }}</strong>
        </p>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Reason for Declining</label>
          <textarea
            v-model="declineReason"
            rows="4"
            class="input"
            placeholder="Please provide a brief explanation (e.g., schedule conflicts, capacity full, expertise mismatch, etc.)"
            required
          ></textarea>
          <p class="text-xs text-gray-500 mt-1">This message will be sent to the student</p>
        </div>
      </div>
      <template #footer>
        <BaseButton variant="secondary" @click="showDeclineModal = false">Cancel</BaseButton>
        <BaseButton variant="danger" @click="submitDecline">Confirm Decline</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>

<script setup>
import { computed, ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useMentoringStore } from '@/stores/mentoring'
import { useUserStore } from '@/stores/user'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import BaseModal from '@/components/ui/BaseModal.vue'

const router = useRouter()
const authStore = useAuthStore()
const mentoringStore = useMentoringStore()
const userStore = useUserStore()

const showScheduleModal = ref(false)
const showDeclineModal = ref(false)
const selectedRequest = ref(null)
const declineReason = ref('')

const sessionForm = reactive({
  topic: '',
  date: '',
  meetLink: '',
})

// For Students: Multiple Mentors
const myMentors = computed(() => {
  if (authStore.user?.role !== 'student') return []
  return mentoringStore.getMyMentors(authStore.user.id)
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

const myMentees = computed(() => {
  if (!myMentorProfile.value) return []
  return mentoringStore.getMenteesDetails(myMentorProfile.value.id, userStore)
})

const sessions = computed(() => {
  // Mock sessions for now
  return mentoringStore.sessions.filter(
    (s) =>
      (authStore.user?.role === 'student' && s.menteeId === authStore.user.id) ||
      (authStore.user?.role === 'alumni' && s.mentorId === myMentorProfile.value?.id),
  )
})

const featuredMentors = computed(() => {
  // Show first 3 approved mentors for students without mentors
  return mentoringStore.mentors.filter((m) => m.status === 'approved').slice(0, 3)
})

const handleAccept = (requestId) => {
  mentoringStore.respondToRequest(requestId, 'accepted')
  alert('Request accepted! Student has been notified.')
}

const handleReject = (requestId) => {
  // Find the request to show student name in modal
  const request = mentoringStore.mentorshipRequests.find((r) => r.id === requestId)
  if (request) {
    selectedRequest.value = request
    declineReason.value = ''
    showDeclineModal.value = true
  }
}

const submitDecline = () => {
  if (selectedRequest.value && declineReason.value.trim()) {
    mentoringStore.respondToRequest(selectedRequest.value.id, 'rejected', declineReason.value)
    alert('Request declined. Student will be notified with your message.')
    showDeclineModal.value = false
    selectedRequest.value = null
    declineReason.value = ''
  } else {
    alert('Please provide a reason for declining')
  }
}

const getMenteeName = (menteeId) => {
  const user = userStore.getUserById(menteeId)
  return user ? user.name : 'Unknown Student'
}

const getMentorName = (mentorId) => {
  const mentor = mentoringStore.getMentorById(mentorId)
  return mentor ? mentor.name : 'Unknown Mentor'
}

const selectedMentee = ref(null)
const selectedMentorForSession = ref(null)

const openScheduleForMentee = (mentee) => {
  selectedMentee.value = mentee
  selectedMentorForSession.value = null
  showScheduleModal.value = true
}

const openScheduleForMentor = (mentor) => {
  selectedMentorForSession.value = mentor
  selectedMentee.value = null
  showScheduleModal.value = true
}

const submitSession = () => {
  let mentorId, menteeId

  if (authStore.user.role === 'student' && selectedMentorForSession.value) {
    mentorId = selectedMentorForSession.value.id
    menteeId = authStore.user.id
  } else if (authStore.user.role === 'alumni' && myMentorProfile.value) {
    mentorId = myMentorProfile.value.id
    menteeId = selectedMentee.value?.id
  }

  if (!mentorId || !menteeId) {
    alert('Unable to schedule session. Please select a mentor/mentee first.')
    return
  }

  mentoringStore.scheduleSession({
    mentorId,
    menteeId,
    topic: sessionForm.topic,
    date: sessionForm.date,
    meetLink: sessionForm.meetLink,
  })
  showScheduleModal.value = false
  sessionForm.topic = ''
  sessionForm.date = ''
  sessionForm.meetLink = ''
  selectedMentee.value = null
  selectedMentorForSession.value = null
  alert('Session Scheduled!')
}

const handleEndMentorship = (menteeId) => {
  if (confirm('Are you sure you want to end this mentorship?')) {
    mentoringStore.endMentorship(myMentorProfile.value.id, menteeId)
  }
}
</script>
