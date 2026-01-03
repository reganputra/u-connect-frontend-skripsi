<template>
  <div class="max-w-2xl mx-auto space-y-6">
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold text-gray-900">Mentor Application</h1>
      <router-link to="/mentoring">
        <BaseButton variant="secondary">Back to Dashboard</BaseButton>
      </router-link>
    </div>

    <BaseCard>
      <form @submit.prevent="submitApplication" class="space-y-6">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Job Title</label>
          <input v-model="form.jobTitle" type="text" class="input" required />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Company</label>
          <input v-model="form.company" type="text" class="input" required />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Max Mentees</label>
          <select v-model.number="form.maxMentees" class="input">
            <option value="1">1 Mentee</option>
            <option value="2">2 Mentees</option>
            <option value="3">3 Mentees</option>
            <option value="5">5 Mentees</option>
          </select>
          <p class="text-xs text-gray-500 mt-1">How many students can you effectively mentor?</p>
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1"
            >Areas of Expertise (comma-separated)</label
          >
          <input
            v-model="form.expertiseInput"
            type="text"
            class="input"
            placeholder="e.g. Frontend Development, Career Coaching, Python"
            required
          />
        </div>

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Bio</label>
          <textarea
            v-model="form.bio"
            rows="4"
            class="input"
            placeholder="Briefly describe your experience and mentoring style..."
            required
          ></textarea>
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
  jobTitle: authStore.user?.jobTitle || '',
  company: authStore.user?.company || '',
  maxMentees: 2,
  expertiseInput: '',
  bio: '',
})

const submitApplication = () => {
  mentoringStore.applyToBecomeMentor({
    userId: authStore.user.id,
    name: authStore.user.name,
    jobTitle: form.value.jobTitle,
    company: form.value.company,
    maxMentees: form.value.maxMentees,
    expertise: form.value.expertiseInput
      .split(',')
      .map((s) => s.trim())
      .filter((s) => s),
    bio: form.value.bio,
  })
  alert('Application submitted successfully! You are now a mentor.')
  router.push('/mentoring')
}
</script>
