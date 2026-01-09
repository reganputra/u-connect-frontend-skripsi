<template>
  <div class="max-w-4xl mx-auto space-y-6">
    <!-- Profile Header -->
    <BaseCard>
      <div class="flex items-start gap-6 mb-6">
        <!-- Profile Image -->
        <div class="flex-shrink-0">
          <img
            v-if="userStore.profile.profileImage"
            :src="userStore.profile.profileImage"
            :alt="userStore.profile.name"
            class="w-32 h-32 rounded-full object-cover border-4 border-white shadow-lg"
          />
          <div
            v-else
            class="w-32 h-32 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-4xl font-bold border-4 border-white shadow-lg"
          >
            {{ userStore.profile.name.charAt(0) }}
          </div>
        </div>

        <!-- Profile Info -->
        <div class="flex-1">
          <div class="flex items-start justify-between mb-4">
            <div>
              <h1 class="text-3xl font-bold text-gray-900">{{ userStore.profile.name }}</h1>
              <p class="text-gray-600 mt-1">{{ userStore.profile.email }}</p>
              <p class="text-sm text-gray-500 mt-1">
                {{ userStore.profile.currentPosition }} at {{ userStore.profile.currentEmployer }}
              </p>
            </div>
            <router-link to="/profile/edit">
              <BaseButton variant="primary">Edit Profile</BaseButton>
            </router-link>
          </div>

          <p v-if="userStore.profile.bio" class="text-gray-700 mb-4">{{ userStore.profile.bio }}</p>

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
              Class of {{ userStore.profile.classOf }}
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
        </div>
      </div>
      <!-- Links -->
      <div
        v-if="userStore.profile.linkedIn || userStore.profile.github"
        class="pt-6 border-t border-gray-200"
      >
        <h2 class="text-lg font-semibold text-gray-900 mb-3">Links</h2>
        <div class="flex gap-4">
          <a
            v-if="userStore.profile.linkedIn"
            :href="userStore.profile.linkedIn"
            target="_blank"
            class="text-blue-600 hover:text-blue-700 flex items-center gap-2"
          >
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path
                d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"
              />
            </svg>
            LinkedIn
          </a>
          <a
            v-if="userStore.profile.github"
            :href="userStore.profile.github"
            target="_blank"
            class="text-gray-700 hover:text-gray-900 flex items-center gap-2"
          >
            <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path
                d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"
              />
            </svg>
            GitHub
          </a>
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
          <p class="font-medium text-gray-900">{{ userStore.profile.major }}</p>
        </div>
        <div>
          <p class="text-sm text-gray-600">Faculty</p>
          <p class="font-medium text-gray-900">{{ userStore.profile.faculty }}</p>
        </div>
        <div>
          <p class="text-sm text-gray-600">Class of</p>
          <p class="font-medium text-gray-900">{{ userStore.profile.classOf }}</p>
        </div>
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
        <!-- Company Logo -->
        <div v-if="authStore.user?.companyProfile?.logo" class="flex justify-center mb-4">
          <img
            :src="authStore.user.companyProfile.logo"
            alt="Company Logo"
            class="w-32 h-32 object-contain rounded-lg border border-gray-200"
          />
        </div>

        <!-- Company Description -->
        <div v-if="authStore.user?.companyProfile?.description">
          <p class="text-gray-700">{{ authStore.user.companyProfile.description }}</p>
        </div>

        <!-- Company Details Grid -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
          <div>
            <p class="text-sm text-gray-600">Company Name</p>
            <p class="font-semibold text-gray-900">{{ authStore.user?.name }}</p>
          </div>
          <div v-if="authStore.user?.companyProfile?.industry">
            <p class="text-sm text-gray-600">Industry</p>
            <p class="font-semibold text-gray-900">{{ authStore.user.companyProfile.industry }}</p>
          </div>
          <div v-if="authStore.user?.companyProfile?.companySize">
            <p class="text-sm text-gray-600">Company Size</p>
            <p class="font-semibold text-gray-900">
              {{ authStore.user.companyProfile.companySize }} employees
            </p>
          </div>
          <div v-if="authStore.user?.companyProfile?.foundedYear">
            <p class="text-sm text-gray-600">Founded</p>
            <p class="font-semibold text-gray-900">
              {{ authStore.user.companyProfile.foundedYear }}
            </p>
          </div>
          <div v-if="authStore.user?.companyProfile?.location">
            <p class="text-sm text-gray-600">Location</p>
            <p class="font-semibold text-gray-900">{{ authStore.user.companyProfile.location }}</p>
          </div>
          <div v-if="authStore.user?.companyProfile?.website">
            <p class="text-sm text-gray-600">Website</p>
            <a
              :href="authStore.user.companyProfile.website"
              target="_blank"
              class="font-semibold text-blue-600 hover:text-blue-800"
            >
              {{ authStore.user.companyProfile.website }}
            </a>
          </div>
        </div>
      </div>
    </BaseCard>

    <!-- Employment Information -->
    <BaseCard v-if="userStore.profile.role === 'alumni'">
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
            <p class="font-medium text-gray-900">{{ userStore.profile.company }}</p>
          </div>
          <div>
            <p class="text-sm text-gray-600">Position</p>
            <p class="font-medium text-gray-900">{{ userStore.profile.jobTitle }}</p>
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
        <template v-if="userStore.profile.employmentStatus === 'self-employed'">
          <div>
            <p class="text-sm text-gray-600">Business Name</p>
            <p class="font-medium text-gray-900">{{ userStore.profile.businessName }}</p>
          </div>
          <div>
            <p class="text-sm text-gray-600">Business Type</p>
            <p class="font-medium text-gray-900">{{ userStore.profile.businessType }}</p>
          </div>
          <div v-if="userStore.profile.foundedYear">
            <p class="text-sm text-gray-600">Founded</p>
            <p class="font-medium text-gray-900">{{ userStore.profile.foundedYear }}</p>
          </div>
        </template>

        <!-- Studying -->
        <template v-if="userStore.profile.employmentStatus === 'studying'">
          <div>
            <p class="text-sm text-gray-600">Institution</p>
            <p class="font-medium text-gray-900">{{ userStore.profile.institution }}</p>
          </div>
          <div>
            <p class="text-sm text-gray-600">Program</p>
            <p class="font-medium text-gray-900">{{ userStore.profile.degree }}</p>
          </div>
          <div v-if="userStore.profile.expectedGraduation">
            <p class="text-sm text-gray-600">Expected Graduation</p>
            <p class="font-medium text-gray-900">{{ userStore.profile.expectedGraduation }}</p>
          </div>
        </template>

        <!-- Job Seeking -->
        <template v-if="userStore.profile.employmentStatus === 'job-seeking'">
          <div>
            <p class="text-sm text-gray-600">Status</p>
            <p class="font-medium text-green-600">Actively seeking opportunities</p>
          </div>
          <div v-if="userStore.profile.targetRole">
            <p class="text-sm text-gray-600">Target Role</p>
            <p class="font-medium text-gray-900">{{ userStore.profile.targetRole }}</p>
          </div>
          <div v-if="userStore.profile.targetIndustry">
            <p class="text-sm text-gray-600">Target Industry</p>
            <p class="font-medium text-gray-900">{{ userStore.profile.targetIndustry }}</p>
          </div>
        </template>

        <!-- Freelancer -->
        <template v-if="userStore.profile.employmentStatus === 'freelancer'">
          <div class="md:col-span-2">
            <p class="text-sm text-gray-600">Services Offered</p>
            <p class="font-medium text-gray-900">{{ userStore.profile.freelanceServices }}</p>
          </div>
        </template>

        <!-- Other -->
        <template v-if="userStore.profile.employmentStatus === 'other'">
          <div class="md:col-span-2">
            <p class="text-sm text-gray-600">Current Status</p>
            <p class="font-medium text-gray-900">{{ userStore.profile.customStatus }}</p>
          </div>
        </template>

        <!-- Location (Common for all) -->
        <div v-if="userStore.profile.location">
          <p class="text-sm text-gray-600">Location</p>
          <p class="font-medium text-gray-900">{{ userStore.profile.location }}</p>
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
import { useUserStore } from '@/stores/user'
import { useAuthStore } from '@/stores/auth'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import PortfolioManager from '@/components/profile/PortfolioManager.vue'

const userStore = useUserStore()
const authStore = useAuthStore()

const getEmploymentStatusLabel = (status) => {
  const labels = {
    employed: 'Employed',
    'self-employed': 'Self-Employed / Entrepreneur',
    studying: 'Continuing Education',
    'job-seeking': 'Job Seeking',
    freelancer: 'Freelancer',
    other: 'Other',
  }
  return labels[status] || 'Not Specified'
}
</script>
