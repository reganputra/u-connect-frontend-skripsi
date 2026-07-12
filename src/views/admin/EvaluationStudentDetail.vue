<template>
  <!-- Student Header -->
  <div class="flex items-center justify-between mb-4 flex-wrap gap-2">
    <div>
      <h3 class="font-semibold text-gray-900">{{ student.student_name }}</h3>
      <p class="text-xs text-gray-500">ID Mahasiswa: {{ student.student_id }}</p>
    </div>
    <div class="flex gap-2 text-sm flex-wrap">
      <div :class="apBadgeClass">
        <span :class="apTextClass">AP: {{ pct(student.ap) }}</span>
      </div>
      <div :class="foundBadgeClass">
        <span :class="foundTextClass">Found: {{ student.found_in_top_n }}/{{ student.relevant_in_pool }}</span>
      </div>
    </div>
  </div>

  <!-- Student Metrics -->
  <div class="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-4 text-sm">
    <div class="bg-gray-50 rounded p-2">
      <p class="text-gray-500 text-xs">P@1</p>
      <p class="font-semibold">{{ pct(student.precision_at_1) }}</p>
    </div>
    <div class="bg-gray-50 rounded p-2">
      <p class="text-gray-500 text-xs">P@3</p>
      <p class="font-semibold">{{ pct(student.precision_at_3) }}</p>
    </div>
    <div class="bg-gray-50 rounded p-2">
      <p class="text-gray-500 text-xs">P@5</p>
      <p class="font-semibold">{{ pct(student.precision_at_5) }}</p>
    </div>
    <div class="bg-teal-50 rounded p-2">
      <p class="text-teal-600 text-xs">Recall@5</p>
      <p class="font-semibold text-teal-800">{{ pct(student.recall_at_5) }}</p>
    </div>
    <div class="bg-indigo-50 rounded p-2">
      <p class="text-indigo-600 text-xs">NDCG@5</p>
      <p class="font-semibold text-indigo-800">{{ pct(student.ndcg_at_5) }}</p>
    </div>
  </div>

  <!-- Ranked Mentors Table -->
  <div class="overflow-x-auto">
    <table class="w-full text-sm">
      <thead>
        <tr class="bg-gray-50">
          <th class="px-3 py-2 text-left text-gray-600">Peringkat</th>
          <th class="px-3 py-2 text-left text-gray-600">Mentor</th>
          <th class="px-3 py-2 text-left text-gray-600">Skor Kemiripan</th>
          <th class="px-3 py-2 text-left text-gray-600">Relevan</th>
          <th v-if="accent !== 'orange'" class="px-3 py-2 text-center text-gray-600">Aksi</th>
        </tr>
      </thead>
      <tbody>
        <tr
          v-for="mentor in student.ranked_mentors"
          :key="mentor.mentor_id"
          :class="mentor.is_relevant ? 'bg-green-50' : 'bg-white'"
          class="border-b border-gray-100"
        >
          <td class="px-3 py-2 font-medium">{{ mentor.rank }}</td>
          <td class="px-3 py-2">
            <div class="flex items-center gap-2">
              <span>{{ mentor.mentor_name }}</span>
              <span v-if="mentor.is_relevant" class="badge badge-success text-xs">Relevan</span>
            </div>
          </td>
          <td class="px-3 py-2">
            <span class="font-mono">{{ pct(mentor.similarity_score) }}</span>
          </td>
          <td class="px-3 py-2">
            <span v-if="mentor.is_relevant" class="text-green-600 font-semibold">✓</span>
            <span v-else class="text-gray-400">-</span>
          </td>
          <td v-if="accent !== 'orange'" class="px-3 py-2 text-center">
            <button
              @click="$emit('trace', { studentId: student.student_id, mentorId: mentor.mentor_id })"
              class="inline-flex items-center gap-1 text-purple-600 hover:text-purple-800 font-medium text-xs border border-purple-200 hover:border-purple-300 bg-purple-50 hover:bg-purple-100 px-2 py-1 rounded transition-colors"
            >
              <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              Audit
            </button>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  student: {
    type: Object,
    required: true,
  },
  // 'blue' (default) or 'orange' for comparison mode
  accent: {
    type: String,
    default: 'blue',
  },
})

const emit = defineEmits(['trace'])

const pct = (v) => (v != null ? (v * 100).toFixed(2) + '%' : '—')

const apBadgeClass = computed(() =>
  props.accent === 'orange' ? 'bg-orange-50 px-3 py-1 rounded-full' : 'bg-blue-50 px-3 py-1 rounded-full',
)
const apTextClass = computed(() =>
  props.accent === 'orange' ? 'text-orange-600 font-medium' : 'text-blue-600 font-medium',
)
const foundBadgeClass = computed(() => 'bg-green-50 px-3 py-1 rounded-full')
const foundTextClass = computed(() => 'text-green-600 font-medium')
</script>
