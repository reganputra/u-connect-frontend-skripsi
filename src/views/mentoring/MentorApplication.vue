<template>
  <div class="max-w-2xl mx-auto space-y-6">
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold text-gray-900">Mentor Application</h1>
      <router-link to="/mentoring">
        <BaseButton variant="secondary">Back to Dashboard</BaseButton>
      </router-link>
    </div>

    <BaseCard>
      <template #header>
        <p class="text-sm text-gray-600">
          Your profile information (job title, company, skills) will be automatically used for your
          mentor profile.
        </p>
      </template>
      <form @submit.prevent="submitApplication" class="space-y-6">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Max Mentees</label>
          <select v-model.number="form.maxMentees" class="input" required>
            <option value="1">1 Mentee</option>
            <option value="2">2 Mentees</option>
            <option value="3">3 Mentees</option>
            <option value="5">5 Mentees</option>
          </select>
          <p class="text-xs text-gray-500 mt-1">How many students can you effectively mentor?</p>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Mentoring Bio</label>
          <textarea
            v-model="form.bio"
            rows="4"
            class="input"
            placeholder="Describe your mentoring approach, what you can help with, and what mentees can expect from working with you..."
            required
          ></textarea>
          <p class="text-xs text-gray-500 mt-1">
            This will be shown to students when they browse mentors
          </p>
        </div>

        <div class="flex justify-end gap-3 pt-4 border-t border-gray-100">
          <BaseButton type="button" variant="secondary" @click="$router.push('/mentoring')"
            >Cancel</BaseButton
          >
          <BaseButton type="submit" variant="primary">Submit Application</BaseButton>
        </div>
      </form>
    </BaseCard>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useMentoringStore } from '@/stores/mentoring'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

const router = useRouter()
const authStore = useAuthStore()
const mentoringStore = useMentoringStore()

const form = ref({
  maxMentees: 2,
  bio: '',
})

const submitApplication = () => {
  // Pull data from user profile automatically
  mentoringStore.applyToBecomeMentor({
    userId: authStore.user.id,
    name: authStore.user.name,
    jobTitle: authStore.user.jobTitle || authStore.user.currentPosition || 'Not specified',
    company: authStore.user.company || authStore.user.currentEmployer || 'Not specified',
    maxMentees: form.value.maxMentees,
    expertise: authStore.user.skills || [], // Use skills from profile
    bio: form.value.bio,
  })
  alert('Application submitted successfully! You are now a mentor.')
  router.push('/mentoring')
}
</script>
