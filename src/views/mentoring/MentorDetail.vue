<template>
  <div class="max-w-4xl mx-auto space-y-6">
    <div class="flex items-center justify-between mb-4">
      <router-link to="/mentoring/find" class="text-indigo-600 hover:text-indigo-800 font-medium text-sm flex items-center gap-1">
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/></svg>
        Back to Mentors
      </router-link>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="text-center py-12">
      <p class="text-gray-500">Loading mentor profile...</p>
    </div>

    <!-- Not Found State -->
    <div v-else-if="!mentor" class="text-center py-12 bg-white rounded-xl shadow-sm border border-gray-200">
      <h2 class="text-2xl font-bold text-gray-900 mb-2">Mentor Not Found</h2>
      <p class="text-gray-600 mb-6">The mentor you're looking for doesn't exist or is no longer registered.</p>
      <router-link to="/mentoring/find">
        <BaseButton variant="primary">Browse Available Mentors</BaseButton>
      </router-link>
    </div>

    <!-- Profile Content -->
    <div v-else class="space-y-6">
      <BaseCard>
        <div class="flex flex-col md:flex-row gap-6">
          <div class="flex-shrink-0">
            <img v-if="mentor.User?.ProfilePicture" :src="mentor.User.ProfilePicture" :alt="mentor.User.Name" class="w-32 h-32 rounded-full object-cover border-4 border-gray-100" />
            <div v-else class="w-32 h-32 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-4xl font-bold">
              {{ mentor.User?.Name?.charAt(0) || 'M' }}
            </div>
          </div>
          <div class="flex-1">
            <div class="flex justify-between items-start">
              <div>
                <h1 class="text-3xl font-bold text-gray-900 mb-1">{{ mentor.User?.Name }}</h1>
                <p class="text-lg text-gray-600 mb-2">
                  {{ mentor.Position }} <span v-if="mentor.CompanyName">at {{ mentor.CompanyName }}</span>
                </p>
              </div>
              <div class="text-right">
                <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium bg-purple-100 text-purple-800 border border-purple-200">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"/></svg>
                  Mentor
                </span>
              </div>
            </div>

            <!-- Skills & Interests -->
            <div class="mt-4 space-y-3">
              <div v-if="mentor.Skills" class="flex flex-wrap gap-2">
                <span v-for="skill in mentor.Skills.split(',')" :key="skill" class="badge badge-primary text-xs">{{ skill.trim() }}</span>
              </div>
              <div v-if="mentor.Interests" class="flex flex-wrap gap-2">
                <span v-for="interest in mentor.Interests.split(',')" :key="interest" class="px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 border border-gray-200">{{ interest.trim() }}</span>
              </div>
            </div>

            <!-- Action Button -->
            <div class="mt-6">
              <div v-if="authStore.user?.role !== 'student'">
                 <p class="text-sm text-gray-500 italic">Only students can request mentoring.</p>
              </div>
              <div v-else>
                <BaseButton v-if="isMyApprovedMentor" variant="secondary" disabled>Already your mentor</BaseButton>
                <BaseButton v-else-if="hasPendingRequest" variant="secondary" disabled>Request Sent</BaseButton>
                <BaseButton v-else variant="primary" @click="showRequestModal = true">Request Mentorship</BaseButton>
              </div>
            </div>
          </div>
        </div>
      </BaseCard>

      <BaseCard>
        <template #header><h2 class="text-xl font-bold">About Me as a Mentor</h2></template>
        <p class="text-gray-700 whitespace-pre-wrap leading-relaxed">{{ mentor.MentorDescription || 'No description provided.' }}</p>
      </BaseCard>

      <BaseCard v-if="mentor.Experiences?.length > 0">
        <template #header><h2 class="text-xl font-bold">Experience</h2></template>
        <div class="space-y-6">
          <div v-for="exp in mentor.Experiences" :key="exp.ID" class="relative pl-6 border-l-2 border-gray-200 pb-2 last:pb-0">
            <div class="absolute w-3 h-3 bg-purple-500 rounded-full -left-[7px] top-1.5 border-2 border-white"></div>
            <h3 class="font-semibold text-gray-900">{{ exp.JobTitle }}</h3>
            <p class="text-sm text-indigo-600 font-medium mb-1">{{ exp.CompanyName }}</p>
            <p class="text-xs text-gray-500 mb-2">
              {{ new Date(exp.StartDate).toLocaleDateString(undefined, {month: 'short', year: 'numeric'}) }} -
              {{ exp.EndDate ? new Date(exp.EndDate).toLocaleDateString(undefined, {month: 'short', year: 'numeric'}) : 'Present' }}
            </p>
            <p v-if="exp.Description" class="text-sm text-gray-700">{{ exp.Description }}</p>
          </div>
        </div>
      </BaseCard>
    </div>

    <!-- Request Modal -->
    <BaseModal v-model="showRequestModal">
      <template #title>Request Mentorship from {{ mentor?.User?.Name }}</template>
      <div class="space-y-4">
        <p class="text-gray-600 text-sm">
          Introduce yourself and explain why you'd like to be mentored.
        </p>
        <textarea
          v-model="requestMessage"
          rows="5"
          class="input"
          placeholder="Hello! I'm a student majoring in..."
        ></textarea>
      </div>
      <template #actions>
        <BaseButton variant="secondary" @click="showRequestModal = false">Cancel</BaseButton>
        <BaseButton variant="primary" @click="submitRequest" :loading="requesting">Send Request</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useMentoringStore } from '@/stores/mentoring'
import { useAuthStore } from '@/stores/auth'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseModal from '@/components/ui/BaseModal.vue'

const route = useRoute()
const router = useRouter()
const mentoringStore = useMentoringStore()
const authStore = useAuthStore()

const mentor = ref(null)
const loading = ref(true)

const showRequestModal = ref(false)
const requestMessage = ref('')
const requesting = ref(false)

onMounted(async () => {
  loading.value = true
  const id = route.params.id
  mentor.value = await mentoringStore.fetchMentorDetail(id)
  if (authStore.user?.role === 'student') {
    await mentoringStore.fetchMyRequests()
  }
  loading.value = false
})

const isMyApprovedMentor = computed(() => {
  return mentoringStore.myRequests.some(r => r.MentorID == mentor.value?.UserID && r.Status === 'approved')
})

const hasPendingRequest = computed(() => {
  return mentoringStore.myRequests.some(r => r.MentorID == mentor.value?.UserID && r.Status === 'pending')
})

const submitRequest = async () => {
  requesting.value = true
  try {
    await mentoringStore.requestMentoring(mentor.value.UserID, { message: requestMessage.value })
    showRequestModal.value = false
    alert('Request sent successfully!')
  } catch (e) {
    if (e.message?.includes('409') || e.status === 409) {
      alert('You already have an active request with this mentor.')
    } else {
      alert(e.message || 'Failed to send request')
    }
  } finally {
    requesting.value = false
  }
}
</script>
