<template>
  <BaseModal v-model="showModal" size="large">
    <template #header>
      <div class="flex items-center justify-between">
        <h2 class="text-2xl font-bold text-gray-900">
          Event Participants ({{ participants.length }})
        </h2>
        <button
          @click="showModal = false"
          class="text-gray-400 hover:text-gray-600 transition-colors"
        >
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M6 18L18 6M6 6l12 12"
            />
          </svg>
        </button>
      </div>
    </template>

    <!-- Search Bar -->
    <div class="mb-6">
      <div class="relative">
        <svg
          class="w-5 h-5 text-gray-400 absolute left-3 top-3"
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
        <input
          v-model="searchQuery"
          type="text"
          placeholder="Search participants by name..."
          class="w-full pl-10 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
        />
      </div>
    </div>

    <!-- Role Filter -->
    <div class="mb-6 flex flex-wrap gap-2">
      <button
        v-for="role in availableRoles"
        :key="role"
        @click="selectedRole = selectedRole === role ? 'all' : role"
        :class="[
          'px-4 py-2 rounded-full text-sm font-medium transition-all',
          selectedRole === role
            ? 'bg-blue-600 text-white'
            : 'bg-gray-100 text-gray-700 hover:bg-gray-200',
        ]"
      >
        {{ role.charAt(0).toUpperCase() + role.slice(1) }}
        <span class="ml-2 text-xs opacity-75"> ({{ getParticipantCountByRole(role) }}) </span>
      </button>
    </div>

    <!-- Loading State -->
    <div v-if="loading" class="py-12 flex justify-center">
      <LoadingSpinner />
    </div>

    <!-- Participants Grid -->
    <div v-else-if="filteredParticipants.length > 0" class="space-y-4">
      <!-- Grid View for Desktop -->
      <div class="hidden md:grid grid-cols-2 lg:grid-cols-3 gap-4">
        <div
          v-for="participant in paginatedParticipants"
          :key="participant.userId"
          @click="navigateToProfile(participant.userId)"
          class="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-lg hover:border-blue-300 transition-all cursor-pointer group"
        >
          <div class="flex items-center gap-3">
            <img
              v-if="participant.profileImage"
              :src="participant.profileImage"
              :alt="participant.name"
              class="w-12 h-12 rounded-full object-cover border-2 border-gray-100 group-hover:border-blue-200 transition-colors"
            />
            <div
              v-else
              class="w-12 h-12 rounded-full bg-linear-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-lg"
            >
              {{ participant.name.charAt(0).toUpperCase() }}
            </div>
            <div class="flex-1 min-w-0">
              <h3
                class="font-semibold text-gray-900 truncate group-hover:text-blue-600 transition-colors"
              >
                {{ participant.name }}
              </h3>
              <div class="flex items-center gap-2 mt-1">
                <span
                  :class="[
                    'text-xs font-medium px-2 py-1 rounded-full',
                    getRoleBadgeClass(participant.role),
                  ]"
                >
                  {{ participant.role || 'User' }}
                </span>
                <span v-if="participant.major" class="text-xs text-gray-500 truncate">
                  {{ participant.major }}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- List View for Mobile -->
      <div class="md:hidden space-y-3">
        <div
          v-for="participant in paginatedParticipants"
          :key="participant.userId"
          @click="navigateToProfile(participant.userId)"
          class="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-lg hover:border-blue-300 transition-all cursor-pointer"
        >
          <div class="flex items-center gap-3">
            <img
              v-if="participant.profileImage"
              :src="participant.profileImage"
              :alt="participant.name"
              class="w-12 h-12 rounded-full object-cover border-2 border-gray-100"
            />
            <div
              v-else
              class="w-12 h-12 rounded-full bg-linear-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-bold text-lg"
            >
              {{ participant.name.charAt(0).toUpperCase() }}
            </div>
            <div class="flex-1">
              <h3 class="font-semibold text-gray-900 hover:text-blue-600 transition-colors">
                {{ participant.name }}
              </h3>
              <div class="flex items-center gap-2 mt-1">
                <span
                  :class="[
                    'text-xs font-medium px-2 py-1 rounded-full',
                    getRoleBadgeClass(participant.role),
                  ]"
                >
                  {{ participant.role || 'User' }}
                </span>
                <span v-if="participant.major" class="text-xs text-gray-500">
                  {{ participant.major }}
                </span>
              </div>
            </div>
            <svg
              class="w-5 h-5 text-gray-400 group-hover:text-blue-600 transition-colors"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M9 5l7 7-7 7"
              />
            </svg>
          </div>
        </div>
      </div>

      <!-- Pagination -->
      <div
        v-if="totalPages > 1"
        class="flex justify-center items-center gap-4 mt-8 pt-6 border-t border-gray-200"
      >
        <button
          @click="currentPage = Math.max(1, currentPage - 1)"
          :disabled="currentPage === 1"
          class="px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          Previous
        </button>
        <span class="text-sm text-gray-600"> Page {{ currentPage }} of {{ totalPages }} </span>
        <button
          @click="currentPage = Math.min(totalPages, currentPage + 1)"
          :disabled="currentPage === totalPages"
          class="px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all"
        >
          Next
        </button>
      </div>
    </div>

    <!-- Empty State -->
    <div v-else class="py-12 text-center">
      <svg
        class="w-16 h-16 text-gray-300 mx-auto mb-4"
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
      <h3 class="text-lg font-semibold text-gray-900 mb-2">No participants found</h3>
      <p class="text-gray-600">
        {{
          searchQuery
            ? 'Try adjusting your search terms'
            : 'No one has registered for this event yet'
        }}
      </p>
    </div>
  </BaseModal>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useRouter } from 'vue-router'
import { useEventsStore } from '@/stores/events'
import BaseModal from '@/components/ui/BaseModal.vue'
import LoadingSpinner from '@/components/ui/LoadingSpinner.vue'

const props = defineProps({
  show: {
    type: Boolean,
    default: false,
  },
  eventId: {
    type: [String, Number],
    required: true,
  },
})

const emit = defineEmits(['close'])

const router = useRouter()
const eventsStore = useEventsStore()

const showModal = ref(props.show)
const searchQuery = ref('')
const selectedRole = ref('all')
const currentPage = ref(1)
const participantsPerPage = 12
const loading = ref(false)

const participants = computed(() => {
  return eventsStore.participants || []
})

const availableRoles = computed(() => {
  const roles = [...new Set(participants.value.map((p) => p.role).filter(Boolean))]
  return roles.sort()
})

const filteredParticipants = computed(() => {
  let filtered = participants.value

  // Filter by search query
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    filtered = filtered.filter(
      (p) =>
        p.name.toLowerCase().includes(query) || (p.major && p.major.toLowerCase().includes(query)),
    )
  }

  // Filter by role
  if (selectedRole.value !== 'all') {
    filtered = filtered.filter((p) => p.role === selectedRole.value)
  }

  return filtered
})

const totalPages = computed(() => {
  return Math.ceil(filteredParticipants.value.length / participantsPerPage)
})

const paginatedParticipants = computed(() => {
  const start = (currentPage.value - 1) * participantsPerPage
  const end = start + participantsPerPage
  return filteredParticipants.value.slice(start, end)
})

// Watch for prop changes
watch(
  () => props.show,
  (newVal) => {
    showModal.value = newVal
  },
)

watch(showModal, (newVal) => {
  if (!newVal) {
    emit('close')
  }
})

// Reset pagination when filters change
watch([searchQuery, selectedRole], () => {
  currentPage.value = 1
})

const navigateToProfile = (userId) => {
  if (userId) {
    router.push(`/profile/${userId}`)
  }
}

const getRoleBadgeClass = (role) => {
  const roleClasses = {
    student: 'bg-blue-100 text-blue-700',
    alumni: 'bg-green-100 text-green-700',
    partner: 'bg-amber-100 text-amber-700',
    admin: 'bg-red-100 text-red-700',
  }
  return roleClasses[role] || 'bg-gray-100 text-gray-700'
}

const getParticipantCountByRole = (role) => {
  return participants.value.filter((p) => p.role === role).length
}
</script>

<style scoped>
/* Custom scrollbar for modal content */
.modal-content {
  max-height: 80vh;
  overflow-y: auto;
}

.modal-content::-webkit-scrollbar {
  width: 6px;
}

.modal-content::-webkit-scrollbar-track {
  background: #f1f1f1;
  border-radius: 3px;
}

.modal-content::-webkit-scrollbar-thumb {
  background: #c1c1c1;
  border-radius: 3px;
}

.modal-content::-webkit-scrollbar-thumb:hover {
  background: #a8a8a8;
}
</style>
