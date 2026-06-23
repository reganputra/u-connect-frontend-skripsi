<template>
  <div class="space-y-8">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold text-gray-900">Cari Mentor</h1>
        <p class="text-gray-600 mt-1">
          Dapatkan rekomendasi atau telusuri semua mentor yang tersedia.
        </p>
      </div>
      <router-link to="/mentoring">
        <BaseButton variant="secondary">Kembali ke Dasbor</BaseButton>
      </router-link>
    </div>

    <!-- Nudge if no skills/interests -->
    <div
      v-if="authStore.user?.role === 'student' && !hasProfileSkills"
      class="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-center justify-between"
    >
      <div class="flex gap-3">
        <svg
          class="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        <div>
          <p class="text-sm font-medium text-blue-800">Tingkatkan rekomendasi Anda</p>
          <p class="text-sm text-blue-700 mt-1">
            Tambahkan keahlian dan minat ke profil Anda untuk mendapatkan kecocokan mentor yang
            dipersonalisasi.
          </p>
        </div>
      </div>
      <router-link to="/profile/edit">
        <BaseButton variant="secondary" size="sm">Edit Profil</BaseButton>
      </router-link>
    </div>

    <!-- ⭐ CBF Recommendations Section -->
    <section>
      <div class="flex items-center gap-2 mb-4">
        <h2 class="text-xl font-bold text-gray-900">Rekomendasi untuk Anda</h2>
        <span
          class="bg-purple-100 text-purple-800 text-xs font-semibold px-2.5 py-0.5 rounded-full border border-purple-200"
          >Diperkuat Metode CBF</span
        >
      </div>

      <BaseCard class="mb-6">
        <div class="flex flex-col md:flex-row gap-4">
          <div class="flex-1">
            <label class="block text-sm font-medium text-gray-700 mb-1"
              >Mencari keahlian spesifik?</label
            >
            <form @submit.prevent="fetchRecommendations" class="relative">
              <input
                v-model="cbfQuery"
                type="text"
                class="input pl-10 pr-24"
                placeholder="mis. 'mentor dengan 3 tahun pengalaman di Data Science, keahlian di Go dan Cloud'"
              />
              <svg
                class="w-5 h-5 text-gray-400 absolute left-3 top-2.5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
              <button
                type="submit"
                class="absolute right-1.5 top-1.5 bottom-1.5 px-3 bg-purple-600 hover:bg-purple-700 text-white text-xs font-medium rounded-md transition-colors flex items-center justify-center min-w-[70px]"
              >
                <span
                  v-if="loadingCbf"
                  class="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"
                ></span>
                <span v-else>Cari</span>
              </button>
            </form>
            <p class="text-xs text-gray-500 mt-2">
              Mesin kami mem-parsing kata kunci, min-pengalaman (mis. '5 tahun'), dan niat industri.
              <span v-if="!cbfQuery">Menggunakan keahlian profil Anda sebagai fallback.</span>
            </p>
          </div>
        </div>
      </BaseCard>

      <div v-if="loadingCbf" class="text-center py-8">
        <div
          class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"
        ></div>
        <p class="text-sm text-gray-500 mt-2">Mencari kecocokan terbaik...</p>
      </div>

      <div
        v-else-if="mentoringStore.recommendations.length > 0"
        class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        <BaseCard
          v-for="mentor in mentoringStore.recommendations"
          :key="mentor.user_id"
          class="flex flex-col relative cursor-pointer hover:shadow-md transition-all"
          @click="$router.push(`/mentoring/mentors/${mentor.user_id}`)"
        >
          <!-- Score Badge & Tooltip -->
          <div class="absolute top-4 right-4 z-10 flex flex-col items-end group">
            <div class="cursor-help badge" :class="scoreBadgeClass(mentor.similarity_score)">
              {{ (mentor.similarity_score * 100).toFixed(0) }}% Kecocokan
            </div>
            <!-- Tooltip -->
            <div
              class="invisible group-hover:visible absolute top-full right-0 mt-2 w-64 bg-white border border-gray-200 rounded-lg shadow-xl p-3 text-xs z-20"
            >
              <p class="font-bold text-gray-900 mb-2 border-b pb-1">Rincian Skor</p>
              <div class="space-y-1 mb-2">
                <div class="flex justify-between">
                  <span class="text-gray-600">Kesamaan Teks:</span>
                  <span class="font-medium">{{
                    mentor.score_breakdown?.text_similarity?.toFixed(2) || '0.00'
                  }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-600">Tumpang Tindih Kata Kunci:</span>
                  <span class="font-medium">{{
                    mentor.score_breakdown?.keyword_overlap?.toFixed(2) || '0.00'
                  }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-600">Kecocokan Pengalaman:</span>
                  <span class="font-medium">{{ mentor.score_breakdown?.experience_fit || 0 }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-600">Kecocokan Industri:</span>
                  <span class="font-medium">{{ mentor.score_breakdown?.industry_fit || 0 }}</span>
                </div>
              </div>
              <div v-if="mentor.matched_keywords?.length > 0">
                <p class="text-gray-600 mb-1">Kata Kunci Cocok:</p>
                <div class="flex flex-wrap gap-1">
                  <span
                    v-for="kw in mentor.matched_keywords"
                    :key="kw"
                    class="px-1.5 py-0.5 bg-green-100 text-green-800 rounded font-medium"
                    >{{ kw }}</span
                  >
                </div>
              </div>
            </div>
          </div>

          <div class="flex-1 text-center mt-2">
            <div
              class="w-20 h-20 bg-gradient-to-br from-blue-500 to-blue-500 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4"
            >
              {{ mentor.name?.charAt(0) || 'M' }}
            </div>
            <h3 class="text-lg font-semibold text-gray-900">{{ mentor.name }}</h3>
            <p class="text-sm text-gray-600 mb-2">
              {{ mentor.position }}
              <span v-if="mentor.company_name">at {{ mentor.company_name }}</span>
            </p>

            <div class="flex flex-wrap justify-center gap-2 mb-4">
              <span
                v-for="skill in mentor.skills ? mentor.skills.split(',').slice(0, 3) : []"
                :key="skill"
                class="badge badge-primary text-xs"
                >{{ skill.trim() }}</span
              >
              <span
                v-if="mentor.skills && mentor.skills.split(',').length > 3"
                class="text-xs text-gray-500"
                >+{{ mentor.skills.split(',').length - 3 }}</span
              >
            </div>

            <p class="text-gray-600 text-sm mb-4 line-clamp-2">{{ mentor.mentor_bio }}</p>
          </div>

          <div class="border-t border-gray-100 pt-4 mt-auto space-y-2">
            <!-- View Profile removed as the card is now clickable -->
            <BaseButton
              v-if="getRequestState(mentor.user_id) === 'approved'"
              variant="secondary"
              class="w-full"
              disabled
              >Sudah menjadi mentor Anda</BaseButton
            >
            <BaseButton
              v-else-if="getRequestState(mentor.user_id) === 'pending'"
              variant="secondary"
              class="w-full"
              disabled
              >Permintaan Terkirim</BaseButton
            >
            <BaseButton
              v-else-if="isFullyBooked(mentor.user_id)"
              variant="secondary"
              class="w-full"
              disabled
              >Penuh</BaseButton
            >
            <BaseButton
              v-else
              variant="primary"
              class="w-full"
              @click.stop="openRequestModal(mentor, true)"
              >Minta Mentoring</BaseButton
            >
          </div>
        </BaseCard>
      </div>

      <EmptyState
        v-else
        title="Tidak ada kecocokan dekat ditemukan"
        message="Coba sesuaikan kueri Anda atau telusuri semua mentor di bawah."
      />
    </section>

    <!-- ⚗️ No-Lemma Comparison Section (hidden temporarily) -->
    <section v-if="false">
      <div class="flex items-center gap-2 mb-4">
        <h2 class="text-xl font-bold text-gray-900">Rekomendasi (Tanpa Lemmatizer)</h2>
        <span
          class="bg-orange-100 text-orange-800 text-xs font-semibold px-2.5 py-0.5 rounded-full border border-orange-200"
          >Pembanding CBF</span
        >
      </div>
      <p class="text-sm text-gray-500 mb-4">
        Hasil rekomendasi menggunakan CBF <strong>tanpa</strong> preprocessing Bilingual Lemmatizer
        — digunakan untuk perbandingan performa pada skripsi.
      </p>

      <div v-if="loadingNoLemma" class="text-center py-8">
        <div
          class="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500"
        ></div>
        <p class="text-sm text-gray-500 mt-2">Memuat rekomendasi pembanding...</p>
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <BaseCard
          v-for="mentor in mentoringStore.recommendationsNoLemma"
          :key="'nolm-' + mentor.user_id"
          class="flex flex-col relative cursor-pointer hover:shadow-md transition-all border-orange-100"
          @click="$router.push(`/mentoring/mentors/${mentor.user_id}`)"
        >
          <!-- Score Badge -->
          <div class="absolute top-4 right-4 z-10">
            <div class="badge" :class="scoreBadgeClassOrange(mentor.similarity_score)">
              {{ (mentor.similarity_score * 100).toFixed(0) }}% Kecocokan
            </div>
          </div>

          <div class="flex-1 text-center mt-2">
            <div
              class="w-20 h-20 bg-gradient-to-br from-orange-400 to-amber-500 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4"
            >
              {{ mentor.name?.charAt(0) || 'M' }}
            </div>
            <h3 class="text-lg font-semibold text-gray-900">{{ mentor.name }}</h3>
            <p class="text-sm text-gray-600 mb-2">
              {{ mentor.position }}
              <span v-if="mentor.company_name">at {{ mentor.company_name }}</span>
            </p>

            <div class="flex flex-wrap justify-center gap-2 mb-4">
              <span
                v-for="skill in mentor.skills ? mentor.skills.split(',').slice(0, 3) : []"
                :key="skill"
                class="bg-orange-50 text-orange-700 border border-orange-200 text-xs px-2 py-0.5 rounded-full"
                >{{ skill.trim() }}</span
              >
              <span
                v-if="mentor.skills && mentor.skills.split(',').length > 3"
                class="text-xs text-gray-500"
                >+{{ mentor.skills.split(',').length - 3 }}</span
              >
            </div>

            <p class="text-gray-600 text-sm mb-4 line-clamp-2">{{ mentor.mentor_bio }}</p>
          </div>

          <div class="border-t border-orange-100 pt-4 mt-auto">
            <BaseButton
              v-if="getRequestState(mentor.user_id) === 'approved'"
              variant="secondary"
              class="w-full"
              disabled
              >Sudah menjadi mentor Anda</BaseButton
            >
            <BaseButton
              v-else-if="getRequestState(mentor.user_id) === 'pending'"
              variant="secondary"
              class="w-full"
              disabled
              >Permintaan Terkirim</BaseButton
            >
            <BaseButton
              v-else
              class="w-full bg-orange-500 hover:bg-orange-600 text-white border-0 transition-colors"
              @click.stop="openRequestModal(mentor, true)"
              >Minta Mentoring</BaseButton
            >
          </div>
        </BaseCard>
      </div>
    </section>

    <hr class="border-gray-200" />

    <!-- 📋 Browse All Mentors Section -->
    <section>
      <h2 class="text-xl font-bold text-gray-900 mb-4">Telusuri Semua Mentor</h2>

      <BaseCard v-if="false" class="mb-6">
        <div class="relative">
          <input
            v-model="searchQuery"
            type="text"
            class="input pl-10"
            placeholder="Cari berdasarkan nama, perusahaan, atau keahlian..."
            @input="debouncedFetchAll"
          />
          <svg
            class="w-5 h-5 text-gray-400 absolute left-3 top-2.5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
            />
          </svg>
        </div>
      </BaseCard>

      <div v-if="loadingAll" class="text-center py-8">
        <p class="text-gray-500">Memuat mentor...</p>
      </div>

      <div
        v-else-if="mentoringStore.mentors.length > 0"
        class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        <BaseCard
          v-for="mentor in mentoringStore.mentors"
          :key="mentor.UserID"
          class="flex flex-col cursor-pointer hover:shadow-md transition-all"
          @click="$router.push(`/mentoring/mentors/${mentor.UserID || mentor.user_id}`)"
        >
          <div class="flex-1 text-center">
            <div v-if="getMentorPic(mentor)" class="w-20 h-20 mx-auto mb-4">
              <img
                :src="getMentorPic(mentor)"
                :alt="getMentorName(mentor)"
                class="w-full h-full rounded-full object-cover shadow-sm border-2 border-purple-100"
              />
            </div>
            <div
              v-else
              class="w-20 h-20 bg-gradient-to-br from-blue-500 to-blue-500 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4 shadow-sm"
            >
              {{ getMentorName(mentor).charAt(0) }}
            </div>
            <h3 class="text-lg font-semibold text-gray-900">{{ getMentorName(mentor) }}</h3>
            <p class="text-sm text-gray-600 mb-4">
              <span
                class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs font-medium bg-gray-100 text-gray-800"
              >
                Quota: {{ mentor.MentorQuota || mentor.mentor_quota }} max
              </span>
            </p>

            <div class="flex flex-wrap justify-center gap-2 mb-4">
              <span
                v-for="skill in mentor.Skills || mentor.skills
                  ? (mentor.Skills || mentor.skills).split(',').slice(0, 3)
                  : []"
                :key="skill"
                class="badge badge-primary text-xs"
                >{{ skill.trim() }}</span
              >
            </div>

            <p class="text-gray-600 text-sm mb-4 line-clamp-3">
              {{ mentor.MentorDescription || mentor.mentor_bio }}
            </p>
          </div>

          <div class="border-t border-gray-100 pt-4 mt-auto space-y-2">
            <!-- View Profile removed as the card is now clickable -->

            <BaseButton
              v-if="getRequestState(mentor.UserID || mentor.user_id) === 'approved'"
              variant="secondary"
              class="w-full"
              disabled
              >Sudah menjadi mentor Anda</BaseButton
            >
            <BaseButton
              v-else-if="getRequestState(mentor.UserID || mentor.user_id) === 'pending'"
              variant="secondary"
              class="w-full"
              disabled
              >Permintaan Terkirim</BaseButton
            >
            <BaseButton
              v-else
              variant="primary"
              class="w-full"
              @click.stop="openRequestModal(mentor, false)"
              >Minta Mentoring</BaseButton
            >
          </div>
        </BaseCard>
      </div>

      <EmptyState
        v-else
        title="Tidak ada mentor ditemukan"
        message="Tidak ada mentor tersedia yang sesuai dengan pencarian Anda."
      />

      <!-- Pagination -->
      <div v-if="totalPages > 1" class="mt-8 flex justify-center">
        <BasePagination
          :current-page="currentPage"
          :total-pages="totalPages"
          :loading="loadingAll"
          @change="handlePageChange"
        />
      </div>
    </section>

    <!-- Request Modal -->
    <BaseModal v-model="showRequestModal">
      <template #title>Minta Mentoring dari {{ selectedMentorName }}</template>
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
        <p v-if="selectedMentorScore" class="text-xs text-green-600 font-medium">
          Lulus skor kecocokan ({{ (selectedMentorScore * 100).toFixed(0) }}%) untuk mentor.
        </p>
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
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useMentoringStore } from '@/stores/mentoring'
import { useAuthStore } from '@/stores/auth'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import BasePagination from '@/components/ui/BasePagination.vue'
import { showAlert } from '@/utils/alert.js'

const router = useRouter()
const mentoringStore = useMentoringStore()
const authStore = useAuthStore()

const cbfQuery = ref('')
const loadingCbf = ref(false)
const loadingNoLemma = ref(false)
let cbfTimeout = null

const searchQuery = ref('')
const loadingAll = ref(false)
let allTimeout = null

// Pagination state
const currentPage = ref(1)
const mentorsPerPage = ref(12)
const totalPages = computed(() => Math.ceil(mentoringStore.mentorsTotal / mentorsPerPage.value))

const hasProfileSkills = computed(() => {
  const u = authStore.user
  if (!u) return false
  // Assuming the user store profile data has these.
  // In our simplified mock we just look at the raw user state.
  // Real implementation might need to check userProfile store.
  return !!(u.skills || u.interests || u.faculty)
})

const getMentorName = (mentor) => {
  return (
    mentor.User?.Name || mentor.user?.name || mentor.name || mentor.User?.name || 'Unknown Mentor'
  )
}

const getMentorPic = (mentor) => {
  return (
    mentor.ProfilePicture ||
    mentor.profile_picture ||
    mentor.User?.ProfilePicture ||
    mentor.user?.profile_picture ||
    null
  )
}

onMounted(async () => {
  await Promise.all([
    mentoringStore.fetchMyRequests(),
    fetchRecommendations(),
    fetchRecommendationsNoLemma(),
    fetchAll(),
  ])
})

const fetchRecommendations = async () => {
  loadingCbf.value = true
  await mentoringStore.fetchRecommendations({ q: cbfQuery.value, top: 6 })
  loadingCbf.value = false
}

const fetchRecommendationsNoLemma = async () => {
  loadingNoLemma.value = true
  await mentoringStore.fetchRecommendationsNoLemma({ q: cbfQuery.value, top: 6 })
  loadingNoLemma.value = false
}

const scoreBadgeClass = (score) => {
  if (score >= 0.4) return 'bg-green-100 text-green-800 border-green-200'
  if (score >= 0.2) return 'bg-amber-100 text-amber-800 border-amber-200'
  return 'bg-gray-100 text-gray-800 border-gray-200'
}

const scoreBadgeClassOrange = (score) => {
  if (score >= 0.4) return 'bg-orange-100 text-orange-800 border border-orange-200'
  if (score >= 0.2) return 'bg-amber-100 text-amber-800 border border-amber-200'
  return 'bg-gray-100 text-gray-800 border border-gray-200'
}

// --- Browse All Section ---
const fetchAll = async (resetPage = true) => {
  loadingAll.value = true
  if (resetPage) {
    currentPage.value = 1
  }
  await mentoringStore.fetchAvailableMentors({
    search: searchQuery.value,
    page: currentPage.value,
    limit: mentorsPerPage.value,
  })
  loadingAll.value = false
}

const debouncedFetchAll = () => {
  clearTimeout(allTimeout)
  allTimeout = setTimeout(() => fetchAll(), 500)
}

const handlePageChange = (page) => {
  currentPage.value = page
  fetchAll(false) // Don't reset page when changing pages
}

// --- Request State ---
const getRequestState = (mentorId) => {
  const req = mentoringStore.myRequests.find(
    (r) => r.MentorID == mentorId && (r.Status === 'pending' || r.Status === 'approved'),
  )
  return req ? req.Status : null
}

const isFullyBooked = (mentorId) => {
  // We don't have exact active mentees count in the list view,
  // but if the backend already filters out full mentors from /api/mentors, this is just a fallback.
  return false
}

// --- Modal ---
const showRequestModal = ref(false)
const selectedMentorId = ref(null)
const selectedMentorName = ref('')
const selectedMentorScore = ref(null)
const requestMessage = ref('')
const requesting = ref(false)

const openRequestModal = (mentor, isCbf) => {
  selectedMentorId.value = isCbf ? mentor.user_id : mentor.UserID || mentor.user_id
  selectedMentorName.value = isCbf ? mentor.name : getMentorName(mentor)
  selectedMentorScore.value = isCbf ? mentor.similarity_score : null
  requestMessage.value = ''
  showRequestModal.value = true
}

const submitRequest = async () => {
  requesting.value = true
  try {
    await mentoringStore.requestMentoring(selectedMentorId.value, {
      message: requestMessage.value,
      similarity_score: selectedMentorScore.value,
    })
    showRequestModal.value = false
    showAlert('Permintaan berhasil dikirim!', 'Success')
    await mentoringStore.fetchMyRequests() // Refresh state
  } catch (e) {
    if (e.message?.includes('409') || e.status === 409) {
      showAlert('Anda sudah memiliki permintaan aktif dengan mentor ini.', 'Warning')
    } else {
      showAlert(e.message || 'Gagal mengirim permintaan', 'Error')
    }
  } finally {
    requesting.value = false
  }
}
</script>
