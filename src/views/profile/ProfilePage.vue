<template>
  <div class="max-w-4xl mx-auto space-y-6">
    <!-- Profile Header -->
    <BaseCard>
      <div class="flex items-start gap-6 mb-6">
        <!-- Profile Image -->
        <div class="flex-shrink-0">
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
            class="w-32 h-32 rounded-full object-cover border-4 border-white shadow-lg"
          />
          <div
            v-else
            class="w-32 h-32 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-4xl font-bold border-4 border-white shadow-lg"
          >
            {{ (userStore.profile.name || authStore.user?.name || '?').charAt(0).toUpperCase() }}
          </div>
        </div>

        <!-- Profile Info -->
        <div class="flex-1">
          <div class="flex items-start justify-between mb-4">
            <div>
              <h1 class="text-3xl font-bold text-gray-900">
                {{ userStore.profile.name || authStore.user?.name }}
              </h1>
              <p class="text-gray-600 mt-1">
                {{ userStore.profile.email || authStore.user?.email }}
              </p>
              <p class="text-sm text-gray-500 mt-1">
                {{ userStore.profile.currentPosition }} at {{ userStore.profile.currentEmployer }}
              </p>
            </div>
            <router-link to="/profile/edit">
              <BaseButton variant="primary">Edit Profile</BaseButton>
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
              <div class="text-sm text-gray-500">Followers</div>
            </router-link>
            <router-link
              :to="`/profile/${authStore.user?.id}/following`"
              class="text-center hover:bg-gray-50 rounded-lg p-3 transition-colors"
            >
              <div class="block font-bold text-gray-900 text-lg">{{ followingCount }}</div>
              <div class="text-sm text-gray-500">Following</div>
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
              Enrolled {{ authStore.user?.enrollmentYear || 'N/A' }}
            </div>
          </div>
        </div>
      </div>

      <!-- Skills -->
      <div v-if="!authStore.isCompanyEmployee" class="pt-6 border-t border-gray-200">
        <h2 class="text-lg font-semibold text-gray-900 mb-3">Skills</h2>
        <div class="flex flex-wrap gap-2">
          <span v-for="skill in userStore.profile.skills" :key="skill" class="badge badge-primary">
            {{ skill }}
          </span>
          <span v-if="!userStore.profile.skills?.length" class="text-sm text-gray-400"
            >No skills added yet.</span
          >
        </div>
      </div>

      <!-- Interests -->
      <div v-if="!authStore.isCompanyEmployee" class="pt-6 border-t border-gray-200">
        <h2 class="text-lg font-semibold text-gray-900 mb-3">Interests</h2>
        <div class="flex flex-wrap gap-2">
          <span
            v-for="interest in userStore.profile.interests"
            :key="interest"
            class="badge badge-secondary"
          >
            {{ interest }}
          </span>
          <span v-if="!userStore.profile.interests?.length" class="text-sm text-gray-400"
            >No interests added yet.</span
          >
        </div>
      </div>

      <!-- Career Interests -->
      <div v-if="!authStore.isCompanyEmployee" class="pt-6 border-t border-gray-200">
        <h2 class="text-lg font-semibold text-gray-900 mb-3">Career Interests</h2>
        <div class="flex flex-wrap gap-2">
          <span
            v-for="careerInterest in userStore.profile.careerInterests"
            :key="careerInterest"
            class="badge badge-primary"
          >
            {{ careerInterest }}
          </span>
          <span v-if="!userStore.profile.careerInterests?.length" class="text-sm text-gray-400"
            >No career interests added yet.</span
          >
        </div>
      </div>
    </BaseCard>

    <!-- Academic Information -->
    <BaseCard v-if="!authStore.isCompanyEmployee">
      <template #header>
        <h2 class="text-xl font-semibold">Academic Information</h2>
      </template>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <p class="text-sm text-gray-600">Major</p>
          <p class="font-medium text-gray-900">{{ authStore.user?.major || 'Not specified' }}</p>
        </div>
        <div>
          <p class="text-sm text-gray-600">Faculty</p>
          <p class="font-medium text-gray-900">{{ authStore.user?.faculty || 'Not specified' }}</p>
        </div>
        <div>
          <p class="text-sm text-gray-600">Enrollment Year</p>
          <p class="font-medium text-gray-900">
            {{ authStore.user?.enrollmentYear || 'Not specified' }}
          </p>
        </div>
      </div>
    </BaseCard>

    <!-- Employment Information (Moved up per formatting structure) -->
    <BaseCard v-if="authStore.user?.role === 'alumni'">
      <template #header>
        <h2 class="text-xl font-semibold">Employment Information</h2>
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
            <p class="text-sm text-gray-600">Company</p>
            <p class="font-medium text-gray-900">{{ userStore.profile.currentEmployer }}</p>
          </div>
          <div>
            <p class="text-sm text-gray-600">Position</p>
            <p class="font-medium text-gray-900">{{ userStore.profile.currentPosition }}</p>
          </div>
          <div v-if="userStore.profile.companyLocation">
            <p class="text-sm text-gray-600">Company Location</p>
            <p class="font-medium text-gray-900">{{ userStore.profile.companyLocation }}</p>
          </div>
          <div v-if="userStore.profile.salary">
            <p class="text-sm text-gray-600">Salary</p>
            <div v-if="userStore.profile.hideSalary" class="flex items-center gap-2">
              <p class="font-medium text-gray-500 italic">Hidden from public view</p>
              <svg
                class="w-4 h-4 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21"
                />
              </svg>
            </div>
            <p v-else class="font-medium text-gray-900">
              {{
                new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(
                  userStore.profile.salary,
                )
              }}
            </p>
          </div>
        </template>

        <!-- Self-Employed -->
        <template v-if="userStore.profile.employmentStatus === 'entrepreneur'">
          <div>
            <p class="text-sm text-gray-600">Business Name</p>
            <p class="font-medium text-gray-900">
              {{ userStore.profile.currentEmployer || 'N/A' }}
            </p>
          </div>
          <div>
            <p class="text-sm text-gray-600">Business Type</p>
            <p class="font-medium text-gray-900">{{ userStore.profile.businessType || 'N/A' }}</p>
          </div>
          <div v-if="userStore.profile.companySize">
            <p class="text-sm text-gray-600">Company Size (Employees)</p>
            <p class="font-medium text-gray-900">{{ userStore.profile.companySize }}</p>
          </div>
          <div v-if="userStore.profile.foundedYear">
            <p class="text-sm text-gray-600">Founded</p>
            <p class="font-medium text-gray-900">{{ userStore.profile.foundedYear }}</p>
          </div>
        </template>

        <!-- Studying -->
        <template v-if="userStore.profile.employmentStatus === 'continuing_study'">
          <div>
            <p class="text-sm text-gray-600">Institution</p>
            <p class="font-medium text-gray-900">{{ userStore.profile.institution }}</p>
          </div>
          <div>
            <p class="text-sm text-gray-600">Degree</p>
            <p class="font-medium text-gray-900">
              {{ userStore.profile.advancedStudyProgram || userStore.profile.degree }}
            </p>
          </div>
          <div v-if="userStore.profile.expectedGraduation">
            <p class="text-sm text-gray-600">Expected Graduation</p>
            <p class="font-medium text-gray-900">{{ userStore.profile.expectedGraduation }}</p>
          </div>
        </template>

        <!-- Job Seeking / Unemployed -->
        <template v-if="userStore.profile.employmentStatus === 'unemployed'">
          <div>
            <p class="text-sm text-gray-600">Status</p>
            <p class="font-medium text-green-600">Actively seeking opportunities</p>
          </div>
          <div v-if="userStore.profile.customStatus">
            <p class="text-sm text-gray-600">Details</p>
            <p class="font-medium text-gray-900">{{ userStore.profile.customStatus }}</p>
          </div>
        </template>

        <!-- Freelancer -->
        <template v-if="userStore.profile.employmentStatus === 'freelance'">
          <div class="md:col-span-2">
            <p class="text-sm text-gray-600">Services Offered</p>
            <p class="font-medium text-gray-900">
              {{ userStore.profile.freelanceServices || userStore.profile.customStatus }}
            </p>
          </div>
        </template>

        <!-- Student / Other -->
        <template v-if="userStore.profile.employmentStatus === 'student'">
          <div class="md:col-span-2">
            <p class="text-sm text-gray-600">Current Status</p>
            <p class="font-medium text-gray-900">
              {{ userStore.profile.customStatus || 'Student / Exploring' }}
            </p>
          </div>
        </template>
      </div>
    </BaseCard>

    <!-- Company Profile (Company Employees Only) -->
    <BaseCard v-if="authStore.isCompanyEmployee">
      <template #header>
        <div class="flex items-center justify-between">
          <h2 class="text-xl font-semibold">Company Profile</h2>
          <router-link to="/profile/company/edit">
            <BaseButton size="sm" variant="secondary">Edit Company Profile</BaseButton>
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
            <p class="text-sm text-gray-600">Company Name</p>
            <p class="font-semibold text-gray-900">
              {{
                userStore.companyProfile?.CompanyName ||
                userStore.companyProfile?.company_name ||
                userStore.companyProfile?.Name ||
                userStore.companyProfile?.name ||
                authStore.user?.companyName ||
                authStore.user?.company_name ||
                'Not Set'
              }}
            </p>
          </div>
          <div v-if="userStore.companyProfile?.IndustryType">
            <p class="text-sm text-gray-600">Industry</p>
            <p class="font-semibold text-gray-900">{{ userStore.companyProfile.IndustryType }}</p>
          </div>
          <div v-if="userStore.companyProfile?.EmployeeSize">
            <p class="text-sm text-gray-600">Company Size</p>
            <p class="font-semibold text-gray-900">
              {{ userStore.companyProfile.EmployeeSize }} employees
            </p>
          </div>
          <div v-if="userStore.companyProfile?.Location || userStore.companyProfile?.location">
            <p class="text-sm text-gray-600">Location</p>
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
        <h2 class="text-xl font-semibold">Company Information</h2>
      </template>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <p class="text-sm text-gray-600">Company</p>
          <p class="font-medium text-gray-900">{{ userStore.profile.currentEmployer }}</p>
        </div>
        <div>
          <p class="text-sm text-gray-600">Position</p>
          <p class="font-medium text-gray-900">{{ userStore.profile.currentPosition }}</p>
        </div>
        <div v-if="userStore.profile.industry">
          <p class="text-sm text-gray-600">Industry</p>
          <p class="font-medium text-gray-900">{{ userStore.profile.industry }}</p>
        </div>
        <div v-if="userStore.profile.location">
          <p class="text-sm text-gray-600">Location</p>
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
    employed: 'Employed',
    entrepreneur: 'Self-Employed / Entrepreneur',
    continuing_study: 'Continuing Education',
    unemployed: 'Job Seeking / Unemployed',
    freelance: 'Freelancer',
    student: 'Student / Other',
  }
  return labels[status] || 'Not Specified'
}
</script>
