<template>
  <div class="max-w-4xl mx-auto space-y-6">
    <div class="flex items-center justify-between mb-4">
      <router-link
        to="/mentoring/find"
        class="text-indigo-600 hover:text-indigo-800 font-medium text-sm flex items-center gap-1"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M10 19l-7-7m0 0l7-7m-7 7h18"
          />
        </svg>
        Kembali ke Mentor
      </router-link>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="text-center py-12">
      <p class="text-gray-500">Memuat profil mentor...</p>
    </div>

    <!-- Not Found State -->
    <div
      v-else-if="!mentor"
      class="text-center py-12 bg-white rounded-xl shadow-sm border border-gray-200"
    >
      <h2 class="text-2xl font-bold text-gray-900 mb-2">Mentor Tidak Ditemukan</h2>
      <p class="text-gray-600 mb-6">Mentor yang Anda cari tidak ada atau tidak lagi terdaftar.</p>
      <router-link to="/mentoring/find">
        <BaseButton variant="primary">Lihat Mentor Tersedia</BaseButton>
      </router-link>
    </div>

    <!-- Profile Content -->
    <div v-else class="space-y-6">
      <BaseCard>
        <div class="flex flex-col md:flex-row gap-6">
          <div class="flex-shrink-0">
            <img
              v-if="getMentorPic(mentor)"
              :src="getMentorPic(mentor)"
              :alt="getMentorName(mentor)"
              class="w-32 h-32 rounded-full object-cover border-4 border-white shadow-md"
            />
            <div
              v-else
              class="w-32 h-32 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-4xl font-bold shadow-md border-4 border-white"
            >
              {{ getMentorName(mentor).charAt(0) }}
            </div>
          </div>
          <div class="flex-1">
            <div class="flex justify-between items-start">
              <div>
                <h1 class="text-3xl font-bold text-gray-900 mb-1">{{ getMentorName(mentor) }}</h1>
                <p class="text-lg text-gray-600 mb-2">
                  {{ getMentorPosition(mentor) }}
                  <span v-if="getMentorCompany(mentor)">at {{ getMentorCompany(mentor) }}</span>
                </p>
                <div class="flex gap-3 mb-4">
                  <!-- LinkedIn Link -->
                  <a
                    v-if="mentor.LinkedinURL || mentor.linkedin_url || mentor.linkedIn"
                    :href="mentor.LinkedinURL || mentor.linkedin_url || mentor.linkedIn"
                    target="_blank"
                    class="inline-flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-800 transition-colors font-medium"
                  >
                    <svg class="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.779-1.75-1.75s.784-1.75 1.75-1.75 1.75.779 1.75 1.75-.784 1.75-1.75 1.75zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                    </svg>
                    Tinjau LinkedIn
                  </a>
                  <!-- GitHub Link -->
                  <a
                    v-if="mentor.GithubURL || mentor.github_url || mentor.github"
                    :href="mentor.GithubURL || mentor.github_url || mentor.github"
                    target="_blank"
                    class="inline-flex items-center gap-1.5 text-sm text-gray-700 hover:text-gray-900 transition-colors font-medium"
                  >
                    <svg class="w-4 h-4 fill-current" viewBox="0 0 24 24">
                      <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                    </svg>
                    Tinjau GitHub
                  </a>
                </div>
              </div>
              <div class="text-right">
                <span
                  class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium bg-purple-100 text-purple-800 border border-purple-200"
                >
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                    />
                  </svg>
                  Mentor
                </span>
              </div>
            </div>

            <!-- Skills & Interests -->
            <div class="mt-4 space-y-3">
              <div v-if="getMentorSkills(mentor)" class="flex flex-wrap gap-2">
                <span
                  v-for="skill in getMentorSkills(mentor).split(',')"
                  :key="skill"
                  class="badge badge-primary text-xs"
                  >{{ skill.trim() }}</span
                >
              </div>
              <div v-if="getMentorInterests(mentor)" class="flex flex-wrap gap-2">
                <span
                  v-for="interest in getMentorInterests(mentor).split(',')"
                  :key="interest"
                  class="px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 border border-gray-200"
                  >{{ interest.trim() }}</span
                >
              </div>
            </div>

            <!-- Action Button -->
            <div class="mt-6">
              <div v-if="authStore.user?.role !== 'student'">
                <p class="text-sm text-gray-500 italic">
                  Hanya mahasiswa yang dapat meminta mentoring.
                </p>
              </div>
              <div v-else>
                <BaseButton v-if="isMyApprovedMentor" variant="secondary" disabled
                  >Sudah menjadi mentor Anda</BaseButton
                >
                <BaseButton v-else-if="hasPendingRequest" variant="secondary" disabled
                  >Permintaan Terkirim</BaseButton
                >
                <BaseButton v-else variant="primary" @click="showRequestModal = true"
                  >Minta Mentoring</BaseButton
                >
              </div>
            </div>
          </div>
        </div>
      </BaseCard>

      <BaseCard>
        <template #header><h2 class="text-xl font-bold">Tentang Saya sebagai Mentor</h2></template>
        <p class="text-gray-700 whitespace-pre-wrap leading-relaxed">
          {{
            mentor.MentorDescription || mentor.mentor_bio || 'Tidak ada deskripsi yang disediakan.'
          }}
        </p>
      </BaseCard>

      <BaseCard v-if="mentor.Experiences?.length > 0 || mentor.experiences?.length > 0">
        <template #header><h2 class="text-xl font-bold">Pengalaman</h2></template>
        <div class="space-y-6">
          <div
            v-for="exp in mentor.Experiences || mentor.experiences"
            :key="exp.ID || exp.id"
            class="relative pl-6 border-l-2 border-gray-200 pb-2 last:pb-0"
          >
            <div
              class="absolute w-3 h-3 bg-purple-500 rounded-full -left-[7px] top-1.5 border-2 border-white"
            ></div>
            <h3 class="font-semibold text-gray-900">{{ exp.JobTitle || exp.job_title }}</h3>
            <p class="text-sm text-indigo-600 font-medium mb-1">
              {{ exp.CompanyName || exp.company_name }}
            </p>
            <p class="text-xs text-gray-500 mb-2">
              {{
                new Date(exp.StartDate || exp.start_date).toLocaleDateString(undefined, {
                  month: 'short',
                  year: 'numeric',
                })
              }}
              -
              {{
                exp.EndDate || exp.end_date
                  ? new Date(exp.EndDate || exp.end_date).toLocaleDateString(undefined, {
                      month: 'short',
                      year: 'numeric',
                    })
                  : 'Sekarang'
              }}
            </p>
            <p v-if="exp.Description || exp.description" class="text-sm text-gray-700">
              {{ exp.Description || exp.description }}
            </p>
          </div>
        </div>
      </BaseCard>
    </div>

    <!-- Request Modal -->
    <BaseModal v-model="showRequestModal">
      <template #title>Minta Mentoring dari {{ getMentorName(mentor) }}</template>
      <div class="space-y-4">
        <p class="text-gray-600 text-sm">
          Perkenalkan diri Anda dan jelaskan mengapa Anda ingin dibimbing.
        </p>
        <textarea
          v-model="requestMessage"
          rows="5"
          class="input"
          placeholder="Halo! Saya mahasiswa jurusan..."
        ></textarea>
      </div>
      <template #actions>
        <BaseButton variant="secondary" @click="showRequestModal = false">Batal</BaseButton>
        <BaseButton variant="primary" @click="submitRequest" :loading="requesting"
          >Kirim Permintaan</BaseButton
        >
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

const getMentorName = (m) => m?.User?.Name || m?.user?.name || m?.name || 'Unknown Mentor'
const getMentorPic = (m) =>
  m?.ProfilePicture ||
  m?.profile_picture ||
  m?.User?.ProfilePicture ||
  m?.user?.profile_picture ||
  ''
const getMentorPosition = (m) => m?.Position || m?.position || 'Mentor'
const getMentorCompany = (m) => m?.CompanyName || m?.company_name || ''
const getMentorSkills = (m) => m?.Skills || m?.skills || ''
const getMentorInterests = (m) => m?.Interests || m?.interests || ''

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
  const mentorId = mentor.value?.UserID || mentor.value?.user_id
  return mentoringStore.myRequests.some(
    (r) => (r.MentorID == mentorId || r.mentor_id == mentorId) && r.Status === 'approved',
  )
})

const hasPendingRequest = computed(() => {
  const mentorId = mentor.value?.UserID || mentor.value?.user_id
  return mentoringStore.myRequests.some(
    (r) => (r.MentorID == mentorId || r.mentor_id == mentorId) && r.Status === 'pending',
  )
})

const submitRequest = async () => {
  requesting.value = true
  try {
    const mentorId = mentor.value?.UserID || mentor.value?.user_id
    await mentoringStore.requestMentoring(mentorId, { message: requestMessage.value })
    showRequestModal.value = false
    alert('Permintaan berhasil dikirim!')
  } catch (e) {
    if (e.message?.includes('409') || e.status === 409) {
      alert('Anda sudah memiliki permintaan aktif dengan mentor ini.')
    } else {
      alert(e.message || 'Gagal mengirim permintaan')
    }
  } finally {
    requesting.value = false
  }
}
</script>
