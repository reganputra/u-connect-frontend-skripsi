<template>
  <div class="max-w-2xl mx-auto space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Jadi Mentor</h1>
        <p class="text-gray-600 mt-1">Bagikan keahlian Anda kepada generasi lulusan berikutnya.</p>
      </div>
      <router-link to="/mentoring">
        <BaseButton variant="secondary">Kembali</BaseButton>
      </router-link>
    </div>

    <!-- Already a mentor guard -->
    <div v-if="alreadyMentor" class="bg-amber-50 border border-amber-200 rounded-lg p-4 flex gap-3">
      <svg
        class="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M12 9v2m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
      <div>
        <p class="text-sm font-medium text-amber-800">Anda sudah terdaftar sebagai mentor.</p>
        <p class="text-sm text-amber-700 mt-1">
          Kelola profil Anda dari
          <router-link to="/mentoring" class="underline font-medium">Dasbor Mentoring</router-link>.
        </p>
      </div>
    </div>

    <BaseCard v-else>
      <template #header>
        <div>
          <h2 class="text-lg font-semibold text-gray-900">Profil Mentor</h2>
          <p class="text-sm text-gray-500 mt-1">
            Keahlian dan pengalaman kerja profil Anda akan otomatis muncul bagi mahasiswa saat
            mereka mencari mentor.
          </p>
        </div>
      </template>

      <form @submit.prevent="submitApplication" class="space-y-6">
        <!-- Quota -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">
            Kuota Mentee <span class="text-red-500">*</span>
          </label>
          <select v-model.number="form.mentor_quota" class="input" required>
            <option value="" disabled>Pilih maksimal mentee</option>
            <option :value="1">1 Mentee</option>
            <option :value="2">2 Mentee</option>
            <option :value="3">3 Mentee</option>
            <option :value="5">5 Mentee</option>
          </select>
          <p class="text-xs text-gray-500 mt-1">
            Berapa banyak mahasiswa yang dapat Anda bimbing secara efektif sekaligus?
          </p>
        </div>

        <!-- Bio -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">
            Bio Mentoring <span class="text-red-500">*</span>
          </label>
          <textarea
            v-model="form.mentor_bio"
            rows="5"
            class="input"
            placeholder="Jelaskan latar belakang Anda, topik apa yang dapat Anda bantu, dan apa yang dapat diharapkan mentee saat bekerja dengan Anda..."
            required
          ></textarea>
          <p class="text-xs text-gray-500 mt-1">
            Bio ini digunakan oleh mesin rekomendasi bersama dengan keahlian dan minat profil Anda.
          </p>
        </div>

        <!-- Error -->
        <div
          v-if="errorMsg"
          class="bg-red-50 border border-red-200 rounded-lg p-3 text-sm text-red-700"
        >
          {{ errorMsg }}
        </div>

        <div class="flex justify-end gap-3 pt-4 border-t border-gray-100">
          <BaseButton type="button" variant="secondary" @click="$router.push('/mentoring')"
            >Batal</BaseButton
          >
          <BaseButton type="submit" variant="primary" :loading="submitting"
            >Daftar sebagai Mentor</BaseButton
          >
        </div>
      </form>
    </BaseCard>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useMentoringStore } from '@/stores/mentoring'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

const router = useRouter()
const mentoringStore = useMentoringStore()

const form = ref({ mentor_bio: '', mentor_quota: '' })
const submitting = ref(false)
const errorMsg = ref('')
const alreadyMentor = ref(false)

onMounted(async () => {
  const profile = await mentoringStore.fetchMentorProfile()
  if (profile && profile.MentorQuota) alreadyMentor.value = true
})

const submitApplication = async () => {
  if (!form.value.mentor_bio.trim() || !form.value.mentor_quota) {
    errorMsg.value = 'Bio dan kuota keduanya diperlukan.'
    return
  }
  submitting.value = true
  errorMsg.value = ''
  try {
    await mentoringStore.registerAsMentor({
      mentor_bio: form.value.mentor_bio.trim(),
      mentor_quota: form.value.mentor_quota,
    })
    router.push('/mentoring')
  } catch (e) {
    errorMsg.value = e.message || 'Pendaftaran gagal. Silakan coba lagi.'
  } finally {
    submitting.value = false
  }
}
</script>
