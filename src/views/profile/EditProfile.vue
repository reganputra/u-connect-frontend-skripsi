<template>
  <div class="max-w-4xl mx-auto space-y-6">
    <div class="flex items-center justify-between">
      <h1 class="text-3xl font-bold text-gray-900">Edit Profil</h1>
      <router-link to="/profile">
        <BaseButton variant="secondary">Batal</BaseButton>
      </router-link>
    </div>

    <BaseCard>
      <form @submit.prevent="handleSubmit" class="space-y-6">
        <!-- Profile Image Upload -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Foto Profil</label>
          <div class="flex items-center gap-6">
            <!-- Current/Preview Image -->
            <div class="shrink-0">
              <img
                v-if="imagePreview || formData.profileImage"
                :src="imagePreview || formData.profileImage"
                alt="Profile"
                class="w-32 h-32 rounded-full object-cover border-4 border-gray-200 shrink-0"
              />
              <div
                v-else
                class="w-32 h-32 rounded-full bg-linear-to-br from-blue-500 to-blue-500 flex items-center justify-center text-white text-4xl font-bold border-4 border-gray-200"
              >
                {{ (formData.name || '?').charAt(0).toUpperCase() }}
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
                  Ganti Foto
                </BaseButton>
                <button
                  v-if="imagePreview || formData.profileImage"
                  type="button"
                  @click="removeImage"
                  class="text-sm text-red-600 hover:text-red-700 block"
                >
                  Hapus Foto
                </button>
                <p class="text-xs text-gray-500">JPG, PNG atau GIF. Ukuran maksimal 5MB.</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Basic Information -->
        <div>
          <h3 class="text-lg font-semibold text-gray-900 mb-4">Informasi Dasar</h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <BaseInput v-model="formData.name" label="Nama Lengkap" required />
            <BaseInput
              v-model="formData.email"
              label="Email"
              type="email"
              disabled
              hint="Email tidak dapat diubah"
            />
            <BaseInput
              v-model="formData.location"
              label="Lokasi Pengguna"
              placeholder="contoh: Jakarta, Indonesia"
            />
            <BaseInput
              v-model="formData.linkedIn"
              label="Tautan LinkedIn"
              placeholder="contoh: https://linkedin.com/in/username"
            />
            <BaseInput
              v-model="formData.github"
              label="Tautan GitHub"
              placeholder="contoh: https://github.com/username"
            />
          </div>
        </div>

        <!-- Academic Information -->
        <div v-if="!authStore.isCompanyEmployee">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">Informasi Akademik</h3>
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <BaseInput
              v-model="formData.major"
              label="Major"
              disabled
              hint="Hubungi admin untuk mengubah"
            />
            <BaseInput
              v-model="formData.faculty"
              label="Faculty"
              disabled
              hint="Hubungi admin untuk mengubah"
            />
            <BaseInput
              v-model.number="formData.enrollmentYear"
              label="Enrollment Year"
              type="number"
              disabled
              hint="Hubungi admin untuk mengubah"
            />
          </div>
        </div>

        <!-- Employment Information (Alumni Only) -->
        <div v-if="authStore.user?.role === 'alumni'">
          <h3 class="text-lg font-semibold text-gray-900 mb-4">Informasi Pekerjaan</h3>

          <!-- Employment Status Dropdown -->
          <div class="mb-4">
            <label class="block text-sm font-medium text-gray-700 mb-2">Status Pekerjaan</label>
            <select v-model="formData.employmentStatus" class="input" required>
              <option value="employed">Bekerja</option>
              <option value="entrepreneur">Wirausaha</option>
              <option value="continuing_study">Melanjutkan Pendidikan</option>
              <option value="unemployed">Mencari Kerja</option>
              <option value="freelance">Freelance</option>
            </select>
          </div>

          <!-- Conditional Fields Based on Employment Status -->

          <!-- Employed Fields -->
          <div
            v-if="formData.employmentStatus === 'employed'"
            class="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <BaseInput v-model="formData.company" label="Nama Perusahaan" required />
            <BaseInput v-model="formData.jobTitle" label="Jabatan" required />
            <BaseInput v-model="formData.companyLocation" label="Lokasi Perusahaan" />
            <BaseInput
              v-model="formData.industryType"
              label="Jenis Industri"
              placeholder="contoh: B2B, B2C, SaaS"
            />
          </div>

          <!-- Entrepreneur / Self-Employed Fields -->
          <div
            v-if="formData.employmentStatus === 'entrepreneur'"
            class="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <BaseInput v-model="formData.businessName" label="Nama Bisnis" required />
            <BaseInput v-model="formData.businessType" label="Jenis Bisnis/Industri" required />
            <BaseInput
              v-model.number="formData.companySize"
              label="Ukuran Perusahaan (Karyawan)"
              type="number"
            />
            <BaseInput v-model.number="formData.foundedYear" label="Tahun Berdiri" type="number" />
          </div>

          <!-- Studying Fields -->
          <div
            v-if="formData.employmentStatus === 'continuing_study'"
            class="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <BaseInput v-model="formData.institution" label="Nama Institusi" required />
            <BaseInput v-model="formData.degree" label="Gelar" required />
            <BaseInput
              v-model.number="formData.expectedGraduation"
              label="Tahun Lulus Diharapkan"
              type="number"
            />
          </div>

          <!-- Unemployed Fields -->
          <div
            v-if="formData.employmentStatus === 'unemployed'"
            class="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <div class="md:col-span-2">
              <label class="block text-sm font-medium text-gray-700 mb-1">Deskripsi Status</label>
              <input
                v-model="formData.customStatus"
                type="text"
                class="input"
                placeholder="contoh: Aktif mencari posisi Backend"
                required
              />
            </div>
          </div>

          <!-- Freelancer Fields -->
          <div
            v-if="formData.employmentStatus === 'freelance'"
            class="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <div class="md:col-span-2">
              <label class="block text-sm font-medium text-gray-700 mb-1">Layanan Ditawarkan</label>
              <input
                v-model="formData.freelanceServices"
                type="text"
                class="input"
                placeholder="contoh: Pengembangan Web, Konsultasi, Desain"
                required
              />
              <p class="text-xs text-gray-500 mt-1">Pisahkan layanan dengan koma</p>
            </div>
          </div>
        </div>

        <!-- Bio -->
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">{{
            authStore.isCompanyEmployee ? 'Deskripsi Perusahaan' : 'Bio'
          }}</label>
          <textarea
            v-model="formData.bio"
            class="input min-h-24"
            placeholder="Ceritakan tentang diri Anda..."
          />
        </div>

        <!-- Skills -->
        <div v-if="!authStore.isCompanyEmployee">
          <label class="block text-sm font-medium text-gray-700 mb-2"
            >Keahlian (pisahkan dengan koma)</label
          >
          <div class="p-3 bg-purple-50 border border-purple-100 rounded-lg text-purple-800 text-xs mb-3 flex items-start gap-2 shadow-xs">
            <span class="text-base leading-none">💡</span>
            <div>
              <strong>Tips Pengisian Keahlian:</strong> Tuliskan keahlian (skills) yang benar-benar Anda kuasai. Menuliskan keahlian secara akurat membantu sistem memberikan rekomendasi mentor/mentee yang sesuai dan kredibel.
            </div>
          </div>
          <input
            v-model="formData.skills"
            type="text"
            class="input"
            placeholder="JavaScript, Vue.js, Python"
          />
          <p class="text-xs text-gray-500 mt-1">Pisahkan keahlian dengan koma</p>
        </div>

        <!-- Interests -->
        <div v-if="!authStore.isCompanyEmployee">
          <label class="block text-sm font-medium text-gray-700 mb-2"
            >Minat (pisahkan dengan koma)</label
          >
          <input
            v-model="formData.interests"
            type="text"
            class="input"
            placeholder="Machine Learning, Open Source, UI/UX"
          />
          <p class="text-xs text-gray-500 mt-1">Pisahkan minat dengan koma</p>
        </div>

        <!-- Career Interests (for mentor recommendation - students only) -->
        <div v-if="!authStore.isCompanyEmployee && authStore.user?.role === 'student'">
          <label class="block text-sm font-medium text-gray-700 mb-2"
            >Minat Karir (pisahkan dengan koma)</label
          >
          <input
            v-model="formData.careerInterests"
            type="text"
            class="input"
            placeholder="Data Scientist, Backend Developer, Product Manager"
          />
          <p class="text-xs text-gray-500 mt-1">Tujuan karir untuk pencocokan mentor</p>
        </div>

        <!-- Experience Section -->
        <div v-if="!authStore.isCompanyEmployee" class="pt-6 border-t border-gray-200 mt-6">
          <ExperienceManager
            v-if="userStore.profile"
            :user-id="userStore.profile.id || 0"
            :experiences="userStore.profile.experiences"
            :is-owner="true"
            @updated="refreshProfile"
          />
        </div>

        <!-- Portfolio Section -->
        <div v-if="!authStore.isCompanyEmployee" class="pt-6 border-t border-gray-200 mt-6">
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
            <BaseButton type="button" variant="secondary">Batal</BaseButton>
          </router-link>
          <BaseButton type="submit" variant="primary" :loading="loading">
            Simpan Perubahan
          </BaseButton>
        </div>
      </form>
    </BaseCard>

    <!-- Success Modal -->
    <BaseModal :show="showSuccess" @close="$router.push('/profile')">
      <template #title>Profil Diperbarui!</template>
      <p class="text-gray-700">Profil Anda telah berhasil diperbarui.</p>
      <template #footer>
        <BaseButton variant="primary" @click="$router.push('/profile')">Lihat Profil</BaseButton>
      </template>
    </BaseModal>

    <!-- Image Cropper Modal -->
    <ImageCropper
      v-model="showCropper"
      :src="cropperSrc"
      :aspect-ratio="1"
      title="Potong Foto Profil"
      @crop="handleCropComplete"
      @skip="handleSkipCrop"
    />

    <!-- Alert Modal -->
    <AlertModal
      v-model="alertState.show"
      :title="alertState.title"
      :message="alertState.message"
      :confirm-text="alertState.confirmText"
      @close="alertState.show = false"
    />
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '@/stores/user'
import { useAuthStore } from '@/stores/auth'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import ImageCropper from '@/components/ui/ImageCropper.vue'
import PortfolioManager from '@/components/profile/PortfolioManager.vue'
import ExperienceManager from '@/components/profile/ExperienceManager.vue'
import AlertModal from '@/components/ui/AlertModal.vue'
import { useAlert } from '@/composables/useAlert.js'

const router = useRouter()
const userStore = useUserStore()
const authStore = useAuthStore()
const { showAlert, alertState } = useAlert()

const fileInput = ref(null)
const imagePreview = ref(null)
const selectedFile = ref(null)
const loading = ref(false)
const showSuccess = ref(false)
const isDataLoaded = ref(false)

// Image Cropper State
const showCropper = ref(false)
const cropperSrc = ref('')
const currentFile = ref(null)

const refreshProfile = () => {
  showAlert('Project added successfully!', 'Success')
  router.push('/profile')
}

const formData = ref({})

onMounted(async () => {
  const prof = await userStore.fetchMyProfile(authStore.user?.role)
  if (prof || authStore.user) {
    const user = authStore.user || {}
    const p = prof || {}
    formData.value = {
      name: p.name || user.name || '',
      email: p.email || user.email || '',
      profileImage: p.picture || p.photo || p.profileImage || user.photo || user.picture || '',

      employmentStatus: p.employmentStatus || '',

      major: user.major || p.major || '',
      faculty: user.faculty || p.faculty || '',
      enrollmentYear: user.enrollmentYear || user.year_enroll || p.graduationYear || '',

      companyLocation: p.companyLocation || '',
      company: p.currentEmployer || p.company || '',
      jobTitle: p.currentPosition || p.jobTitle || '',
      businessType: p.businessType || p.industry || '',
      companySize: p.companySize || null,
      foundedYear: p.foundedYear || '',

      institution: p.institution || '',
      degree: p.degree || '',
      expectedGraduation: p.expectedGraduation || '',

      targetRole: p.targetRole || '',
      targetIndustry: p.targetIndustry || '',
      availableFrom: p.availableFrom || '',

      freelanceServices: p.freelanceServices || '',
      customStatus: p.customStatus || '',

      industry: p.industry || '',
      currentEmployer: p.currentEmployer || '',
      currentPosition: p.currentPosition || '',

      location: p.location || '',
      skills: Array.isArray(p.skills) ? p.skills.join(', ') : p.skills || '',
      interests: Array.isArray(p.interests) ? p.interests.join(', ') : p.interests || '',
      careerInterests: Array.isArray(p.careerInterests)
        ? p.careerInterests.join(', ')
        : p.careerInterests || '',
      bio: p.bio || '',
      linkedIn: p.linkedIn || '',
      github: p.github || '',
      industryType: p.industry_type || '',
    }
  }
  isDataLoaded.value = true
})

const handleImageSelect = (event) => {
  const file = event.target.files[0]
  if (file) {
    if (file.size > 5 * 1024 * 1024) {
      showAlert('File size must be less than 5MB', 'Error')
      return
    }

    currentFile.value = file
    const reader = new FileReader()
    reader.onload = (e) => {
      cropperSrc.value = e.target.result
      showCropper.value = true
    }
    reader.readAsDataURL(file)

    // Reset input
    event.target.value = ''
  }
}

const handleSkipCrop = () => {
  selectedFile.value = currentFile.value
  imagePreview.value = cropperSrc.value
  showCropper.value = false
  currentFile.value = null
}

const handleCropComplete = (result) => {
  selectedFile.value = result.file
  imagePreview.value = result.dataUrl
  showCropper.value = false
}

const removeImage = () => {
  imagePreview.value = null
  selectedFile.value = null
  formData.value.profileImage = ''
  if (fileInput.value) {
    fileInput.value.value = ''
  }
}

const handleSubmit = async () => {
  loading.value = true

  try {
    const fd = new FormData()

    fd.append('job_status', formData.value.employmentStatus || 'student')

    fd.append('name', formData.value.name || '')
    fd.append('bio', formData.value.bio || '')

    // File uploaded
    if (selectedFile.value) {
      fd.append('picture', selectedFile.value)
    }

    fd.append('skills', formData.value.skills || '')
    fd.append('interests', formData.value.interests || '')
    fd.append('career_interests', (authStore.user?.role === 'student' ? formData.value.careerInterests : '') || '')
    fd.append('location', formData.value.location || '')
    fd.append('linkedin_url', formData.value.linkedIn || '')
    fd.append('github_url', formData.value.github || '')

    if (formData.value.employmentStatus === 'employed') {
      fd.append('position', formData.value.jobTitle || '')
      fd.append('company_name', formData.value.company || '')
      if (formData.value.companyLocation)
        fd.append('company_location', formData.value.companyLocation)
      if (formData.value.industryType) fd.append('industry_type', formData.value.industryType)
    } else if (formData.value.employmentStatus === 'entrepreneur') {
      fd.append(
        'industry_name',
        formData.value.businessType || formData.value.businessName || 'Other',
      )
      if (formData.value.businessName) fd.append('company_name', formData.value.businessName) // Sometimes backend might accept this depending on strict clear logic, so we send it but don't depend on it
      if (formData.value.companySize)
        fd.append('company_size', formData.value.companySize.toString())
      if (formData.value.foundedYear)
        fd.append('year_founding', formData.value.foundedYear.toString())
    } else if (formData.value.employmentStatus === 'continuing_study') {
      fd.append('educational_level', formData.value.degree || 'Degree Program')
      fd.append('advanced_study_program', formData.value.degree || 'Degree Program')
      fd.append('institution_name', formData.value.institution || 'University')
      if (formData.value.expectedGraduation)
        fd.append('expected_graduation_year', formData.value.expectedGraduation.toString())
    } else if (
      formData.value.employmentStatus === 'unemployed' ||
      formData.value.employmentStatus === 'freelance'
    ) {
      fd.append(
        'status_description',
        formData.value.freelanceServices || formData.value.customStatus || 'Seeking opportunities',
      )
    }

    // Automatically resolve whether the profile exists for HTTP method
    const isEditing = !!(userStore.profile && userStore.profile.id)
    await userStore.updateProfile(fd, isEditing)

    showSuccess.value = true
    setTimeout(() => {
      router.push('/profile')
    }, 1500)
  } catch (error) {
    console.error('Error updating profile:', error)
    showAlert('Failed to update profile. Please try again.', 'Error')
  } finally {
    loading.value = false
  }
}
</script>
