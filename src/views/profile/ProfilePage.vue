<template>
  <div class="max-w-4xl mx-auto space-y-6">
    <!-- Profile Header -->
    <BaseCard>
      <div class="flex flex-col sm:flex-row items-start gap-4 sm:gap-6 mb-6">
        <!-- Profile Image -->
        <div class="flex-shrink-0 mx-auto sm:mx-0">
          <img
            v-if="
              userStore.profile.picture ||
              userStore.profile.photo ||
              authStore.user?.photo ||
              authStore.user?.picture
            "
            :src="
              userStore.profile.picture ||
              userStore.profile.photo ||
              authStore.user?.photo ||
              authStore.user?.picture
            "
            :alt="userStore.profile.name || authStore.user?.name"
            class="w-24 h-24 sm:w-32 sm:h-32 rounded-full object-cover border-4 border-white shadow-lg"
          />
          <div
            v-else
            class="w-24 h-24 sm:w-32 sm:h-32 rounded-full bg-gradient-to-br from-blue-500 to-blue-500 flex items-center justify-center text-white text-3xl sm:text-4xl font-bold border-4 border-white shadow-lg"
          >
            {{ (userStore.profile.name || authStore.user?.name || '?').charAt(0).toUpperCase() }}
          </div>
        </div>

        <!-- Profile Info -->
        <div class="flex-1 text-center sm:text-left">
          <div
            class="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 gap-3"
          >
            <div>
              <h1 class="text-2xl sm:text-3xl font-bold text-gray-900">
                {{ userStore.profile.name || authStore.user?.name }}
              </h1>
              <p class="text-gray-600 mt-1">
                {{ userStore.profile.email || authStore.user?.email }}
              </p>
              <p class="text-sm text-gray-500 mt-1">
                {{ userStore.profile.currentPosition }} di {{ userStore.profile.currentEmployer }}
              </p>
            </div>
            <router-link to="/profile/edit" class="self-center sm:self-auto">
              <BaseButton variant="primary">Edit Profil</BaseButton>
            </router-link>
          </div>

          <p v-if="userStore.profile.bio" class="text-gray-700 mb-4">{{ userStore.profile.bio }}</p>

          <!-- Social Stats -->
          <div v-if="!authStore.isCompanyEmployee" class="flex items-center gap-6 mb-4">
            <router-link
              :to="`/profile/${authStore.user?.id}/followers`"
              class="text-center hover:bg-gray-50 rounded-lg p-3 transition-colors"
            >
              <div class="block font-bold text-gray-900 text-lg">{{ followerCount }}</div>
              <div class="text-sm text-gray-500">Pengikut</div>
            </router-link>
            <router-link
              :to="`/profile/${authStore.user?.id}/following`"
              class="text-center hover:bg-gray-50 rounded-lg p-3 transition-colors"
            >
              <div class="block font-bold text-gray-900 text-lg">{{ followingCount }}</div>
              <div class="text-sm text-gray-500">Mengikuti</div>
            </router-link>
          </div>

          <div class="flex items-center gap-4 text-sm text-gray-600">
            <div class="flex items-center gap-1">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
              {{ userStore.profile.location }}
            </div>
            <div v-if="!authStore.isCompanyEmployee" class="flex items-center gap-1">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M12 14l9-5-9-5-9 5 9 5z"
                />
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z"
                />
              </svg>
              Terdaftar {{ authStore.user?.enrollmentYear || 'N/A' }}
            </div>
            <!-- LinkedIn Profile -->
            <a
              v-if="userStore.profile.linkedIn"
              :href="userStore.profile.linkedIn"
              target="_blank"
              class="flex items-center gap-1 text-blue-600 hover:text-blue-800 transition-colors font-medium"
            >
              <svg class="w-4.5 h-4.5 fill-current" viewBox="0 0 24 24">
                <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.779-1.75-1.75s.784-1.75 1.75-1.75 1.75.779 1.75 1.75-.784 1.75-1.75 1.75zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
              </svg>
              LinkedIn
            </a>
            <!-- GitHub Profile -->
            <a
              v-if="userStore.profile.github"
              :href="userStore.profile.github"
              target="_blank"
              class="flex items-center gap-1 text-gray-700 hover:text-gray-900 transition-colors font-medium"
            >
              <svg class="w-4.5 h-4.5 fill-current" viewBox="0 0 24 24">
                <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
              </svg>
              GitHub
            </a>
          </div>
        </div>
      </div>

      <!-- Skills -->
      <div v-if="!authStore.isCompanyEmployee" class="pt-6 border-t border-gray-200">
        <h2 class="text-lg font-semibold text-gray-900 mb-3">Keahlian</h2>
        <div class="flex flex-wrap gap-2">
          <span v-for="skill in userStore.profile.skills" :key="skill" class="badge badge-primary">
            {{ skill }}
          </span>
          <span v-if="!userStore.profile.skills?.length" class="text-sm text-gray-400"
            >Belum ada keahlian ditambahkan.</span
          >
        </div>
      </div>

      <!-- Interests -->
      <div v-if="!authStore.isCompanyEmployee" class="pt-6 border-t border-gray-200">
        <h2 class="text-lg font-semibold text-gray-900 mb-3">Minat</h2>
        <div class="flex flex-wrap gap-2">
          <span
            v-for="interest in userStore.profile.interests"
            :key="interest"
            class="badge badge-secondary"
          >
            {{ interest }}
          </span>
          <span v-if="!userStore.profile.interests?.length" class="text-sm text-gray-400"
            >Belum ada minat ditambahkan.</span
          >
        </div>
      </div>

      <!-- Career Interests (students only) -->
      <div
        v-if="!authStore.isCompanyEmployee && authStore.user?.role === 'student'"
        class="pt-6 border-t border-gray-200"
      >
        <h2 class="text-lg font-semibold text-gray-900 mb-3">Minat Karier</h2>
        <div class="flex flex-wrap gap-2">
          <span
            v-for="careerInterest in userStore.profile.careerInterests"
            :key="careerInterest"
            class="badge badge-primary"
          >
            {{ careerInterest }}
          </span>
          <span v-if="!userStore.profile.careerInterests?.length" class="text-sm text-gray-400"
            >Belum ada minat karier ditambahkan.</span
          >
        </div>
      </div>
    </BaseCard>

    <!-- Academic Information -->
    <BaseCard v-if="!authStore.isCompanyEmployee">
      <template #header>
        <h2 class="text-xl font-semibold">Informasi Akademik</h2>
      </template>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <p class="text-sm text-gray-600">Jurusan</p>
          <p class="font-medium text-gray-900">{{ authStore.user?.major || 'Tidak ditentukan' }}</p>
        </div>
        <div>
          <p class="text-sm text-gray-600">Fakultas</p>
          <p class="font-medium text-gray-900">
            {{ authStore.user?.faculty || 'Tidak ditentukan' }}
          </p>
        </div>
        <div>
          <p class="text-sm text-gray-600">Tahun Masuk</p>
          <p class="font-medium text-gray-900">
            {{ authStore.user?.enrollmentYear || 'Tidak ditentukan' }}
          </p>
        </div>
      </div>
    </BaseCard>

    <!-- Employment Information (Moved up per formatting structure) -->
    <BaseCard v-if="authStore.user?.role === 'alumni'">
      <template #header>
        <h2 class="text-xl font-semibold">Informasi Pekerjaan</h2>
      </template>

      <!-- Employment Status Badge -->
      <div class="mb-4">
        <span
          class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800"
        >
          {{ getEmploymentStatusLabel(userStore.profile.employmentStatus) }}
        </span>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <!-- Employed -->
        <template v-if="userStore.profile.employmentStatus === 'employed'">
          <div>
            <p class="text-sm text-gray-600">Perusahaan</p>
            <p class="font-medium text-gray-900">{{ userStore.profile.currentEmployer }}</p>
          </div>
          <div>
            <p class="text-sm text-gray-600">Posisi</p>
            <p class="font-medium text-gray-900">{{ userStore.profile.currentPosition }}</p>
          </div>
          <div v-if="userStore.profile.companyLocation">
            <p class="text-sm text-gray-600">Lokasi Perusahaan</p>
            <p class="font-medium text-gray-900">{{ userStore.profile.companyLocation }}</p>
          </div>
          <div v-if="userStore.profile.industryType">
            <p class="text-sm text-gray-600">Jenis Industri</p>
            <p class="font-medium text-gray-900">{{ userStore.profile.industryType }}</p>
          </div>
        </template>

        <!-- Self-Employed -->
        <template v-if="userStore.profile.employmentStatus === 'entrepreneur'">
          <div>
            <p class="text-sm text-gray-600">Nama Bisnis</p>
            <p class="font-medium text-gray-900">
              {{ userStore.profile.currentEmployer || 'N/A' }}
            </p>
          </div>
          <div>
            <p class="text-sm text-gray-600">Jenis Bisnis</p>
            <p class="font-medium text-gray-900">{{ userStore.profile.businessType || 'N/A' }}</p>
          </div>
          <div v-if="userStore.profile.companySize">
            <p class="text-sm text-gray-600">Ukuran Perusahaan (Karyawan)</p>
            <p class="font-medium text-gray-900">{{ userStore.profile.companySize }}</p>
          </div>
          <div v-if="userStore.profile.foundedYear">
            <p class="text-sm text-gray-600">Didirikan</p>
            <p class="font-medium text-gray-900">{{ userStore.profile.foundedYear }}</p>
          </div>
        </template>

        <!-- Studying -->
        <template v-if="userStore.profile.employmentStatus === 'continuing_study'">
          <div>
            <p class="text-sm text-gray-600">Institusi</p>
            <p class="font-medium text-gray-900">{{ userStore.profile.institution }}</p>
          </div>
          <div>
            <p class="text-sm text-gray-600">Gelar</p>
            <p class="font-medium text-gray-900">
              {{ userStore.profile.advancedStudyProgram || userStore.profile.degree }}
            </p>
          </div>
          <div v-if="userStore.profile.expectedGraduation">
            <p class="text-sm text-gray-600">Lulus Dijadwalkan</p>
            <p class="font-medium text-gray-900">{{ userStore.profile.expectedGraduation }}</p>
          </div>
        </template>

        <!-- Job Seeking / Unemployed -->
        <template v-if="userStore.profile.employmentStatus === 'unemployed'">
          <div>
            <p class="text-sm text-gray-600">Status</p>
            <p class="font-medium text-green-600">Aktif mencari peluang</p>
          </div>
          <div v-if="userStore.profile.customStatus">
            <p class="text-sm text-gray-600">Detail</p>
            <p class="font-medium text-gray-900">{{ userStore.profile.customStatus }}</p>
          </div>
        </template>

        <!-- Freelancer -->
        <template v-if="userStore.profile.employmentStatus === 'freelance'">
          <div class="md:col-span-2">
            <p class="text-sm text-gray-600">Layanan yang Ditawarkan</p>
            <p class="font-medium text-gray-900">
              {{ userStore.profile.freelanceServices || userStore.profile.customStatus }}
            </p>
          </div>
        </template>

        <!-- Student / Other -->
        <template v-if="userStore.profile.employmentStatus === 'student'">
          <div class="md:col-span-2">
            <p class="text-sm text-gray-600">Status Saat Ini</p>
            <p class="font-medium text-gray-900">
              {{ userStore.profile.customStatus || 'Mahasiswa / Menjelajah' }}
            </p>
          </div>
        </template>
      </div>
    </BaseCard>

    <!-- Company Profile (Company Employees Only) -->
    <BaseCard v-if="authStore.isCompanyEmployee">
      <template #header>
        <div class="flex items-center justify-between">
          <h2 class="text-xl font-semibold">Profil Perusahaan</h2>
          <router-link to="/profile/company/edit">
            <BaseButton size="sm" variant="secondary">Edit Profil Perusahaan</BaseButton>
          </router-link>
        </div>
      </template>

      <div class="space-y-4">
        <!-- Company Description -->
        <div v-if="userStore.companyProfile?.Description">
          <p class="text-gray-700">{{ userStore.companyProfile.Description }}</p>
        </div>

        <!-- Company Details Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
          <div>
            <p class="text-sm text-gray-600">Nama Perusahaan</p>
            <p class="font-semibold text-gray-900">
              {{
                userStore.companyProfile?.CompanyName ||
                userStore.companyProfile?.company_name ||
                userStore.companyProfile?.Name ||
                userStore.companyProfile?.name ||
                authStore.user?.companyName ||
                authStore.user?.company_name ||
                'Belum Diatur'
              }}
            </p>
          </div>
          <div v-if="userStore.companyProfile?.IndustryType">
            <p class="text-sm text-gray-600">Industri</p>
            <p class="font-semibold text-gray-900">{{ userStore.companyProfile.IndustryType }}</p>
          </div>
          <div v-if="userStore.companyProfile?.EmployeeSize">
            <p class="text-sm text-gray-600">Ukuran Perusahaan</p>
            <p class="font-semibold text-gray-900">
              {{ userStore.companyProfile.EmployeeSize }} karyawan
            </p>
          </div>
          <div v-if="userStore.companyProfile?.Location || userStore.companyProfile?.location">
            <p class="text-sm text-gray-600">Lokasi</p>
            <p class="font-semibold text-gray-900">
              {{ userStore.companyProfile.Location || userStore.companyProfile.location }}
            </p>
          </div>
          <div
            v-if="
              userStore.companyProfile?.WebsiteURL ||
              userStore.companyProfile?.WebsiteUrl ||
              userStore.companyProfile?.website_url
            "
          >
            <p class="text-sm text-gray-600">Website</p>
            <a
              :href="
                userStore.companyProfile.WebsiteURL ||
                userStore.companyProfile.WebsiteUrl ||
                userStore.companyProfile.website_url
              "
              target="_blank"
              class="font-semibold text-blue-600 hover:text-blue-800"
            >
              {{
                userStore.companyProfile.WebsiteURL ||
                userStore.companyProfile.WebsiteUrl ||
                userStore.companyProfile.website_url
              }}
            </a>
          </div>
        </div>
      </div>
    </BaseCard>

    <!-- Company Employee Information -->
    <BaseCard v-if="userStore.profile.role === 'company_employee'">
      <template #header>
        <h2 class="text-xl font-semibold">Informasi Perusahaan</h2>
      </template>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <p class="text-sm text-gray-600">Perusahaan</p>
          <p class="font-medium text-gray-900">{{ userStore.profile.currentEmployer }}</p>
        </div>
        <div>
          <p class="text-sm text-gray-600">Posisi</p>
          <p class="font-medium text-gray-900">{{ userStore.profile.currentPosition }}</p>
        </div>
        <div v-if="userStore.profile.industry">
          <p class="text-sm text-gray-600">Industri</p>
          <p class="font-medium text-gray-900">{{ userStore.profile.industry }}</p>
        </div>
        <div v-if="userStore.profile.location">
          <p class="text-sm text-gray-600">Lokasi</p>
          <p class="font-medium text-gray-900">{{ userStore.profile.location }}</p>
        </div>
      </div>
    </BaseCard>

    <BaseCard v-if="!authStore.isCompanyEmployee">
      <ExperienceManager
        v-if="userStore.profile"
        :user-id="userStore.profile.id || 0"
        :experiences="userStore.profile.experiences"
        :is-owner="true"
        @updated="userStore.profile = { ...userStore.profile }"
      />
    </BaseCard>

    <!-- Portfolio Section -->
    <BaseCard v-if="!authStore.isCompanyEmployee">
      <PortfolioManager
        v-if="userStore.profile"
        :user-id="userStore.profile.id || 0"
        :portfolio="userStore.profile.portfolio"
        :is-owner="true"
        @updated="userStore.profile = { ...userStore.profile }"
      />
    </BaseCard>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { useAuthStore } from '@/stores/auth'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import PortfolioManager from '@/components/profile/PortfolioManager.vue'
import ExperienceManager from '@/components/profile/ExperienceManager.vue'

const router = useRouter()
const userStore = useUserStore()
const authStore = useAuthStore()

const followerCount = ref(0)
const followingCount = ref(0)

const loadSocialStats = async () => {
  if (!authStore.user?.id || authStore.isCompanyEmployee) return

  try {
    const [followers, following] = await Promise.all([
      userStore.fetchFollowers(authStore.user.id),
      userStore.fetchFollowing(authStore.user.id),
    ])

    followerCount.value = followers?.length || 0
    followingCount.value = following?.length || 0
  } catch (error) {
    console.error('Failed to load social stats:', error)
  }
}

onMounted(async () => {
  await userStore.fetchMyProfile(authStore.user?.role)
  if (authStore.user?.role === 'partner') {
    await userStore.fetchCompanyProfile()
  }
  await loadSocialStats()
})

const getEmploymentStatusLabel = (status) => {
  const labels = {
    employed: 'Bekerja',
    entrepreneur: 'Wirausaha / Pengusaha',
    continuing_study: 'Melanjutkan Pendidikan',
    unemployed: 'Mencari Kerja / Pengangguran',
    freelance: 'Freelancer',
    student: 'Mahasiswa / Lainnya',
  }
  return labels[status] || 'Tidak Ditentukan'
}
</script>
