<template>
  <div class="max-w-2xl mx-auto space-y-6">
    <div class="bg-gradient-to-r from-teal-500 to-emerald-600 rounded-xl p-8 text-white">
      <h1 class="text-3xl font-bold mb-2">Request a Mentor</h1>
      <p class="text-teal-100">
        Tell us about your goals, and we'll match you with the perfect mentor.
      </p>
    </div>

    <BaseCard>
      <form @submit.prevent="submitRequest" class="space-y-6">
        <div>
          <label class="label">Career Goals</label>
          <textarea
            v-model="form.careerGoals"
            class="input h-32"
            placeholder="Describe your long-term career aspirations..."
            required
          ></textarea>
        </div>

        <div>
          <label class="label">Areas of Interest</label>
          <input
            v-model="form.interests"
            type="text"
            class="input"
            placeholder="e.g. Frontend Development, Data Science, Product Management"
            required
          />
          <p class="text-xs text-gray-500 mt-1">Separate with commas</p>
        </div>

        <div>
          <label class="label">Specific Skills to Improve</label>
          <textarea
            v-model="form.skillsToImprove"
            class="input h-24"
            placeholder="e.g. React, Python, Leadership, Negotiation"
            required
          ></textarea>
        </div>

        <div>
          <label class="label">Preferences for Mentor</label>
          <textarea
            v-model="form.preferences"
            class="input h-24"
            placeholder="Any specific company, industry, or background you prefer?"
          ></textarea>
        </div>

        <div class="flex justify-end gap-3 pt-4 border-t border-gray-100">
          <router-link to="/mentoring">
            <BaseButton variant="secondary">Cancel</BaseButton>
          </router-link>
          <BaseButton type="submit" variant="primary" :disabled="isSubmitting">
            {{ isSubmitting ? 'Submitting...' : 'Submit Request' }}
          </BaseButton>
        </div>
      </form>
    </BaseCard>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useMentoringStore } from '@/stores/mentoring'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

const router = useRouter()
const authStore = useAuthStore()
const mentoringStore = useMentoringStore()

const isSubmitting = ref(false)
const form = reactive({
  careerGoals: '',
  interests: '',
  skillsToImprove: '',
  preferences: '',
})

const submitRequest = async () => {
  isSubmitting.value = true

  // Create the request via store
  mentoringStore.submitAdminMentorshipRequest({
    studentId: authStore.user.id,
    studentName: authStore.user.name,
    ...form,
    interests: form.interests
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s),
  })

  // Simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 800))

  alert('Your request has been submitted! Our team will find a match for you.')
  router.push('/mentoring')
}
</script>
