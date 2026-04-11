<template>
  <div class="max-w-4xl mx-auto space-y-6">
    <!-- Loading State -->
    <div v-if="loading" class="text-center py-12">
      <p class="text-gray-500">Loading profile...</p>
    </div>

    <!-- User Not Found -->
    <div v-else-if="!userProfile" class="text-center py-12">
      <h2 class="text-2xl font-bold text-gray-900 mb-2">User Not Found</h2>
      <p class="text-gray-600 mb-6">The user you're looking for doesn't exist.</p>
      <router-link to="/" class="btn btn-primary">Go to Dashboard</router-link>
    </div>

    <!-- Profile Content -->
    <div v-else>
      <!-- Header Card -->
      <BaseCard>
        <div class="flex flex-col md:flex-row gap-6">
          <!-- Profile Image -->
          <div class="flex-shrink-0">
            <img
              v-if="userProfile.photo"
              :src="userProfile.photo"
              :alt="userProfile.name"
              class="w-32 h-32 rounded-full object-cover border-4 border-gray-100"
            />
            <div
              v-else
              class="w-32 h-32 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-4xl font-bold"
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
                <div class="flex items-center gap-6 mb-4">
                  <div class="text-center">
                    <span class="block font-bold text-gray-900">{{
                      userProfile.followers?.length || 0
                    }}</span>
                    <span class="text-sm text-gray-500">Followers</span>
                  </div>
                  <div class="text-center">
                    <span class="block font-bold text-gray-900">{{
                      userProfile.following?.length || 0
                    }}</span>
                    <span class="text-sm text-gray-500">Following</span>
                  </div>
                </div>

                <!-- Follow Button -->
                <div v-if="authStore.user?.id !== userProfile.id">
                  <BaseButton
                    v-if="isFollowing"
                    variant="secondary"
                    :loading="followLoading"
                    @click="handleUnfollow"
                  >
                    Unfollow
                  </BaseButton>
                  <BaseButton
                    v-else
                    variant="primary"
                    :loading="followLoading"
                    @click="handleFollow"
                  >
                    Follow
                  </BaseButton>
                  <BaseButton variant="outline" class="ml-2" @click="handleMessage">
                    Message
                  </BaseButton>
                </div>
              </div>
            </div>

            <!-- Academic Info (Students/Alumni) -->
            <div v-if="userProfile.role !== 'company_employee'" class="space-y-2 text-gray-700">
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
                <span>{{ userProfile.major || userProfile.Major }} - {{ userProfile.faculty || userProfile.Faculty }}</span>
              </div>
              <div v-if="userProfile.graduationYear || userProfile.EnrollmentYear" class="flex items-center gap-2">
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
                <span>{{ (userProfile.role || userProfile.Role) === 'alumni' ? 'Class of' : 'Enrolled' }} {{ userProfile.graduationYear || userProfile.EnrollmentYear }}</span>
              </div>
            </div>

            <!-- Company Info (Company Employees) -->
            <div v-else class="space-y-2 text-gray-700">
              <div v-if="userProfile.companyProfile?.industry" class="flex items-center gap-2">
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
                <span>{{ userProfile.companyProfile.industry }}</span>
              </div>
              <div v-if="userProfile.companyProfile?.location" class="flex items-center gap-2">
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
                <span>{{ userProfile.companyProfile.location }}</span>
              </div>
            </div>
          </div>
        </div>
      </BaseCard>

      <!-- Company Profile Section (Company Employees Only) -->
      <BaseCard v-if="userProfile.role === 'company_employee' && userProfile.companyProfile">
        <template #header>
          <div class="flex items-center justify-between">
            <h2 class="text-xl font-semibold">Company Profile</h2>
            <router-link v-if="isOwnProfile" to="/profile/company/edit">
              <BaseButton size="sm" variant="secondary">Edit Company Profile</BaseButton>
            </router-link>
          </div>
        </template>

        <div class="space-y-4">
          <!-- Company Logo -->
          <div v-if="userProfile.companyProfile.logo" class="flex justify-center mb-4">
            <img
              :src="userProfile.companyProfile.logo"
              alt="Company Logo"
              class="w-32 h-32 object-contain rounded-lg border border-gray-200"
            />
          </div>

          <!-- Company Description -->
          <div v-if="userProfile.companyProfile.description">
            <p class="text-gray-700">{{ userProfile.companyProfile.description }}</p>
          </div>

          <!-- Company Details Grid -->
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
            <div v-if="userProfile.companyProfile.companySize">
              <p class="text-sm text-gray-500">Company Size</p>
              <p class="font-semibold text-gray-900">
                {{ userProfile.companyProfile.companySize }} employees
              </p>
            </div>
            <div v-if="userProfile.companyProfile.foundedYear">
              <p class="text-sm text-gray-500">Founded</p>
              <p class="font-semibold text-gray-900">
                {{ userProfile.companyProfile.foundedYear }}
              </p>
            </div>
            <div v-if="userProfile.companyProfile.website">
              <p class="text-sm text-gray-500">Website</p>
              <a
                :href="userProfile.companyProfile.website"
                target="_blank"
                class="font-semibold text-blue-600 hover:text-blue-800"
              >
                {{ userProfile.companyProfile.website }}
              </a>
            </div>
          </div>
        </div>
      </BaseCard>


        <!-- Bio & Location -->
        <BaseCard v-if="userProfile.bio || userProfile.location">
          <template #header>
            <h2 class="text-xl font-semibold">About</h2>
          </template>
          <div class="space-y-3">
            <p v-if="userProfile.bio" class="text-gray-700 leading-relaxed">{{ userProfile.bio }}</p>
            <div v-if="userProfile.location" class="flex items-center gap-2 text-gray-600">
              <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span>{{ userProfile.location }}</span>
            </div>
          </div>
        </BaseCard>

        <!-- Employment Information -->
        <BaseCard v-if="userProfile.jobStatus === 'employed'">
          <template #header>
            <h2 class="text-xl font-semibold">Employment</h2>
          </template>
          <div class="space-y-3">
            <div v-if="userProfile.currentPosition" class="flex items-center gap-2">
              <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
              </svg>
              <span class="font-medium">{{ userProfile.currentPosition }}</span>
              <span v-if="userProfile.currentEmployer" class="text-gray-500">at {{ userProfile.currentEmployer }}</span>
            </div>
            <div v-if="userProfile.companyLocation" class="flex items-center gap-2 text-gray-600">
              <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span>{{ userProfile.companyLocation }}</span>
            </div>
          </div>
        </BaseCard>

        <!-- Entrepreneur / Business -->
        <BaseCard v-if="userProfile.jobStatus === 'entrepreneur'">
          <template #header>
            <h2 class="text-xl font-semibold">Business</h2>
          </template>
          <div class="space-y-3">
            <div v-if="userProfile.industryName" class="flex items-center gap-2">
              <svg class="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
              <span class="font-medium">{{ userProfile.industryName }}</span>
              <span v-if="userProfile.industryType" class="badge badge-secondary ml-1">{{ userProfile.industryType }}</span>
            </div>
            <p v-if="userProfile.companySize" class="text-gray-600 text-sm">Company size: {{ userProfile.companySize }} employees</p>
          </div>
        </BaseCard>

        <!-- Continuing Study -->
        <BaseCard v-if="userProfile.jobStatus === 'continuing_study'">
          <template #header>
            <h2 class="text-xl font-semibold">Education</h2>
          </template>
          <div class="space-y-2 text-gray-700">
            <p v-if="userProfile.institutionName" class="font-medium">{{ userProfile.institutionName }}</p>
            <p v-if="userProfile.advancedStudyProgram">{{ userProfile.advancedStudyProgram }}</p>
            <p v-if="userProfile.educationalLevel" class="text-sm text-gray-500">{{ userProfile.educationalLevel }}</p>
            <p v-if="userProfile.expectedGraduationYear" class="text-sm text-gray-500">Expected graduation: {{ userProfile.expectedGraduationYear }}</p>
          </div>
        </BaseCard>

        <!-- Status (Unemployed / Freelance) -->
        <BaseCard v-if="userProfile.jobStatus === 'unemployed' || userProfile.jobStatus === 'freelance'">
          <template #header>
            <h2 class="text-xl font-semibold">Current Status</h2>
          </template>
          <div class="flex items-center gap-3">
            <span class="badge badge-secondary capitalize">{{ userProfile.jobStatus }}</span>
            <p v-if="userProfile.statusDescription" class="text-gray-600">{{ userProfile.statusDescription }}</p>
          </div>
        </BaseCard>

        <!-- Skills -->
        <BaseCard v-if="userProfile.skills && userProfile.skills.length > 0">
          <template #header>
            <h2 class="text-xl font-semibold">Skills</h2>
          </template>
          <div class="flex flex-wrap gap-2">
            <span v-for="skill in userProfile.skills" :key="skill" class="badge badge-primary text-sm">{{ skill }}</span>
          </div>
        </BaseCard>

        <!-- Interests -->
        <BaseCard v-if="userProfile.interests && userProfile.interests.length > 0">
          <template #header>
            <h2 class="text-xl font-semibold">Interests</h2>
          </template>
          <div class="flex flex-wrap gap-2">
            <span v-for="interest in userProfile.interests" :key="interest" class="badge badge-secondary text-sm">{{ interest }}</span>
          </div>
        </BaseCard>

        <!-- Mentor Info -->
        <BaseCard v-if="userProfile.mentorDescription">
          <template #header>
            <h2 class="text-xl font-semibold">Mentoring</h2>
          </template>
          <div class="space-y-2">
            <p class="text-gray-700">{{ userProfile.mentorDescription }}</p>
            <p v-if="userProfile.mentorQuota" class="text-sm text-gray-500">Accepts up to {{ userProfile.mentorQuota }} mentee(s)</p>
          </div>
        </BaseCard>

        <!-- Experience -->
        <BaseCard v-if="userProfile.experiences && userProfile.experiences.length > 0">
          <template #header>
            <h2 class="text-xl font-semibold">Experience</h2>
          </template>
          <div class="space-y-4">
            <div v-for="exp in userProfile.experiences" :key="exp.ID || exp.id" class="border-l-2 border-blue-200 pl-4">
              <p class="font-semibold text-gray-900">{{ exp.Position || exp.position }}</p>
              <p class="text-gray-600">{{ exp.CompanyName || exp.company_name }}</p>
              <p class="text-sm text-gray-500">
                {{ exp.StartYear || exp.start_year }} –
                {{ exp.EndYear || exp.end_year || 'Present' }}
              </p>
              <p v-if="exp.Description || exp.description" class="text-sm text-gray-600 mt-1">{{ exp.Description || exp.description }}</p>
            </div>
          </div>
        </BaseCard>

        <!-- Portfolio -->
        <BaseCard v-if="userProfile.portfolio && userProfile.portfolio.length > 0">
          <template #header>
            <h2 class="text-xl font-semibold">Portfolio</h2>
          </template>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div v-for="item in userProfile.portfolio" :key="item.ID || item.id" class="border border-gray-200 rounded-lg overflow-hidden">
              <img v-if="item.MediaURL || item.media_url" :src="item.MediaURL || item.media_url" :alt="item.Title || item.title" class="w-full h-40 object-cover" />
              <div class="p-3">
                <p class="font-semibold text-gray-900">{{ item.Title || item.title }}</p>
                <p v-if="item.Category || item.category" class="text-xs text-gray-500 mb-1">{{ item.Category || item.category }}</p>
                <p v-if="item.Description || item.description" class="text-sm text-gray-600 line-clamp-2">{{ item.Description || item.description }}</p>
                <a v-if="item.Link || item.link" :href="item.Link || item.link" target="_blank" class="text-blue-600 text-sm hover:underline mt-2 inline-block">View Project →</a>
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

const isFollowing = computed(() => {
  if (!userProfile.value || !authStore.user) return false
  return userProfile.value.followers?.some(f => f.ID === authStore.user.id || f.id === authStore.user.id)
})

const handleFollow = async () => {
  if (!authStore.user) return
  followLoading.value = true

  const success = await userStore.followUser(userProfile.value.id)
  if (success) {
    // Refresh local profile data to show updated counts
    userProfile.value = await userStore.getUserById(userProfile.value.id)
  }
  followLoading.value = false
}

const handleUnfollow = async () => {
  if (!authStore.user) return
  followLoading.value = true

  const success = await userStore.unfollowUser(userProfile.value.id)
  if (success) {
    userProfile.value = await userStore.getUserById(userProfile.value.id)
  }
  followLoading.value = false
}

const handleMessage = async () => {
  if (!authStore.user) return

  // Check if current user follows the profile user - using the real WS endpoint fallback will handle it natively,
  // but we can locally infer it from userProfile's follower array too.
  const isFollowingLocally = userProfile.value.followers?.some(f => f.ID === authStore.user.id || f.id === authStore.user.id)

  if (!isFollowingLocally) {
    // Show alert and offer to follow
    if (
      confirm(
        `You need to follow ${userProfile.value.name} before sending a message. Would you like to follow them now?`,
      )
    ) {
      handleFollow().then(() => {
        // After following, navigate to chat
        router.push(`/chat/${userProfile.value.id}`)
      })
    }
  } else {
    // Already following, go to chat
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
  return 'badge-secondary'
})

onMounted(async () => {
  const userId = parseInt(route.params.userId)
  const directoryStore = useDirectoryStore()

  console.log('[UserProfile] Loading profile for userId:', userId)

  // Fetch profile and portfolio in parallel
  const [raw, portfolio] = await Promise.all([
    directoryStore.fetchUserById(userId),
    directoryStore.fetchUserPortfolio(userId),
  ])

  console.log('[UserProfile] raw profile response:', raw)
  console.log('[UserProfile] portfolio response:', portfolio)

  if (raw) {
    // Flat shape — same as GET /api/profile response
    const u = raw.User || {}
    console.log('[UserProfile] User sub-object:', u)

    userProfile.value = {
      id: raw.UserID || raw.ID,
      name: u.Name || u.name,
      email: u.Email || u.email,
      role: u.Role || u.role,
      photo: raw.ProfilePicture || raw.PictureURL || null,
      bio: raw.Bio || null,
      location: raw.Location || null,
      // Academic
      faculty: u.Faculty || null,
      major: u.Major || null,
      enrollmentYear: u.YearEnroll || null,
      // Employment
      jobStatus: raw.JobStatus || null,
      currentPosition: raw.Position || null,
      currentEmployer: raw.CompanyName || null,
      companyLocation: raw.CompanyLocation || null,
      companySize: raw.CompanySize || null,
      industryName: raw.IndustryName || null,
      industryType: raw.IndustryType || null,
      salary: raw.Salary || null,
      // Study
      educationalLevel: raw.EducationalLevel || null,
      advancedStudyProgram: raw.AdvancedStudyProgram || null,
      institutionName: raw.InstitutionName || null,
      expectedGraduationYear: raw.ExpectedGraduationYear || null,
      // Skills & Interests
      skills: raw.Skills ? raw.Skills.split(',').map(s => s.trim()).filter(Boolean) : [],
      interests: raw.Interests ? raw.Interests.split(',').map(s => s.trim()).filter(Boolean) : [],
      // Mentoring
      mentorQuota: raw.MentorQuota || null,
      mentorDescription: raw.MentorDescription || null,
      statusDescription: raw.StatusDescription || null,
      // Experiences from profile + Portfolio from separate endpoint
      experiences: raw.Experiences || [],
      portfolio: portfolio,
    }

    console.log('[UserProfile] mapped userProfile:', userProfile.value)
  } else {
    console.warn('[UserProfile] No profile data returned — showing null state')
    userProfile.value = null
  }

  loading.value = false
})
</script>
