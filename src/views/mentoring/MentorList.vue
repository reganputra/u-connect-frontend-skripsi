<template>
  <div class="space-y-6">
    <h1 class="text-3xl font-bold text-gray-900">Find a Mentor</h1>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <BaseCard v-for="mentor in mentoringStore.mentors" :key="mentor.id">
        <div class="text-center mb-4">
          <div
            class="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-3"
          >
            {{ mentor.name.charAt(0) }}
          </div>
          <h3 class="text-xl font-semibold text-gray-900">{{ mentor.name }}</h3>
          <p class="text-gray-600">{{ mentor.jobTitle }}</p>
          <p class="text-sm text-gray-500">{{ mentor.company }}</p>
        </div>

        <p v-if="mentor.bio" class="text-gray-700 text-sm mb-4">{{ mentor.bio }}</p>

        <div class="mb-4">
          <p class="text-sm font-medium text-gray-700 mb-2">Skills & Expertise</p>
          <div class="flex flex-wrap gap-2">
            <span v-for="skill in mentor.skills" :key="skill" class="badge badge-primary text-xs">
              {{ skill }}
            </span>
          </div>
        </div>

        <BaseButton
          variant="primary"
          class="w-full"
          :disabled="!mentor.availability"
          @click="requestMentoring(mentor)"
        >
          {{ mentor.availability ? 'Request Mentoring' : 'Not Available' }}
        </BaseButton>
      </BaseCard>
    </div>

    <!-- Request Modal -->
    <BaseModal :show="showRequestModal" @close="showRequestModal = false">
      <template #title>Request Mentoring Session</template>
      <div v-if="selectedMentor">
        <p class="text-gray-700 mb-4">Send a mentoring request to {{ selectedMentor.name }}</p>
        <textarea
          v-model="requestMessage"
          rows="4"
          class="input mb-4"
          placeholder="Tell them why you'd like their mentorship and what you hope to learn..."
        ></textarea>
      </div>
      <template #footer>
        <BaseButton variant="secondary" @click="showRequestModal = false">Cancel</BaseButton>
        <BaseButton variant="primary" @click="submitRequest" :disabled="loading">
          <LoadingSpinner v-if="loading" class="w-5 h-5" />
          <span v-else>Send Request</span>
        </BaseButton>
      </template>
    </BaseModal>

    <!-- Success Modal -->
    <BaseModal :show="showSuccess" @close="showSuccess = false">
      <template #title>Request Sent!</template>
      <p class="text-gray-700">
        Your mentoring request has been sent. The mentor will review it and get back to you soon.
      </p>
      <template #footer>
        <BaseButton variant="primary" @click="showSuccess = false">OK</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useMentoringStore } from '@/stores/mentoring'
import { useAuthStore } from '@/stores/auth'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'

const mentoringStore = useMentoringStore()
const authStore = useAuthStore()

const showRequestModal = ref(false)
const showSuccess = ref(false)
const selectedMentor = ref(null)
const requestMessage = ref('')
const loading = ref(false)

const requestMentoring = (mentor) => {
  selectedMentor.value = mentor
  showRequestModal.value = true
}

const submitRequest = async () => {
  loading.value = true
  try {
    await mentoringStore.requestMentoring(selectedMentor.value.id, {
      userId: authStore.user.id,
      userName: authStore.user.name,
      message: requestMessage.value,
    })
    showRequestModal.value = false
    showSuccess.value = true
    requestMessage.value = ''
  } finally {
    loading.value = false
  }
}
</script>
