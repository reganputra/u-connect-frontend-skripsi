<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold text-gray-900">Find a Mentor</h1>
      <router-link to="/mentoring">
        <BaseButton variant="secondary">Back to Dashboard</BaseButton>
      </router-link>
    </div>

    <!-- Filters -->
    <BaseCard>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1"
            >Search by Name or Company</label
          >
          <input
            v-model="searchQuery"
            type="text"
            class="input"
            placeholder="e.g. Jane Doe, Tech Corp"
          />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Expertise</label>
          <select v-model="selectedExpertise" class="input">
            <option value="">All Expertise</option>
            <option value="Frontend">Frontend</option>
            <option value="Backend">Backend</option>
            <option value="Data Science">Data Science</option>
            <option value="Career Advice">Career Advice</option>
          </select>
        </div>
      </div>
    </BaseCard>

    <!-- Mentors Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <BaseCard v-for="mentor in filteredMentors" :key="mentor.id" class="flex flex-col">
        <div class="flex-1 text-center">
          <div
            class="w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4"
          >
            {{ mentor.name.charAt(0) }}
          </div>
          <h3 class="text-lg font-semibold text-gray-900">{{ mentor.name }}</h3>
          <p class="text-sm text-gray-600 mb-2">{{ mentor.jobTitle }} at {{ mentor.company }}</p>

          <div class="flex flex-wrap justify-center gap-2 mb-4">
            <span
              v-for="skill in mentor.expertise"
              :key="skill"
              class="badge badge-primary text-xs"
              >{{ skill }}</span
            >
          </div>

          <p class="text-gray-600 text-sm mb-4 line-clamp-3">{{ mentor.bio }}</p>
        </div>

        <div class="border-t border-gray-100 pt-4 mt-auto">
          <BaseButton
            variant="primary"
            class="w-full"
            :disabled="mentor.currentMentees.length >= mentor.maxMentees"
            @click="openRequestModal(mentor)"
          >
            {{
              mentor.currentMentees.length >= mentor.maxMentees
                ? 'Fully Booked'
                : 'Request Mentorship'
            }}
          </BaseButton>
        </div>
      </BaseCard>
    </div>

    <!-- Request Modal -->
    <BaseModal :show="showRequestModal" @close="showRequestModal = false">
      <template #title>Request Mentorship from {{ selectedMentor?.name }}</template>
      <div class="space-y-4">
        <p class="text-gray-600 text-sm">
          Introduce yourself and explain why you'd like to be mentored by
          {{ selectedMentor?.name }}.
        </p>
        <textarea
          v-model="requestMessage"
          rows="5"
          class="input"
          placeholder="Hello, I'm a final student majoring in..."
        ></textarea>
      </div>
      <template #footer>
        <BaseButton variant="secondary" @click="showRequestModal = false">Cancel</BaseButton>
        <BaseButton variant="primary" :disabled="!requestMessage" @click="submitRequest"
          >Send Request</BaseButton
        >
      </template>
    </BaseModal>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useMentoringStore } from '@/stores/mentoring'
import { useAuthStore } from '@/stores/auth'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseModal from '@/components/ui/BaseModal.vue'

const router = useRouter()
const mentoringStore = useMentoringStore()
const authStore = useAuthStore()

const searchQuery = ref('')
const selectedExpertise = ref('')
const showRequestModal = ref(false)
const selectedMentor = ref(null)
const requestMessage = ref('')

const filteredMentors = computed(() => {
  return mentoringStore.mentors.filter((mentor) => {
    const matchName =
      mentor.name.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
      mentor.company.toLowerCase().includes(searchQuery.value.toLowerCase())
    const matchExpertise =
      !selectedExpertise.value || mentor.expertise.includes(selectedExpertise.value)
    return matchName && matchExpertise && mentor.status === 'approved'
  })
})

const openRequestModal = (mentor) => {
  selectedMentor.value = mentor
  requestMessage.value = ''
  showRequestModal.value = true
}

const submitRequest = () => {
  mentoringStore.requestMentorship({
    mentorId: selectedMentor.value.id,
    menteeId: authStore.user.id,
    menteeName: authStore.user.name,
    message: requestMessage.value,
  })
  showRequestModal.value = false
  router.push('/mentoring')
}
</script>
