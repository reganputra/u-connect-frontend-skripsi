<template>
  <div class="space-y-6">
    <div class="bg-white rounded-lg shadow p-6">
      <div class="flex items-center justify-between mb-4">
        <h1 class="text-2xl font-bold">Mentoring Management</h1>
        <router-link to="/admin" class="text-indigo-600 hover:text-indigo-800 text-sm font-medium">
          &larr; Back to Dashboard
        </router-link>
      </div>

      <div class="space-y-4">
        <h2 class="text-lg font-semibold">Student Matching Requests</h2>
        <div v-if="studentRequests.length > 0" class="space-y-4">
          <div v-for="req in studentRequests" :key="req.id" class="border p-4 rounded-lg">
            <h3 class="font-bold">{{ req.studentName }}</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2 text-sm">
              <div>
                <p class="font-semibold">Career Goals:</p>
                <p class="text-gray-600">{{ req.careerGoals }}</p>
              </div>
              <div>
                <p class="font-semibold">Skills to Improve:</p>
                <p class="text-gray-600">{{ req.skillsToImprove }}</p>
              </div>
              <div class="col-span-2">
                <p class="font-semibold">Preferences:</p>
                <p class="text-gray-600">{{ req.preferences || 'None' }}</p>
              </div>
            </div>
            <div class="mt-4 flex justify-end gap-2 text-sm text-gray-500 items-center">
              <span>Status: {{ req.status }}</span>
              <div v-if="req.status === 'pending'" class="flex gap-2">
                <BaseButton size="sm" variant="danger" @click="openRejectModal(req)"
                  >Reject</BaseButton
                >
                <BaseButton size="sm" variant="primary" @click="openMatchModal(req)"
                  >Match with Mentor</BaseButton
                >
              </div>
              <span
                v-if="req.status === 'rejected' && req.rejectionReason"
                class="text-red-600 text-xs"
              >
                Rejected: {{ req.rejectionReason }}
              </span>
            </div>
          </div>
        </div>
        <p v-else class="text-gray-500 italic">No student requests found.</p>
      </div>
    </div>

    <!-- Match Modal -->
    <BaseModal :show="showMatchModal" @close="showMatchModal = false">
      <template #title>Match Student with Mentor</template>
      <div class="space-y-4">
        <p v-if="selectedRequest" class="text-sm text-gray-600">
          Matching <strong>{{ selectedRequest.studentName }}</strong
          ><br />
          <span class="text-xs">Needs: {{ selectedRequest.skillsToImprove }}</span>
        </p>

        <div class="space-y-2 max-h-60 overflow-y-auto">
          <div
            v-for="mentor in availableMentors"
            :key="mentor.id"
            class="p-3 border rounded cursor-pointer hover:bg-gray-50 flex justify-between items-center"
            :class="{ 'border-indigo-500 bg-indigo-50': selectedMentorId === mentor.id }"
            @click="selectedMentorId = mentor.id"
          >
            <div>
              <p class="font-semibold">{{ mentor.name }}</p>
              <p class="text-xs text-gray-500">{{ mentor.jobTitle }} at {{ mentor.company }}</p>
              <p class="text-xs text-indigo-600 truncate max-w-[200px]">
                {{ mentor.expertise.join(', ') }}
              </p>
            </div>
            <div v-if="selectedMentorId === mentor.id" class="text-indigo-600 font-bold">✓</div>
          </div>
        </div>
      </div>
      <template #footer>
        <BaseButton variant="secondary" @click="showMatchModal = false">Cancel</BaseButton>
        <BaseButton variant="primary" :disabled="!selectedMentorId" @click="submitMatch"
          >Confirm Match</BaseButton
        >
      </template>
    </BaseModal>

    <!-- Reject Modal -->
    <BaseModal :show="showRejectModal" @close="showRejectModal = false">
      <template #title>Reject Mentoring Request</template>
      <div class="space-y-4">
        <p v-if="selectedRequest" class="text-sm text-gray-600">
          Rejecting request from <strong>{{ selectedRequest.studentName }}</strong>
        </p>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Reason for Rejection</label>
          <textarea
            v-model="rejectionReason"
            rows="4"
            class="input"
            placeholder="Explain why this request cannot be matched (e.g., no suitable mentors available, requirements don't match current mentors, etc.)"
            required
          ></textarea>
        </div>
      </div>
      <template #footer>
        <BaseButton variant="secondary" @click="showRejectModal = false">Cancel</BaseButton>
        <BaseButton variant="danger" @click="submitReject">Confirm Reject</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useMentoringStore } from '@/stores/mentoring'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseModal from '@/components/ui/BaseModal.vue'

const mentoringStore = useMentoringStore()

const showMatchModal = ref(false)
const showRejectModal = ref(false)
const selectedRequest = ref(null)
const selectedMentorId = ref(null)
const rejectionReason = ref('')

const studentRequests = computed(() => {
  return mentoringStore.adminMentorshipRequests
})

const availableMentors = computed(() => {
  return mentoringStore.mentors.filter((m) => m.status === 'approved')
})

const openMatchModal = (request) => {
  selectedRequest.value = request
  selectedMentorId.value = null
  showMatchModal.value = true
}

const openRejectModal = (request) => {
  selectedRequest.value = request
  rejectionReason.value = ''
  showRejectModal.value = true
}

const submitMatch = () => {
  if (selectedRequest.value && selectedMentorId.value) {
    mentoringStore.matchStudentWithMentor(selectedRequest.value.id, selectedMentorId.value)
    alert('Student matched successfully!')
    showMatchModal.value = false
  }
}

const submitReject = () => {
  if (selectedRequest.value && rejectionReason.value.trim()) {
    mentoringStore.rejectAdminRequest(selectedRequest.value.id, rejectionReason.value)
    alert('Request rejected. Student will be notified.')
    showRejectModal.value = false
  } else {
    alert('Please provide a reason for rejection')
  }
}
</script>
