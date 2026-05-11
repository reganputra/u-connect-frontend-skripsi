<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-3xl font-bold text-gray-900">CBF Evaluation Panel</h1>
        <p class="text-gray-500 mt-1 text-sm">
          Content-Based Filtering recommendation system performance evaluation
        </p>
      </div>
      <BaseButton variant="secondary" @click="runEvaluation" :loading="loading">
        <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
          />
        </svg>
        Run Evaluation
      </BaseButton>
    </div>

    <!-- Configuration -->
    <BaseCard>
      <template #header>
        <h2 class="text-xl font-bold">Evaluation Configuration</h2>
      </template>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Top-N Recommendations</label>
          <input v-model.number="config.top_n" type="number" min="1" max="50" class="input" />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1"
            >Student IDs (comma-separated, optional)</label
          >
          <input
            v-model="config.student_ids"
            type="text"
            placeholder="e.g., 5,12,18 (leave empty for all)"
            class="input"
          />
        </div>
      </div>
    </BaseCard>

    <!-- Error -->
    <div
      v-if="error"
      class="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm flex items-center gap-2"
    >
      <svg class="w-4 h-4 mr-2 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
        />
      </svg>
      {{ error }}
    </div>

    <!-- Overall Metrics -->
    <BaseCard v-if="evaluationData">
      <template #header>
        <h2 class="text-xl font-bold">Overall Performance Metrics</h2>
      </template>
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div
          class="bg-linear-to-br from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-100"
        >
          <p class="text-xs font-medium text-blue-600 uppercase tracking-wide mb-1">MAP</p>
          <p class="text-3xl font-bold text-blue-900">
            {{ (evaluationData.map * 100).toFixed(2) }}%
          </p>
        </div>
        <div
          class="bg-linear-to-br from-green-50 to-emerald-50 rounded-lg p-4 border border-green-100"
        >
          <p class="text-xs font-medium text-green-600 uppercase tracking-wide mb-1">P@1</p>
          <p class="text-3xl font-bold text-green-900">
            {{ (evaluationData.precision_at_1 * 100).toFixed(2) }}%
          </p>
        </div>
        <div
          class="bg-linear-to-br from-purple-50 to-violet-50 rounded-lg p-4 border border-purple-100"
        >
          <p class="text-xs font-medium text-purple-600 uppercase tracking-wide mb-1">P@3</p>
          <p class="text-3xl font-bold text-purple-900">
            {{ (evaluationData.precision_at_3 * 100).toFixed(2) }}%
          </p>
        </div>
        <div
          class="bg-linear-to-br from-orange-50 to-amber-50 rounded-lg p-4 border border-orange-100"
        >
          <p class="text-xs font-medium text-orange-600 uppercase tracking-wide mb-1">P@5</p>
          <p class="text-3xl font-bold text-orange-900">
            {{ (evaluationData.precision_at_5 * 100).toFixed(2) }}%
          </p>
        </div>
      </div>
      <div class="mt-4 grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
        <div class="bg-gray-50 rounded-lg p-3">
          <span class="text-gray-500">Total Students:</span>
          <span class="font-semibold text-gray-900 ml-2">{{ evaluationData.total_students }}</span>
        </div>
        <div class="bg-gray-50 rounded-lg p-3">
          <span class="text-gray-500">Valid Test Cases:</span>
          <span class="font-semibold text-gray-900 ml-2">{{
            evaluationData.valid_test_cases
          }}</span>
        </div>
        <div class="bg-gray-50 rounded-lg p-3">
          <span class="text-gray-500">Top-N Evaluated:</span>
          <span class="font-semibold text-gray-900 ml-2">{{ evaluationData.top_n }}</span>
        </div>
      </div>
    </BaseCard>

    <!-- Per-Student Breakdown -->
    <BaseCard v-if="evaluationData && evaluationData.per_student">
      <template #header>
        <h2 class="text-xl font-bold">Per-Student Breakdown</h2>
      </template>
      <div class="space-y-6">
        <div
          v-for="student in evaluationData.per_student"
          :key="student.student_id"
          class="border border-gray-200 rounded-lg p-4"
        >
          <!-- Student Header -->
          <div class="flex items-center justify-between mb-4">
            <div>
              <h3 class="font-semibold text-gray-900">{{ student.student_name }}</h3>
              <p class="text-xs text-gray-500">Student ID: {{ student.student_id }}</p>
            </div>
            <div class="flex gap-2 text-sm">
              <div class="bg-blue-50 px-3 py-1 rounded-full">
                <span class="text-blue-600 font-medium"
                  >AP: {{ (student.ap * 100).toFixed(2) }}%</span
                >
              </div>
              <div class="bg-green-50 px-3 py-1 rounded-full">
                <span class="text-green-600 font-medium"
                  >Found: {{ student.found_in_top_n }}/{{ student.relevant_in_pool }}</span
                >
              </div>
            </div>
          </div>

          <!-- Student Metrics -->
          <div class="grid grid-cols-3 gap-4 mb-4 text-sm">
            <div class="bg-gray-50 rounded p-2">
              <p class="text-gray-500 text-xs">P@1</p>
              <p class="font-semibold">{{ (student.precision_at_1 * 100).toFixed(2) }}%</p>
            </div>
            <div class="bg-gray-50 rounded p-2">
              <p class="text-gray-500 text-xs">P@3</p>
              <p class="font-semibold">{{ (student.precision_at_3 * 100).toFixed(2) }}%</p>
            </div>
            <div class="bg-gray-50 rounded p-2">
              <p class="text-gray-500 text-xs">P@5</p>
              <p class="font-semibold">{{ (student.precision_at_5 * 100).toFixed(2) }}%</p>
            </div>
          </div>

          <!-- Ranked Mentors Table -->
          <div class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead>
                <tr class="bg-gray-50">
                  <th class="px-3 py-2 text-left text-gray-600">Rank</th>
                  <th class="px-3 py-2 text-left text-gray-600">Mentor</th>
                  <th class="px-3 py-2 text-left text-gray-600">Similarity Score</th>
                  <th class="px-3 py-2 text-left text-gray-600">Relevant</th>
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
                      <span v-if="mentor.is_relevant" class="badge badge-success text-xs"
                        >Relevant</span
                      >
                    </div>
                  </td>
                  <td class="px-3 py-2">
                    <span class="font-mono">{{ (mentor.similarity_score * 100).toFixed(2) }}%</span>
                  </td>
                  <td class="px-3 py-2">
                    <span v-if="mentor.is_relevant" class="text-green-600 font-semibold">✓</span>
                    <span v-else class="text-gray-400">-</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </BaseCard>

    <!-- Empty State -->
    <BaseCard v-if="!evaluationData && !loading && !error">
      <div class="text-center py-12">
        <div
          class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4"
        >
          <svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
            />
          </svg>
        </div>
        <h3 class="text-lg font-semibold text-gray-900 mb-2">No Evaluation Data</h3>
        <p class="text-gray-500 text-sm mb-4">
          Run an evaluation to see CBF recommendation performance metrics
        </p>
      </div>
    </BaseCard>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { apiFetch } from '@/utils/api'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

const loading = ref(false)
const error = ref(null)
const evaluationData = ref(null)

const config = ref({
  top_n: 10,
  student_ids: '',
})

const runEvaluation = async () => {
  loading.value = true
  error.value = null
  evaluationData.value = null

  try {
    const params = new URLSearchParams({
      top_n: config.value.top_n,
    })

    if (config.value.student_ids.trim()) {
      params.append('student_ids', config.value.student_ids.trim())
    }

    const response = await apiFetch(`/api/admin/evaluation/cbf?${params}`)
    evaluationData.value = response.data
  } catch (err) {
    error.value = err.message || 'Failed to run evaluation'
  } finally {
    loading.value = false
  }
}
</script>
