<template>
  <div class="max-w-4xl mx-auto space-y-6">
    <!-- Loading State -->
    <div v-if="loading" class="text-center py-12">
      <p class="text-gray-500">Memuat profil...</p>
    </div>

    <!-- User Not Found -->
    <div v-else-if="!userProfile" class="text-center py-12">
      <h2 class="text-2xl font-bold text-gray-900 mb-2">Pengguna Tidak Ditemukan</h2>
      <p class="text-gray-600 mb-6">Pengguna yang Anda cari tidak ada.</p>
      <router-link to="/" class="btn btn-primary">Ke Dasbor</router-link>
    </div>

    <!-- Profile Content -->
    <div v-else>
      <!-- Header Card -->
      <BaseCard>
        <div class="flex flex-col md:flex-row gap-6">
          <!-- Profile Image -->
          <div class="flex-shrink-0">
            <img
              v-if="userProfile.photo || userProfile.picture"
              :src="userProfile.photo || userProfile.picture"
              :alt="userProfile.name"
              class="w-32 h-32 rounded-full object-cover border-4 border-gray-100"
            />
            <div
              v-else
              class="w-32 h-32 rounded-full bg-gradient-to-br from-blue-500 to-blue-600 flex items-center justify-center text-white text-4xl font-bold"
            >
              {{ userProfile.name.charAt(0).toUpperCase() }}
            </div>
          </div>

          <!-- Profile Info -->
          <div class="flex-1">
            <div class="flex items-start justify-between mb-4">
              <div>
                <h1 class="text-3xl font-bold text-gray-900 mb-1">{{ userProfile.name }}</h1>
                <p class="text-lg text-gray-600 mb-4">
                  <span class="badge" :class="roleBadgeClass">{{ userProfile.role }}</span>
                </p>

                <!-- Follow Counts -->
                <div v-if="userProfile.role !== 'partner'" class="flex items-center gap-6 mb-4">
                  <router-link
                    :to="`/profile/${userProfile.id}/followers`"
                    class="text-center hover:bg-gray-50 rounded-lg p-2 transition-colors"
                  >
                    <span class="block font-bold text-gray-900">{{ followerCount }}</span>
                    <span class="text-sm text-gray-500">Pengikut</span>
                  </router-link>
                  <router-link
                    :to="`/profile/${userProfile.id}/following`"
                    class="text-center hover:bg-gray-50 rounded-lg p-2 transition-colors"
                  >
                    <span class="block font-bold text-gray-900">{{ followingCount }}</span>
                    <span class="text-sm text-gray-500">Mengikuti</span>
                  </router-link>
                </div>

                <!-- Follow Button -->
                <div
                  v-if="authStore.user?.id !== userProfile.id && userProfile.role !== 'partner'"
                  class="flex flex-wrap gap-2"
                >
                  <BaseButton
                    v-if="isFollowing"
                    variant="secondary"
                    :loading="followLoading"
                    @click="handleUnfollow"
                  >
                    Berhenti Mengikuti
                  </BaseButton>
                  <BaseButton
                    v-else
                    variant="primary"
                    :loading="followLoading"
                    @click="handleFollow"
                  >
                    Ikuti
                  </BaseButton>
                  <BaseButton variant="outline" @click="handleMessage"> Pesan </BaseButton>
                </div>

                <!-- Partner: show company badge instead of follow -->
                <div v-if="userProfile.role === 'partner'" class="mt-2">
                  <span
                    class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium bg-amber-100 text-amber-800 border border-amber-200"
                  >
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                      />
                    </svg>
                    Mitra Industri
                  </span>
                </div>
              </div>
            </div>

            <!-- Academic Info (Students/Alumni only) -->
            <div
              v-if="userProfile.role === 'alumni' || userProfile.role === 'student'"
              class="space-y-2 text-gray-700"
            >
              <div v-if="userProfile.major || userProfile.Major" class="flex items-center gap-2">
                <svg
                  class="w-5 h-5 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                  />
                </svg>
                <span
                  >{{ userProfile.major || userProfile.Major }} -
                  {{ userProfile.faculty || userProfile.Faculty }}</span
                >
              </div>
              <div v-if="userProfile.enrollmentYear" class="flex items-center gap-2">
                <svg
                  class="w-5 h-5 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                </svg>
                <span
                  >{{ userProfile.role === 'alumni' ? 'Angkatan' : 'Terdaftar' }}
                  {{ userProfile.enrollmentYear }}</span
                >
              </div>
              <div v-if="userProfile.email" class="flex items-center gap-2">
                <svg
                  class="w-5 h-5 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
                <a :href="'mailto:' + userProfile.email" class="text-blue-600 hover:underline">{{
                  userProfile.email
                }}</a>
              </div>
              <!-- LinkedIn URL -->
              <div v-if="userProfile.linkedIn" class="flex items-center gap-2">
                <svg class="w-5 h-5 text-blue-600 fill-current" viewBox="0 0 24 24">
                  <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.779-1.75-1.75s.784-1.75 1.75-1.75 1.75.779 1.75 1.75-.784 1.75-1.75 1.75zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                </svg>
                <a :href="userProfile.linkedIn" target="_blank" class="text-blue-600 hover:underline font-medium">
                  LinkedIn Profile
                </a>
              </div>
              <!-- GitHub URL -->
              <div v-if="userProfile.github" class="flex items-center gap-2">
                <svg class="w-5 h-5 text-gray-700 fill-current" viewBox="0 0 24 24">
                  <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
                </svg>
                <a :href="userProfile.github" target="_blank" class="text-gray-700 hover:underline font-medium">
                  GitHub Profile
                </a>
              </div>
            </div>

            <!-- Partner header info: company name + email -->
            <div v-if="userProfile.role === 'partner'" class="space-y-2 text-gray-700">
              <div v-if="userProfile.companyName" class="flex items-center gap-2">
                <svg
                  class="w-5 h-5 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                  />
                </svg>
                <span class="font-medium">{{ userProfile.companyName }}</span>
              </div>
              <div v-if="userProfile.email" class="flex items-center gap-2">
                <svg
                  class="w-5 h-5 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                  />
                </svg>
                <a :href="'mailto:' + userProfile.email" class="text-blue-600 hover:underline">{{
                  userProfile.email
                }}</a>
              </div>
            </div>
          </div>
        </div>
      </BaseCard>

      <!-- Partner Company Info Card -->
      <BaseCard v-if="userProfile.role === 'partner'">
        <template #header>
          <h2 class="text-xl font-semibold">Informasi Perusahaan</h2>
        </template>
        <div class="space-y-4">
          <div v-if="userProfile.companyName" class="flex items-center gap-3">
            <div
              class="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center flex-shrink-0"
            >
              <svg
                class="w-5 h-5 text-amber-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                />
              </svg>
            </div>
            <div>
              <p class="text-sm text-gray-500">Perusahaan</p>
              <p class="font-semibold text-gray-900">{{ userProfile.companyName }}</p>
            </div>
          </div>
          <p v-if="!userProfile.companyName" class="text-gray-500 text-sm italic">
            Informasi perusahaan belum diatur.
          </p>
          <div class="pt-2 border-t border-gray-100">
            <p class="text-xs text-gray-400">
              Akun mitra ini berwenang memposting lowongan pekerjaan di platform. Hubungi mereka di
              <a
                v-if="userProfile.email"
                :href="'mailto:' + userProfile.email"
                class="text-blue-600 hover:underline"
                >{{ userProfile.email }}</a
              >
              <span v-else>email terdaftar mereka</span>
              untuk informasi lebih lanjut.
            </p>
          </div>
        </div>
      </BaseCard>

      <!-- Bio & Location -->
      <BaseCard v-if="userProfile.bio || userProfile.location">
        <template #header>
          <h2 class="text-xl font-semibold">Tentang Saya</h2>
        </template>
        <div class="space-y-3">
          <p v-if="userProfile.bio" class="text-gray-700 leading-relaxed">{{ userProfile.bio }}</p>
          <div v-if="userProfile.location" class="flex items-center gap-2 text-gray-600">
            <svg
              class="w-5 h-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
              />
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
            <span>{{ userProfile.location }}</span>
          </div>
        </div>
      </BaseCard>

      <!-- Employment Information -->
      <BaseCard v-if="userProfile.jobStatus === 'employed'">
        <template #header>
          <h2 class="text-xl font-semibold">Pekerjaan</h2>
        </template>
        <div class="space-y-3">
          <div v-if="userProfile.currentPosition" class="flex items-center gap-2">
            <svg
              class="w-5 h-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
            <span class="font-medium">{{ userProfile.currentPosition }}</span>
            <span v-if="userProfile.currentEmployer" class="text-gray-500"
              >di {{ userProfile.currentEmployer }}</span
            >
          </div>
          <div v-if="userProfile.companyLocation" class="flex items-center gap-2 text-gray-600">
            <svg
              class="w-5 h-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
              />
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
            <span>{{ userProfile.companyLocation }}</span>
          </div>
        </div>
      </BaseCard>

      <!-- Entrepreneur / Business -->
      <BaseCard v-if="userProfile.jobStatus === 'entrepreneur'">
        <template #header>
          <h2 class="text-xl font-semibold">Bisnis</h2>
        </template>
        <div class="space-y-3">
          <div v-if="userProfile.industryName" class="flex items-center gap-2">
            <svg
              class="w-5 h-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
              />
            </svg>
            <span class="font-medium">{{ userProfile.industryName }}</span>
            <span v-if="userProfile.industryType" class="badge badge-secondary ml-1">{{
              userProfile.industryType
            }}</span>
          </div>
          <p v-if="userProfile.companySize" class="text-gray-600 text-sm">
            Ukuran perusahaan: {{ userProfile.companySize }} karyawan
          </p>
        </div>
      </BaseCard>

      <!-- Continuing Study -->
      <BaseCard v-if="userProfile.jobStatus === 'continuing_study'">
        <template #header>
          <h2 class="text-xl font-semibold">Pendidikan</h2>
        </template>
        <div class="space-y-2 text-gray-700">
          <p v-if="userProfile.institutionName" class="font-medium">
            {{ userProfile.institutionName }}
          </p>
          <p v-if="userProfile.advancedStudyProgram">{{ userProfile.advancedStudyProgram }}</p>
          <p v-if="userProfile.educationalLevel" class="text-sm text-gray-500">
            {{ userProfile.educationalLevel }}
          </p>
          <p v-if="userProfile.expectedGraduationYear" class="text-sm text-gray-500">
            Lulus dijadwalkan: {{ userProfile.expectedGraduationYear }}
          </p>
        </div>
      </BaseCard>

      <!-- Status (Unemployed / Freelance) -->
      <BaseCard
        v-if="userProfile.jobStatus === 'unemployed' || userProfile.jobStatus === 'freelance'"
      >
        <template #header>
          <h2 class="text-xl font-semibold">Status Saat Ini</h2>
        </template>
        <div class="flex items-center gap-3">
          <span class="badge badge-secondary capitalize">{{ userProfile.jobStatus }}</span>
          <p v-if="userProfile.statusDescription" class="text-gray-600">
            {{ userProfile.statusDescription }}
          </p>
        </div>
      </BaseCard>

      <!-- Skills -->
      <BaseCard v-if="userProfile.skills && userProfile.skills.length > 0">
        <template #header>
          <h2 class="text-xl font-semibold">Keahlian</h2>
        </template>
        <div class="flex flex-wrap gap-2">
          <span
            v-for="skill in userProfile.skills"
            :key="skill"
            class="badge badge-primary text-sm"
            >{{ skill }}</span
          >
        </div>
      </BaseCard>

      <!-- Interests -->
      <BaseCard v-if="userProfile.interests && userProfile.interests.length > 0">
        <template #header>
          <h2 class="text-xl font-semibold">Minat</h2>
        </template>
        <div class="flex flex-wrap gap-2">
          <span
            v-for="interest in userProfile.interests"
            :key="interest"
            class="badge badge-secondary text-sm"
            >{{ interest }}</span
          >
        </div>
      </BaseCard>

      <!-- Career Interests (students only) -->
      <BaseCard
        v-if="
          userProfile.role === 'student' &&
          userProfile.careerInterests &&
          userProfile.careerInterests.length > 0
        "
      >
        <template #header>
          <h2 class="text-xl font-semibold">Minat Karier</h2>
        </template>
        <div class="flex flex-wrap gap-2">
          <span
            v-for="careerInterest in userProfile.careerInterests"
            :key="careerInterest"
            class="badge badge-primary text-sm"
            >{{ careerInterest }}</span
          >
        </div>
      </BaseCard>

      <!-- Mentor Info -->
      <BaseCard v-if="userProfile.mentorDescription">
        <template #header>
          <h2 class="text-xl font-semibold">Bio Mentor</h2>
        </template>
        <div class="space-y-2">
          <p class="text-gray-700">{{ userProfile.mentorDescription }}</p>
          <p v-if="userProfile.mentorQuota" class="text-sm text-gray-500">
            Menerima hingga {{ userProfile.mentorQuota }} mentee
          </p>
        </div>
      </BaseCard>

      <!-- Experience -->
      <BaseCard v-if="userProfile.experiences && userProfile.experiences.length > 0">
        <template #header>
          <h2 class="text-xl font-semibold">Pengalaman</h2>
        </template>
        <div class="space-y-4">
          <div
            v-for="exp in userProfile.experiences"
            :key="exp.ID || exp.id"
            class="border-l-2 border-blue-200 pl-4"
          >
            <p class="font-semibold text-gray-900">{{ exp.Position || exp.position }}</p>
            <p class="text-gray-600">{{ exp.CompanyName || exp.company_name }}</p>
            <p class="text-sm text-gray-500">
              {{ exp.StartYear || exp.start_year }} –
              {{ exp.EndYear || exp.end_year || 'Sekarang' }}
            </p>
            <p v-if="exp.Description || exp.description" class="text-sm text-gray-600 mt-1">
              {{ exp.Description || exp.description }}
            </p>
          </div>
        </div>
      </BaseCard>

      <!-- Portfolio -->
      <BaseCard v-if="userProfile.portfolio && userProfile.portfolio.length > 0">
        <template #header>
          <h2 class="text-xl font-semibold">Portofolio</h2>
        </template>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div
            v-for="item in userProfile.portfolio"
            :key="item.ID || item.id"
            class="border border-gray-200 rounded-lg overflow-hidden"
          >
            <img
              v-if="item.MediaURL || item.media_url"
              :src="item.MediaURL || item.media_url"
              :alt="item.Title || item.title"
              class="w-full h-40 object-cover"
            />
            <div class="p-3">
              <p class="font-semibold text-gray-900">{{ item.Title || item.title }}</p>
              <p v-if="item.Category || item.category" class="text-xs text-gray-500 mb-1">
                {{ item.Category || item.category }}
              </p>
              <p
                v-if="item.Description || item.description"
                class="text-sm text-gray-600 line-clamp-2"
              >
                {{ item.Description || item.description }}
              </p>
              <a
                v-if="item.Link || item.link"
                :href="item.Link || item.link"
                target="_blank"
                class="text-blue-600 text-sm hover:underline mt-2 inline-block"
                >Lihat Proyek →</a
              >
            </div>
          </div>
        </div>
      </BaseCard>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useUserStore } from '@/stores/user'
import { useDirectoryStore } from '@/stores/directory'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import PortfolioManager from '@/components/profile/PortfolioManager.vue'

const route = useRoute()
const router = useRouter()
const authStore = useAuthStore()
const userStore = useUserStore()

const loading = ref(true)
const userProfile = ref(null)
const followLoading = ref(false)
const followerCount = ref(0)
const followingCount = ref(0)

const isFollowing = computed(() => {
  if (!userProfile.value || !authStore.user) return false
  return userStore.isFollowingUser(userProfile.value.id, authStore.user.id)
})

const handleFollow = async () => {
  if (!authStore.user) return
  followLoading.value = true
  await userStore.followUser(userProfile.value.id)
  followerCount.value = (userStore.followersOf[userProfile.value.id] || []).length
  followLoading.value = false
}

const handleUnfollow = async () => {
  if (!authStore.user) return
  followLoading.value = true
  await userStore.unfollowUser(userProfile.value.id)
  followerCount.value = (userStore.followersOf[userProfile.value.id] || []).length
  followLoading.value = false
}

const handleMessage = () => {
  if (!authStore.user) return

  if (!isFollowing.value) {
    if (
      confirm(
        `Anda perlu mengikuti ${userProfile.value.name} sebelum mengirim pesan. Ikuti mereka sekarang?`,
      )
    ) {
      handleFollow().then(() => {
        router.push(`/chat/${userProfile.value.id}`)
      })
    }
  } else {
    router.push(`/chat/${userProfile.value.id}`)
  }
}

const updatePortfolio = () => {
  userProfile.value = userStore.getUserById(userProfile.value.id)
}

const isOwnProfile = computed(() => {
  return authStore.user?.id === userProfile.value?.id
})

const roleBadgeClass = computed(() => {
  const role = userProfile.value?.role
  if (role === 'admin') return 'badge-danger'
  if (role === 'alumni') return 'badge-primary'
  if (role === 'partner') return 'badge-warning'
  return 'badge-secondary'
})

onMounted(async () => {
  const userId = parseInt(route.params.userId)
  const directoryStore = useDirectoryStore()

  // Fetch profile, portfolio, and follow data in parallel
  const [raw, portfolio, followers, following] = await Promise.all([
    directoryStore.fetchUserById(userId),
    directoryStore.fetchUserPortfolio(userId),
    userStore.fetchFollowers(userId),
    userStore.fetchFollowing(userId),
  ])

  followerCount.value = followers.length
  followingCount.value = following.length

  if (raw) {
    // Normalize — User sub-object may be missing (partner with minimal profile record)
    const u = raw.User || {}

    userProfile.value = {
      id: raw.UserID || raw.ID || u.ID || u.id,
      name: u.Name || u.name || raw.Name || raw.name || 'Pengguna Tidak Dikenal',
      email: u.Email || u.email,
      role: u.Role || u.role || raw.Role || raw.role,
      photo: raw.ProfilePicture || raw.profile_picture || raw.PictureURL || raw.picture_url || null,
      bio: raw.Bio || null,
      location: raw.Location || null,
      // company_name for partners: account-level first, then profile-level
      companyName: u.CompanyName || u.company_name || raw.CompanyName || null,
      // Academic
      faculty: u.Faculty || u.faculty || null,
      major: u.Major || u.major || null,
      enrollmentYear: u.YearEnroll || u.year_enroll || null,
      // Employment (profile-level fields)
      jobStatus: raw.JobStatus || null,
      currentPosition: raw.Position || null,
      currentEmployer: raw.CompanyName || null,
      companyLocation: raw.CompanyLocation || null,
      companySize: raw.CompanySize || null,
      industryName: raw.IndustryName || null,
      industryType: raw.IndustryType || null,
      // Study
      educationalLevel: raw.EducationalLevel || null,
      advancedStudyProgram: raw.AdvancedStudyProgram || null,
      institutionName: raw.InstitutionName || null,
      expectedGraduationYear: raw.ExpectedGraduationYear || null,
      // Skills & Interests
      skills: raw.Skills
        ? raw.Skills.split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : [],
      interests: raw.Interests
        ? raw.Interests.split(',')
            .map((s) => s.trim())
            .filter(Boolean)
        : [],
      careerInterests:
        raw.CareerInterests || raw.career_interests
          ? (raw.CareerInterests || raw.career_interests)
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean)
          : [],
      mentorQuota: raw.MentorQuota || null,
      mentorDescription: raw.MentorDescription || null,
      statusDescription: raw.StatusDescription || null,
      linkedIn: raw.LinkedinURL || raw.linkedin_url || null,
      github: raw.GithubURL || raw.github_url || null,
      // Experiences from profile + Portfolio from separate endpoint
      experiences: raw.Experiences || [],
      portfolio: portfolio,
    }
  } else {
    console.warn('[UserProfile] No profile data returned for userId:', userId)
    userProfile.value = null
  }

  loading.value = false
})
</script>
