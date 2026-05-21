<template>
  <div class="max-w-6xl mx-auto space-y-6">
    <div v-if="loadingInitial" class="py-12 flex justify-center">
      <LoadingSpinner />
    </div>

    <BaseCard v-else-if="!event">
      <EmptyState
        title="Acara tidak ditemukan"
        message="Acara mungkin telah dihapus atau tidak tersedia."
      />
      <div class="mt-4 flex justify-center">
        <BaseButton variant="secondary" @click="router.push('/events')"
          >Kembali ke Acara</BaseButton
        >
      </div>
    </BaseCard>

    <div v-else class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <!-- Main Content (Left) -->
      <div class="lg:col-span-2 space-y-6">
        <BaseCard class="overflow-hidden p-0 relative">
          <div class="absolute top-0 left-0 w-full h-2 bg-blue-600 z-10"></div>
          <img
            v-if="event.photoUrl"
            :src="event.photoUrl"
            :alt="event.title"
            class="w-full h-80 object-cover"
          />
          <div
            v-else
            class="w-full h-48 bg-linear-to-r from-blue-500 to-indigo-600 flex items-center justify-center"
          >
            <svg
              class="w-16 h-16 text-white/50"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>

          <div class="p-6 sm:p-8">
            <div class="flex flex-col gap-3 mb-6">
              <div class="flex items-center gap-3">
                <span
                  :class="[
                    'px-3 py-1 text-xs font-bold rounded uppercase tracking-wider',
                    statusBadgeClass,
                  ]"
                  >{{ prettyStatus }}</span
                >
              </div>
              <h1 class="text-3xl sm:text-4xl font-extrabold text-gray-900 leading-tight">
                {{ event.title }}
              </h1>
            </div>

            <div class="prose max-w-none text-gray-700 text-lg leading-relaxed whitespace-pre-wrap">
              {{ event.description || 'Tidak ada deskripsi yang disediakan.' }}
            </div>
          </div>
        </BaseCard>

        <!-- Agenda Section -->
        <BaseCard>
          <template #header>
            <div class="flex items-center justify-between gap-3">
              <h2 class="text-2xl font-bold text-gray-900">Agenda Acara</h2>
              <BaseButton
                v-if="isOwner"
                variant="outline"
                size="sm"
                @click="openAgendaFormForCreate"
              >
                Tambah Agenda
              </BaseButton>
            </div>
          </template>

          <div v-if="event.agendas?.length" class="space-y-4">
            <div
              v-for="agenda in event.agendas"
              :key="agenda.id"
              class="relative pl-6 pb-6 border-l-2 border-blue-200 last:border-l-0 last:pb-0 group"
            >
              <div
                class="absolute w-3 h-3 bg-blue-500 rounded-full -left-[7px] top-1.5 group-hover:scale-125 transition-transform"
              ></div>
              <div
                class="bg-gray-50 rounded-xl p-4 border border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
              >
                <div>
                  <p class="font-bold text-gray-900 text-lg">{{ agenda.description }}</p>
                  <p class="text-sm font-medium text-blue-600 mt-1 flex items-center gap-1.5">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    {{ formatTime(agenda.agendaTime) }}
                  </p>
                </div>
                <div v-if="isOwner" class="flex items-center gap-2">
                  <BaseButton variant="secondary" size="sm" @click="openAgendaFormForEdit(agenda)"
                    >Edit</BaseButton
                  >
                  <BaseButton
                    variant="danger"
                    size="sm"
                    :loading="agendaDeletingId === agenda.id"
                    @click="handleDeleteAgenda(agenda.id)"
                  >
                    Hapus
                  </BaseButton>
                </div>
              </div>
            </div>
          </div>
          <EmptyState v-else title="Belum ada agenda" message="Item agenda akan muncul di sini." />
        </BaseCard>

        <!-- Participants Section -->
        <BaseCard>
          <template #header>
            <h2 class="text-2xl font-bold text-gray-900">Peserta ({{ participantsCount }})</h2>
          </template>

          <template v-if="isOwner">
            <div class="flex items-center justify-between mb-4">
              <p class="text-sm text-gray-600">Total: {{ participantsCount }} peserta</p>
              <BaseButton
                v-if="participantsCount > 0"
                variant="outline"
                size="sm"
                @click="showParticipantsModal = true"
              >
                Lihat Semua Peserta
              </BaseButton>
            </div>
            <div
              v-if="participantsData.length"
              class="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4"
            >
              <div
                v-for="participant in participantsData"
                :key="participant.userId"
                @click="navigateToProfile(participant.userId)"
                class="flex items-center gap-3 p-3 bg-white border border-gray-100 shadow-sm rounded-xl hover:shadow-md hover:bg-gray-50 transition-all cursor-pointer"
              >
                <img
                  v-if="participant.profileImage"
                  :src="participant.profileImage"
                  class="w-10 h-10 shrink-0 rounded-full object-cover shadow-sm"
                />
                <div
                  v-else
                  class="w-10 h-10 shrink-0 bg-linear-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold"
                >
                  {{ participant.name.charAt(0) }}
                </div>
                <span class="text-sm font-semibold text-gray-900 truncate">{{
                  participant.name
                }}</span>
              </div>
            </div>
            <EmptyState
              v-else
              title="Belum ada peserta"
              message="Jadilah yang pertama mendaftar untuk acara ini."
            />
          </template>

          <template v-else>
            <div class="flex items-center justify-between mb-4">
              <p class="text-sm text-gray-600">
                {{ participantsCount }} orang mendaftar untuk acara ini
              </p>
              <BaseButton
                v-if="participantsCount > 0"
                variant="outline"
                size="sm"
                @click="showParticipantsModal = true"
              >
                Lihat Semua Peserta
              </BaseButton>
            </div>
            <div v-if="displayedParticipants.length" class="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div
                v-for="participant in displayedParticipants"
                :key="participant.userId"
                @click="navigateToProfile(participant.userId)"
                class="flex items-center gap-3 p-3 bg-white border border-gray-100 shadow-sm rounded-xl hover:bg-gray-50 transition-all cursor-pointer"
              >
                <img
                  v-if="participant.profileImage"
                  :src="participant.profileImage"
                  class="w-10 h-10 shrink-0 rounded-full object-cover shadow-sm"
                />
                <div
                  v-else
                  class="w-10 h-10 shrink-0 bg-linear-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center text-white font-bold"
                >
                  {{ participant.name.charAt(0) }}
                </div>
                <span class="text-sm font-semibold text-gray-900 truncate">{{
                  participant.name
                }}</span>
              </div>
            </div>
            <p v-if="participantsData.length > 5" class="text-xs text-gray-500 mt-4 text-center">
              Menampilkan 5 teratas dari {{ participantsCount }} peserta
            </p>
            <EmptyState
              v-if="!participantsData.length"
              title="Belum ada peserta"
              message="Jadilah yang pertama mendaftar untuk acara ini."
            />
          </template>
        </BaseCard>
      </div>

      <!-- Sticky Sidebar (Right) -->
      <div class="lg:col-span-1">
        <div class="sticky top-24 space-y-6">
          <BaseCard>
            <!-- Registration Action -->
            <div class="mb-6">
              <div v-if="canRegister">
                <template v-if="!hasRSVP">
                  <BaseButton
                    variant="primary"
                    class="w-full py-3 text-lg font-bold shadow-md hover:shadow-lg transition-all"
                    :loading="submitting"
                    :disabled="isRegisterDisabled"
                    @click="handleRSVP"
                  >
                    Daftar Sekarang
                  </BaseButton>
                  <p
                    v-if="isRegisterDisabled"
                    class="text-sm text-red-500 text-center mt-3 font-medium"
                  >
                    Pendaftaran tidak tersedia untuk acara ini.
                  </p>
                </template>
                <div v-else class="space-y-4">
                  <div
                    class="bg-green-50 border border-green-200 rounded-xl p-4 text-center shadow-sm"
                  >
                    <svg
                      class="w-10 h-10 text-green-500 mx-auto mb-2"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        stroke-linecap="round"
                        stroke-linejoin="round"
                        stroke-width="2"
                        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                    <p class="font-bold text-green-800 text-lg">Anda sudah terdaftar!</p>
                  </div>
                  <BaseButton
                    variant="danger"
                    class="w-full font-bold py-2.5"
                    :loading="submitting"
                    @click="handleCancelRSVP"
                  >
                    Batalkan Pendaftaran
                  </BaseButton>
                </div>
              </div>
              <div v-else-if="!isOwner">
                <BaseButton variant="secondary" class="w-full py-3" disabled
                  >Masuk sebagai Mahasiswa untuk Mendaftar</BaseButton
                >
              </div>
            </div>

            <hr v-if="canRegister || !isOwner" class="border-gray-200 mb-6" />

            <!-- Event Summary -->
            <h3 class="text-lg font-bold text-gray-900 mb-4">Ringkasan Acara</h3>
            <ul class="space-y-4">
              <li class="flex items-start gap-3">
                <svg
                  class="w-5 h-5 text-gray-400 mt-0.5 shrink-0"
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
                <div>
                  <p class="text-xs text-gray-500 font-medium uppercase tracking-wider">
                    Tanggal & Waktu
                  </p>
                  <p class="text-sm font-medium text-gray-900 mt-0.5">
                    {{ formatDate(event.startTime) }}
                  </p>
                </div>
              </li>

              <li class="flex items-start gap-3">
                <svg
                  class="w-5 h-5 text-gray-400 mt-0.5 shrink-0"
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
                <div>
                  <p class="text-xs text-gray-500 font-medium uppercase tracking-wider">Lokasi</p>
                  <p class="text-sm font-medium text-gray-900 mt-0.5">
                    {{ event.location || '-' }}
                  </p>
                </div>
              </li>

              <li class="flex items-start gap-3">
                <svg
                  class="w-5 h-5 text-gray-400 mt-0.5 shrink-0"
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
                <div>
                  <p class="text-xs text-gray-500 font-medium uppercase tracking-wider">
                    Penyelenggara
                  </p>
                  <p class="text-sm font-medium text-gray-900 mt-0.5">
                    {{ event.organizer || '-' }}
                  </p>
                </div>
              </li>

              <li class="flex items-start gap-3">
                <svg
                  class="w-5 h-5 text-gray-400 mt-0.5 shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
                  />
                </svg>
                <div>
                  <p class="text-xs text-gray-500 font-medium uppercase tracking-wider">
                    Ketersediaan
                  </p>
                  <p class="text-sm font-medium text-gray-900 mt-0.5">
                    {{ participantsCount }} / {{ event.capacity || 'Tidak Terbatas' }} terdaftar
                  </p>
                  <p
                    :class="[
                      'text-xs font-bold mt-1.5 inline-block px-2.5 py-1 rounded',
                      !isFinite(remainingSeats) || remainingSeats > 0
                        ? 'bg-green-50 text-green-700 border border-green-100'
                        : 'bg-red-50 text-red-700 border border-red-100',
                    ]"
                  >
                    {{ seatsLabel }}
                  </p>
                </div>
              </li>
            </ul>

            <!-- Admin / Owner Actions -->
            <div v-if="isOwner" class="pt-6 mt-6 border-t border-gray-100 space-y-3">
              <BaseButton variant="outline" class="w-full justify-center" @click="openEditModal"
                >Edit Acara</BaseButton
              >
              <BaseButton
                variant="danger"
                class="w-full justify-center"
                :loading="deleting"
                @click="handleDelete"
                >Hapus Acara</BaseButton
              >
            </div>

            <!-- Report Button -->
            <div v-if="!isOwner" class="pt-6 mt-6 border-t border-gray-100">
              <button
                @click="showReportModal = true"
                class="text-sm font-medium text-gray-500 hover:text-red-600 flex items-center justify-center w-full transition-colors py-2"
              >
                <svg class="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    stroke-linecap="round"
                    stroke-linejoin="round"
                    stroke-width="2"
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  />
                </svg>
                Laporkan Acara Ini
              </button>
            </div>
          </BaseCard>
        </div>
      </div>
    </div>

    <!-- Modals -->
    <BaseModal v-model="showEditModal">
      <template #title>Edit Acara</template>
      <div class="space-y-4">
        <BaseInput v-model="editForm.title" label="Judul" required />
        <BaseInput v-model="editForm.organizer" label="Penyelenggara" />

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Deskripsi</label>
          <textarea v-model="editForm.description" class="input min-h-28" />
        </div>

        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Tanggal</label>
            <input v-model="editForm.startDate" type="date" class="input" />
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Waktu</label>
            <input v-model="editForm.startTime" type="time" class="input" />
          </div>
        </div>

        <div>
          <BaseInput v-model="editForm.capacity" type="number" min="0" label="Kapasitas" />
        </div>

        <BaseInput v-model="editForm.location" label="Lokasi" />

        <div>
          <label class="block text-sm font-medium text-gray-700 mb-2">Foto Acara</label>
          <input type="file" accept="image/*" class="input" @change="handleEditImageUpload" />
        </div>
      </div>

      <template #actions>
        <div class="flex justify-end gap-3">
          <BaseButton variant="secondary" @click="showEditModal = false">Batal</BaseButton>
          <BaseButton variant="primary" :loading="updating" @click="handleUpdate"
            >Simpan Perubahan</BaseButton
          >
        </div>
      </template>
    </BaseModal>

    <BaseModal v-model="showAgendaModal">
      <template #title>{{ agendaForm.id ? 'Edit Agenda' : 'Tambah Agenda' }}</template>
      <div class="space-y-4">
        <BaseInput v-model="agendaForm.description" label="Deskripsi" required />
        <BaseInput v-model="agendaForm.agendaTime" type="time" label="Waktu" required />
      </div>
      <template #actions>
        <div class="flex justify-end gap-3">
          <BaseButton variant="secondary" @click="showAgendaModal = false">Batal</BaseButton>
          <BaseButton variant="primary" :loading="agendaSubmitting" @click="handleAgendaSubmit"
            >Simpan Agenda</BaseButton
          >
        </div>
      </template>
    </BaseModal>

    <BaseModal v-model="showError">
      <template #title>Aksi Gagal</template>
      <p class="text-gray-700">{{ errorMessage }}</p>
      <template #actions>
        <div class="flex justify-end">
          <BaseButton variant="primary" @click="showError = false">Tutup</BaseButton>
        </div>
      </template>
    </BaseModal>

    <ReportModal
      :show="showReportModal"
      :loading="reportingLoading"
      @close="showReportModal = false"
      @submit="handleReport"
    />

    <!-- Participants List Modal -->
    <ParticipantsList
      :show="showParticipantsModal"
      :event-id="route.params.id"
      @close="showParticipantsModal = false"
    />

    <!-- Toast Notification (for RSVP) -->
    <Teleport to="body">
      <Transition name="reminder-toast">
        <div
          v-if="showReminderToast"
          class="fixed bottom-6 right-6 max-w-sm w-full bg-white rounded-lg shadow-xl border border-gray-100 overflow-hidden z-50 flex items-start gap-3 p-4"
        >
          <div class="shrink-0">
            <div class="w-8 h-8 bg-blue-50 rounded-full flex items-center justify-center">
              <svg
                class="w-5 h-5 text-blue-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
                />
              </svg>
            </div>
          </div>
          <div class="flex-1 pt-1">
            <p class="text-sm font-medium text-gray-900">Pendaftaran Berhasil!</p>
            <p class="mt-1 text-sm text-gray-500">
              Anda akan diingatkan 24 jam sebelum acara dimulai.
            </p>
          </div>
          <button
            @click="showReminderToast = false"
            class="shrink-0 text-gray-400 hover:text-gray-500 transition-colors"
          >
            <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
      </Transition>
    </Teleport>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useEventsStore } from '@/stores/events'
import { useAuthStore } from '@/stores/auth'
import { useReportsStore } from '@/stores/reports'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import BaseInput from '@/components/ui/BaseInput.vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import EmptyState from '@/components/ui/EmptyState.vue'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'
import ReportModal from '@/components/common/ReportModal.vue'
import ParticipantsList from '@/components/events/ParticipantsList.vue'
import { showAlert } from '@/utils/alert.js'

const route = useRoute()
const router = useRouter()
const eventsStore = useEventsStore()
const authStore = useAuthStore()
const reportsStore = useReportsStore()

const loadingInitial = ref(true)
const submitting = ref(false)
const updating = ref(false)
const deleting = ref(false)
const reportingLoading = ref(false)
const agendaSubmitting = ref(false)
const agendaDeletingId = ref(null)

const showEditModal = ref(false)
const showReportModal = ref(false)
const showError = ref(false)
const showAgendaModal = ref(false)
const showParticipantsModal = ref(false)
const errorMessage = ref('')
const showReminderToast = ref(false)
let reminderToastTimer = null

const editForm = ref({
  title: '',
  organizer: '',
  description: '',
  startTime: '',
  location: '',
  capacity: 0,
  photoFile: null,
})

const agendaForm = ref({
  id: null,
  description: '',
  agendaTime: '',
  baseDate: '',
})

const event = computed(() => {
  const id = Number(route.params.id)
  return eventsStore.currentEvent?.id === id
    ? eventsStore.currentEvent
    : eventsStore.getEventById(id) || eventsStore.currentEvent
})

const participantsData = computed(() => {
  return eventsStore.participants.map((participant) => ({
    userId: participant?.userId,
    name: participant?.name,
  }))
})

const displayedParticipants = computed(() => {
  return participantsData.value.slice(0, 5)
})

const participantsCount = computed(() => {
  // Use store's normalized participantsCount which now prioritizes AttendantCount from backend
  return event.value?.participantsCount || 0
})

const remainingSeats = computed(() => eventsStore.getRemainingSeats(Number(route.params.id)))

const hasRSVP = computed(() => {
  return eventsStore.hasRSVP(route.params.id, authStore.user?.id)
})

const isOwner = computed(() => {
  return Number(authStore.user?.id) === Number(event.value?.ownerId)
})

const canRegister = computed(
  () => ['student', 'alumni'].includes(authStore.user?.role) && !isOwner.value,
)

const currentStatus = computed(() => {
  if (!event.value) return 'upcoming'
  return eventsStore.getEventStatus(event.value)
})

const isRegisterDisabled = computed(() => {
  if (!event.value) return true
  if (['completed', 'cancelled', 'ongoing'].includes(currentStatus.value)) return true
  if (event.value.capacity > 0 && remainingSeats.value <= 0) return true
  return false
})

const formatEventStatus = (status) => {
  const map = {
    upcoming: 'Akan Datang',
    ongoing: 'Sedang Berlangsung',
    completed: 'Selesai',
    cancelled: 'Dibatalkan'
  }
  return map[status] || status
}

const prettyStatus = computed(() => formatEventStatus(currentStatus.value))

const statusBadgeClass = computed(() => {
  return (
    {
      upcoming: 'badge-primary',
      ongoing: 'badge-success',
      completed: 'badge-warning',
      cancelled: 'badge-error',
    }[currentStatus.value] || 'badge-primary'
  )
})

const seatsLabel = computed(() => {
  if (!isFinite(remainingSeats.value)) return 'Tempat tidak terbatas'
  return `${remainingSeats.value} tempat tersisa`
})

const loadEvent = async () => {
  loadingInitial.value = true
  try {
    await eventsStore.fetchEventById(route.params.id)
    await eventsStore.fetchParticipants(route.params.id)
  } catch (error) {
    errorMessage.value = error?.message || 'Gagal memuat detail acara.'
    showError.value = true
  } finally {
    loadingInitial.value = false
  }
}

onMounted(loadEvent)

watch(
  () => route.params.id,
  async () => {
    await loadEvent()
  },
)

const handleRSVP = async () => {
  submitting.value = true
  try {
    await eventsStore.rsvpEvent(route.params.id)
    // Refresh event data to update registration state
    await eventsStore.fetchEventById(route.params.id)
    await eventsStore.fetchParticipants(route.params.id)
    // Show 24-hour reminder info toast
    if (reminderToastTimer) clearTimeout(reminderToastTimer)
    showReminderToast.value = true
    reminderToastTimer = setTimeout(() => {
      showReminderToast.value = false
    }, 6000)
  } catch (error) {
    errorMessage.value = error?.message || 'Gagal mendaftar untuk acara.'
    showError.value = true
  } finally {
    submitting.value = false
  }
}

const handleCancelRSVP = async () => {
  submitting.value = true
  try {
    await eventsStore.cancelRSVP(route.params.id)
    // Refresh event data to update registration state
    await eventsStore.fetchEventById(route.params.id)
    await eventsStore.fetchParticipants(route.params.id)
  } catch (error) {
    errorMessage.value = error?.message || 'Gagal membatalkan pendaftaran.'
    showError.value = true
  } finally {
    submitting.value = false
  }
}

const openEditModal = () => {
  if (!event.value) return

  const eventDate = new Date(event.value.startTime)
  const startDate = eventDate.toISOString().split('T')[0]
  const startTime = `${String(eventDate.getHours()).padStart(2, '0')}:${String(eventDate.getMinutes()).padStart(2, '0')}`

  editForm.value = {
    title: event.value.title || '',
    organizer: event.value.organizer || '',
    description: event.value.description || '',
    startDate: startDate,
    startTime: startTime,
    location: event.value.location || '',
    capacity: event.value.capacity || 0,
    photoFile: null,
  }
  showEditModal.value = true
}

const handleEditImageUpload = (e) => {
  editForm.value.photoFile = e.target.files?.[0] || null
}

const handleUpdate = async () => {
  updating.value = true
  try {
    // Combine date and time into a single datetime string
    let startDateTime = null
    if (editForm.value.startDate && editForm.value.startTime) {
      const date = new Date(editForm.value.startDate)
      const [hours, minutes] = editForm.value.startTime.split(':').map(Number)
      date.setHours(hours, minutes, 0, 0)
      startDateTime = date.toISOString()
    }

    await eventsStore.updateEvent(route.params.id, {
      title: editForm.value.title,
      organizer: editForm.value.organizer,
      description: editForm.value.description,
      startTime: startDateTime,
      location: editForm.value.location,
      capacity: Number(editForm.value.capacity || 0),
      photoFile: editForm.value.photoFile,
    })

    await loadEvent()
    showEditModal.value = false
  } catch (error) {
    errorMessage.value = error?.message || 'Gagal memperbarui acara.'
    showError.value = true
  } finally {
    updating.value = false
  }
}

const handleDelete = async () => {
  if (!confirm('Hapus acara ini? Tindakan ini tidak dapat dibatalkan.')) return

  deleting.value = true
  try {
    await eventsStore.deleteEvent(route.params.id)
    router.push('/events')
  } catch (error) {
    errorMessage.value = error?.message || 'Gagal menghapus acara.'
    showError.value = true
  } finally {
    deleting.value = false
  }
}

const openAgendaFormForCreate = () => {
  agendaForm.value = {
    id: null,
    description: '',
    agendaTime: '',
    baseDate: event.value?.startTime || new Date().toISOString(),
  }
  showAgendaModal.value = true
}

const openAgendaFormForEdit = (agenda) => {
  agendaForm.value = {
    id: agenda.id,
    description: agenda.description,
    agendaTime: toTimeInput(agenda.agendaTime),
    baseDate: agenda.agendaTime || event.value?.startTime || new Date().toISOString(),
  }
  showAgendaModal.value = true
}

const handleAgendaSubmit = async () => {
  if (!agendaForm.value.description || !agendaForm.value.agendaTime) {
    errorMessage.value = 'Deskripsi dan waktu agenda diperlukan.'
    showError.value = true
    return
  }

  agendaSubmitting.value = true
  try {
    const payload = {
      description: agendaForm.value.description,
      agendaTime: combineDateWithTime(agendaForm.value.baseDate, agendaForm.value.agendaTime),
    }

    if (agendaForm.value.id) {
      await eventsStore.updateAgenda(agendaForm.value.id, payload, route.params.id)
    } else {
      await eventsStore.addAgenda(route.params.id, payload)
    }

    await loadEvent()
    showAgendaModal.value = false
  } catch (error) {
    errorMessage.value = error?.message || 'Gagal menyimpan agenda.'
    showError.value = true
  } finally {
    agendaSubmitting.value = false
  }
}

const handleDeleteAgenda = async (agendaId) => {
  if (!confirm('Hapus item agenda ini?')) return

  agendaDeletingId.value = agendaId
  try {
    await eventsStore.deleteAgenda(agendaId, route.params.id)
    await loadEvent()
  } catch (error) {
    errorMessage.value = error?.message || 'Gagal menghapus agenda.'
    showError.value = true
  } finally {
    agendaDeletingId.value = null
  }
}

const handleReport = async (reportData) => {
  reportingLoading.value = true
  try {
    await reportsStore.submitReport({
      target_type: 'event',
      target_id: Number(route.params.id),
      report_type: reportData.report_type,
      description: reportData.description || undefined,
    })
    showReportModal.value = false
    showAlert('Laporan berhasil dikirim.', 'Success')
  } catch (e) {
    if (e.status === 409) {
      showAlert('Anda sudah mengirim laporan tertunda untuk acara ini.', 'Warning')
    } else {
      errorMessage.value = e.message || 'Gagal mengirim laporan.'
      showError.value = true
    }
  } finally {
    reportingLoading.value = false
  }
}

const formatDate = (dateString) => {
  if (!dateString) return '-'

  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) return '-'

  return date.toLocaleDateString('id-ID', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const formatCount = (num) => {
  if (!num) return '0'
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M'
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'k'
  }
  return num.toString()
}

const toDatetimeLocal = (dateString) => {
  if (!dateString) return ''

  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) return ''

  const timezoneOffsetMs = date.getTimezoneOffset() * 60 * 1000
  return new Date(date.getTime() - timezoneOffsetMs).toISOString().slice(0, 16)
}

const toTimeInput = (dateString) => {
  if (!dateString) return ''

  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) return ''

  const hours = String(date.getHours()).padStart(2, '0')
  const minutes = String(date.getMinutes()).padStart(2, '0')
  return `${hours}:${minutes}`
}

const formatTime = (dateString) => {
  if (!dateString) return '-'

  const date = new Date(dateString)
  if (Number.isNaN(date.getTime())) return '-'

  return date.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  })
}

const combineDateWithTime = (baseDateString, timeString) => {
  const baseDate = new Date(baseDateString)
  const [hours, minutes] = (timeString || '').split(':').map(Number)

  if (Number.isNaN(baseDate.getTime()) || Number.isNaN(hours) || Number.isNaN(minutes)) {
    return new Date().toISOString()
  }

  baseDate.setHours(hours, minutes, 0, 0)
  return baseDate.toISOString()
}

const navigateToProfile = (userId) => {
  if (userId) {
    router.push(`/profile/${userId}`)
  }
}
</script>

<style scoped>
.reminder-toast-enter-active,
.reminder-toast-leave-active {
  transition: all 0.35s ease;
}
.reminder-toast-enter-from {
  opacity: 0;
  transform: translateY(1rem);
}
.reminder-toast-leave-to {
  opacity: 0;
  transform: translateY(1rem);
}

@keyframes shrink {
  from {
    width: 100%;
  }
  to {
    width: 0%;
  }
}
</style>
