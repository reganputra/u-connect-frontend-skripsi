<template>
  <div class="max-w-4xl mx-auto space-y-6">
    <div class="flex items-center justify-between">
      <h1 class="text-3xl font-bold text-gray-900">Edit Profile</h1>
      <router-link to="/profile">
        <BaseButton variant="secondary">Cancel</BaseButton>
      </router-link>
    </div>

    <BaseCard>
      <form @submit.prevent="handleSubmit" class="space-y-6">
        <!-- Profile Image Upload -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Profile Picture</label>
          <div class="flex items-center gap-6">
            <!-- Current/Preview Image -->
            <div class="flex-shrink-0">
              <img
                v-if="imagePreview || formData.profileImage"
                :src="imagePreview || formData.profileImage"
                alt="Profile"
                class="w-32 h-32 rounded-full object-cover border-4 border-gray-200"
              />
              <div
                v-else
                class="w-32 h-32 rounded-full bg-gradient-to-br from-blue-500 to-purple-500 flex items-center justify-center text-white text-4xl font-bold border-4 border-gray-200"
              >
                {{ formData.name.charAt(0) }}
              </div>
            </div>

            <!-- Upload Controls -->
            <div class="flex-1">
              <input
                type="file"
                ref="fileInput"
                @change="handleImageSelect"
                accept="image/*"
                class="hidden"
              />
              <div class="space-y-2">
                <BaseButton type="button" variant="secondary" @click="$refs.fileInput.click()">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      stroke-width="2"
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                  Change Photo
                </BaseButton>
                <button
                  v-if="imagePreview || formData.profileImage"
                  type="button"
                  @click="removeImage"
                  class="text-sm text-red-600 hover:text-red-700 block"
                >
                  Remove Photo
                </button>
                <p class="text-xs text-gray-500">JPG, PNG or GIF. Max size 5MB.</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Basic Information -->
        <div>
          <h3 class="text-lg font-semibold text-gray-900 mb-4">Basic Information</h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <BaseInput v-model="formData.name" label="Full Name" required />
            <BaseInput
              v-model="formData.email"
              label="Email"
              type="email"
              disabled
              hint="Email cannot be changed"
            />
          </div>
        </div>

        <!-- Academic Information -->
        <div v-if="!authStore.isCompanyEmployee">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">Academic Information</h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <BaseInput v-model="formData.major" label="Major" required />
            <BaseInput v-model="formData.faculty" label="Faculty" required />
            <BaseInput
              v-model.number="formData.graduationYear"
              label="Graduation Year"
              type="number"
              required
            />
          </div>
        </div>

        <!-- Employment Information (Alumni Only) -->
        <div v-if="authStore.user?.role === 'alumni'">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">Employment Information</h3>

          <!-- Employment Status Dropdown -->
          <div class="mb-4">
            <label class="block text-sm font-medium text-gray-700 mb-2">Employment Status</label>
            <select v-model="formData.employmentStatus" class="input" required>
              <option value="employed">Employed</option>
              <option value="self-employed">Self-Employed / Entrepreneur</option>
              <option value="studying">Continuing Education</option>
              <option value="job-seeking">Job Seeking</option>
              <option value="freelancer">Freelancer</option>
              <option value="other">Other</option>
            </select>
          </div>

          <!-- Conditional Fields Based on Employment Status -->

          <!-- Employed Fields -->
          <div
            v-if="formData.employmentStatus === 'employed'"
            class="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <BaseInput v-model="formData.company" label="Company Name" required />
            <BaseInput v-model="formData.jobTitle" label="Job Title" required />
            <BaseInput v-model="formData.location" label="Location" />
            <BaseInput v-model.number="formData.salary" label="Salary (Rp/Month)" type="number" />
          </div>

          <!-- Self-Employed Fields -->
          <div
            v-if="formData.employmentStatus === 'self-employed'"
            class="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <BaseInput v-model="formData.businessName" label="Business Name" required />
            <BaseInput v-model="formData.businessType" label="Business Type/Industry" required />
            <BaseInput v-model.number="formData.foundedYear" label="Founded Year" type="number" />
            <BaseInput v-model="formData.location" label="Location" />
          </div>

          <!-- Studying Fields -->
          <div
            v-if="formData.employmentStatus === 'studying'"
            class="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <BaseInput v-model="formData.institution" label="Institution Name" required />
            <BaseInput v-model="formData.degree" label="Degree/Program" required />
            <BaseInput
              v-model.number="formData.expectedGraduation"
              label="Expected Graduation Year"
              type="number"
            />
            <BaseInput v-model="formData.location" label="Location" />
          </div>

          <!-- Job Seeking Fields -->
          <div
            v-if="formData.employmentStatus === 'job-seeking'"
            class="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <BaseInput v-model="formData.targetRole" label="Target Role" required />
            <BaseInput v-model="formData.targetIndustry" label="Target Industry" />
            <BaseInput v-model="formData.availableFrom" label="Available From" type="date" />
            <BaseInput v-model="formData.location" label="Preferred Location" />
          </div>

          <!-- Freelancer Fields -->
          <div
            v-if="formData.employmentStatus === 'freelancer'"
            class="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <div class="md:col-span-2">
              <label class="block text-sm font-medium text-gray-700 mb-1">Services Offered</label>
              <input
                v-model="formData.freelanceServices"
                type="text"
                class="input"
                placeholder="e.g., Web Development, Consulting, Design"
                required
              />
              <p class="text-xs text-gray-500 mt-1">Separate services with commas</p>
            </div>
            <BaseInput v-model="formData.location" label="Location" />
          </div>

          <!-- Other Fields -->
          <div v-if="formData.employmentStatus === 'other'" class="grid grid-cols-1 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">Current Status</label>
              <textarea
                v-model="formData.customStatus"
                rows="2"
                class="input"
                placeholder="Describe your current situation..."
                required
              ></textarea>
            </div>
            <BaseInput v-model="formData.location" label="Location" />
          </div>

          <!-- Salary Privacy Toggle (Only for Employed) -->
          <div v-if="formData.employmentStatus === 'employed' && formData.salary" class="mt-4">
            <label class="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                v-model="formData.hideSalary"
                class="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <span class="text-sm text-gray-700">
                Hide salary from public view (visible to admins and for tracer study)
              </span>
            </label>
          </div>
        </div>

        <!-- Company Employee Information -->
        <div v-if="authStore.isCompanyEmployee">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">Company Details</h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <BaseInput v-model="formData.currentEmployer" label="Company Name" />
            <BaseInput v-model="formData.industry" label="Industry" />
            <BaseInput v-model="formData.currentPosition" label="Job Title" />
            <BaseInput v-model="formData.location" label="Location" />
          </div>
        </div>

        <!-- Bio -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">{{
            authStore.isCompanyEmployee ? 'Company Description' : 'Bio'
          }}</label>
          <textarea
            v-model="formData.bio"
            class="input min-h-24"
            placeholder="Tell us about yourself..."
          />
        </div>

        <!-- Skills -->
        <div v-if="!authStore.isCompanyEmployee">
          <label class="block text-sm font-medium text-gray-700 mb-2"
            >Skills (comma-separated)</label
          >
          <input
            v-model="formData.skills"
            type="text"
            class="input"
            placeholder="JavaScript, Vue.js, Python"
          />
          <p class="text-xs text-gray-500 mt-1">Separate skills with commas</p>
        </div>

        <!-- Social Links -->
        <div v-if="!authStore.isCompanyEmployee">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">Social Links</h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <BaseInput
              v-model="formData.linkedIn"
              label="LinkedIn URL"
              type="url"
              placeholder="https://linkedin.com/in/..."
            />
            <BaseInput
              v-model="formData.github"
              label="GitHub URL"
              type="url"
              placeholder="https://github.com/..."
            />
          </div>
        </div>

        <!-- Portfolio Section -->
        <div v-if="!authStore.isCompanyEmployee">
          <PortfolioManager
            v-if="userStore.profile"
            :user-id="userStore.profile.id || 0"
            :portfolio="userStore.profile.portfolio"
            :is-owner="true"
            @updated="refreshProfile"
          />
        </div>

        <!-- Actions -->
        <div class="flex justify-end gap-3 pt-6 border-t border-gray-200">
          <router-link to="/profile">
            <BaseButton type="button" variant="secondary">Cancel</BaseButton>
          </router-link>
          <BaseButton type="submit" variant="primary" :disabled="loading">
            <LoadingSpinner v-if="loading" class="w-5 h-5" />
            <span v-else>Save Changes</span>
          </BaseButton>
        </div>
      </form>
    </BaseCard>

    <!-- Success Modal -->
    <BaseModal :show="showSuccess" @close="$router.push('/profile')">
      <template #title>Profile Updated!</template>
      <p class="text-gray-700">Your profile has been updated successfully.</p>
      <template #footer>
        <BaseButton variant="primary" @click="$router.push('/profile')">View Profile</BaseButton>
      </template>
    </BaseModal>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { useAuthStore } from '@/stores/auth'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'
import PortfolioManager from '@/components/profile/PortfolioManager.vue'

const router = useRouter()
const userStore = useUserStore()
const authStore = useAuthStore()

const fileInput = ref(null)
const imagePreview = ref(null)
const loading = ref(false)
const showSuccess = ref(false)

const refreshProfile = () => {
  // Show success and redirect
  alert('Project added successfully!')
  router.push('/profile')
}

const formData = ref({
  name: userStore.profile.name,
  email: userStore.profile.email,
  profileImage: userStore.profile.profileImage,
  graduationYear: userStore.profile.graduationYear,
  major: userStore.profile.major,
  faculty: userStore.profile.faculty,

  // Employment Status
  employmentStatus: userStore.profile.employmentStatus || 'employed',

  // Employed fields
  company: userStore.profile.company,
  jobTitle: userStore.profile.jobTitle,
  salary: userStore.profile.salary,
  hideSalary: userStore.profile.hideSalary || false,

  // Self-employed fields
  businessName: userStore.profile.businessName || '',
  businessType: userStore.profile.businessType || '',
  foundedYear: userStore.profile.foundedYear || null,

  // Studying fields
  institution: userStore.profile.institution || '',
  degree: userStore.profile.degree || '',
  expectedGraduation: userStore.profile.expectedGraduation || null,

  // Job seeking fields
  targetRole: userStore.profile.targetRole || '',
  targetIndustry: userStore.profile.targetIndustry || '',
  availableFrom: userStore.profile.availableFrom || '',

  // Freelancer fields
  freelanceServices: userStore.profile.freelanceServices || '',

  // Other fields
  customStatus: userStore.profile.customStatus || '',

  // Company employee fields
  industry: userStore.profile.industry || '',
  currentEmployer: userStore.profile.currentEmployer,
  currentPosition: userStore.profile.currentPosition,

  // Common fields
  location: userStore.profile.location,
  skills: userStore.profile.skills.join(', '),
  bio: userStore.profile.bio,
  linkedIn: userStore.profile.linkedIn,
  github: userStore.profile.github,
})

const handleImageSelect = (event) => {
  const file = event.target.files[0]
  if (file) {
    // Check file size (5MB limit)
    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5MB')
      return
    }

    const reader = new FileReader()
    reader.onload = (e) => {
      imagePreview.value = e.target.result
      // In production, upload to server here
      formData.value.profileImage =
        'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop'
    }
    reader.readAsDataURL(file)
  }
}

const removeImage = () => {
  imagePreview.value = null
  formData.value.profileImage = ''
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

const handleSubmit = async () => {
  loading.value = true

  try {
    const updates = {
      ...formData.value,
      skills: formData.value.skills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    }

    userStore.updateProfile(updates)

    // Update profile image separately if changed
    if (imagePreview.value) {
      userStore.updateProfileImage(formData.value.profileImage)
    }

    showSuccess.value = true

    setTimeout(() => {
      router.push('/profile')
    }, 1500)
  } catch (error) {
    console.error('Error updating profile:', error)
    alert('Failed to update profile. Please try again.')
  } finally {
    loading.value = false
  }
}
</script>
