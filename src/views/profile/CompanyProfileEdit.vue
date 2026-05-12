<template>
  <div class="max-w-3xl mx-auto space-y-6">
    <div class="flex items-center justify-between">
      <h1 class="text-3xl font-bold text-gray-900">Edit Profil Perusahaan</h1>
      <router-link to="/profile">
        <BaseButton variant="secondary" size="sm">Kembali ke Profil</BaseButton>
      </router-link>
    </div>

    <BaseCard>
      <form @submit.prevent="handleSubmit" class="space-y-6">
        <!-- Company Name -->
        <div>
          <label class="label">Nama Perusahaan</label>
          <div v-if="hasCompanyName" class="flex gap-2 items-center">
            <input
              :value="
                userStore.companyProfile?.CompanyName ||
                userStore.companyProfile?.company_name ||
                userStore.companyProfile?.Name ||
                userStore.companyProfile?.name ||
                authStore.user?.companyName ||
                authStore.user?.company_name
              "
              type="text"
              class="input bg-gray-50 text-gray-500 w-full"
              disabled
              readonly
            />
            <BaseButton type="button" variant="secondary" @click="showAffiliationModal = true"
              >Ubah</BaseButton
            >
          </div>
          <input
            v-else
            v-model="form.companyName"
            type="text"
            class="input focus:ring-blue-500 focus:border-blue-500"
            placeholder="mis. PT Maju Jaya"
            required
          />
        </div>

        <!-- Company Description -->
        <div>
          <label class="label">Deskripsi Perusahaan</label>
          <textarea
            v-model="form.description"
            rows="4"
            class="input"
            placeholder="Ceritakan tentang perusahaan Anda..."
          ></textarea>
        </div>

        <!-- Industry -->
        <div>
          <label class="label">Industri</label>
          <input
            v-model="form.industry"
            type="text"
            class="input"
            placeholder="mis. Teknologi, Keuangan, Kesehatan"
          />
        </div>

        <!-- Company Size -->
        <div>
          <label class="label">Ukuran Perusahaan (Karyawan)</label>
          <input
            v-model.number="form.companySize"
            type="number"
            class="input"
            placeholder="mis. 150"
            min="1"
          />
        </div>

        <!-- Website -->
        <div>
          <label class="label">Website</label>
          <input
            v-model="form.website"
            type="url"
            class="input"
            placeholder="https://www.yourcompany.com"
          />
        </div>

        <!-- Location -->
        <div>
          <label class="label">Lokasi / Kantor Pusat</label>
          <input
            v-model="form.location"
            type="text"
            class="input"
            placeholder="mis. Jakarta, Indonesia"
          />
        </div>

        <!-- Actions -->
        <div class="flex items-center justify-between pt-4 border-t border-gray-200">
          <BaseButton
            type="button"
            variant="danger"
            @click="showDeleteModal = true"
            :disabled="loading"
          >
            Hapus Profil
          </BaseButton>
          <div class="flex gap-3">
            <router-link to="/profile">
              <BaseButton variant="secondary">Batal</BaseButton>
            </router-link>
            <BaseButton type="submit" variant="primary" :loading="loading">
              Simpan Perubahan
            </BaseButton>
          </div>
        </div>
      </form>
    </BaseCard>

    <!-- Delete Confirmation Modal -->
    <BaseModal v-model="showDeleteModal" @close="showDeleteModal = false">
      <template #title> Hapus Profil Perusahaan </template>
      <div class="py-4">
        <p class="text-gray-600">
          Apakah Anda yakin ingin menghapus profil perusahaan ini? Tindakan ini tidak dapat
          dibatalkan.
        </p>
      </div>
      <div class="flex justify-end gap-3">
        <BaseButton variant="secondary" @click="showDeleteModal = false" :disabled="loading">
          Batal
        </BaseButton>
        <BaseButton variant="danger" @click="handleDelete" :disabled="loading">
          <template v-if="loading">Menghapus...</template>
          <template v-else>Konfirmasi Hapus</template>
        </BaseButton>
      </div>
    </BaseModal>

    <!-- Change Affiliation Modal -->
    <BaseModal v-model="showAffiliationModal" @close="showAffiliationModal = false">
      <template #title> Ubah Afiliasi Perusahaan </template>
      <form @submit.prevent="handleChangeAffiliation">
        <div class="py-4 space-y-4">
          <p class="text-gray-600 text-sm">
            Mengubah afiliasi Anda menghubungkan akun mitra ke profil perusahaan yang berbeda. Jika
            perusahaan target tidak ada, profil baru akan diinisialisasi dengan aman.
          </p>
          <div>
            <label class="label">Nama Perusahaan Baru</label>
            <input
              v-model="targetCompanyName"
              type="text"
              class="input"
              placeholder="mis. PT Baru Nusantara"
              required
            />
          </div>
        </div>
        <div class="flex justify-end gap-3 pt-2">
          <BaseButton
            type="button"
            variant="secondary"
            @click="showAffiliationModal = false"
            :disabled="affiliationLoading"
          >
            Batal
          </BaseButton>
          <BaseButton type="submit" variant="primary" :disabled="affiliationLoading">
            <template v-if="affiliationLoading">Mengganti...</template>
            <template v-else>Konfirmasi Perubahan</template>
          </BaseButton>
        </div>
      </form>
    </BaseModal>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useUserStore } from '@/stores/user'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import { showAlert } from '@/utils/alert.js'

const router = useRouter()
const authStore = useAuthStore()
const userStore = useUserStore()

const loading = ref(false)
const affiliationLoading = ref(false)
const showDeleteModal = ref(false)
const showAffiliationModal = ref(false)
const targetCompanyName = ref('')

const hasCompanyName = computed(() => {
  return !!(
    userStore.companyProfile?.CompanyName ||
    userStore.companyProfile?.company_name ||
    userStore.companyProfile?.Name ||
    userStore.companyProfile?.name ||
    authStore.user?.companyName ||
    authStore.user?.company_name
  )
})

const form = ref({
  companyName: '',
  description: '',
  industry: '',
  companySize: '',
  website: '',
  location: '',
})

onMounted(async () => {
  if (authStore.user?.role !== 'partner') {
    router.push('/profile')
    return
  }

  const cp = await userStore.fetchCompanyProfile()
  if (cp) {
    form.value = {
      ...form.value,
      companyName:
        cp.CompanyName ||
        cp.company_name ||
        cp.Name ||
        cp.name ||
        authStore.user?.company_name ||
        authStore.user?.companyName ||
        '',
      description: cp.Description || cp.description || '',
      industry: cp.IndustryType || cp.industry_type || '',
      companySize: cp.EmployeeSize || cp.employee_size || '',
      website: cp.WebsiteURL || cp.WebsiteUrl || cp.website_url || '',
      location: cp.Location || cp.location || '',
    }
  }
})

const handleSubmit = async () => {
  loading.value = true
  try {
    const payload = {
      description: form.value.description,
      industry_type: form.value.industry,
      location: form.value.location,
      employee_size: parseInt(form.value.companySize) || null,
      website_url: form.value.website,
    }

    if (!hasCompanyName.value && form.value.companyName) {
      payload.company_name = form.value.companyName
    }

    await userStore.updateCompanyProfile(payload)
    showAlert('Profil perusahaan berhasil diperbarui!', 'Success')
    router.push('/profile')
  } catch (error) {
    console.error(error)
    showAlert('Terjadi kesalahan saat memperbarui profil', 'Error')
  } finally {
    loading.value = false
  }
}

const handleDelete = async () => {
  loading.value = true
  try {
    await userStore.deleteCompanyProfile()
    showAlert('Profil perusahaan berhasil dihapus!', 'Success')
    showDeleteModal.value = false
    router.push('/profile')
  } catch (error) {
    console.error(error)
    showAlert('Terjadi kesalahan saat menghapus profil', 'Error')
  } finally {
    loading.value = false
  }
}

const handleChangeAffiliation = async () => {
  if (!targetCompanyName.value) return
  affiliationLoading.value = true
  try {
    const res = await userStore.changeCompanyAffiliation(targetCompanyName.value)
    showAlert(`Berhasil berafiliasi dengan ${targetCompanyName.value}`, 'Success')
    showAffiliationModal.value = false
    targetCompanyName.value = ''

    // dynamically drop the updated keys locally into form bindings
    const cp = userStore.companyProfile
    if (cp) {
      form.value = {
        ...form.value,
        companyName: cp.CompanyName || cp.company_name || cp.Name || cp.name || '',
        description: cp.Description || cp.description || '',
        industry: cp.IndustryType || cp.industry_type || '',
        companySize: cp.EmployeeSize || cp.employee_size || '',
        website: cp.WebsiteURL || cp.WebsiteUrl || cp.website_url || '',
        location: cp.Location || cp.location || '',
      }
    }
  } catch (error) {
    console.error(error)
    showAlert('Terjadi kesalahan saat mencoba mengubah afiliasi perusahaan secara lengkap', 'Error')
  } finally {
    affiliationLoading.value = false
  }
}
</script>
