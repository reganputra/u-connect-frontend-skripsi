<template>
  <div class="space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between flex-wrap gap-3">
      <div>
        <h1 class="text-3xl font-bold text-gray-900">Panel Evaluasi CBF</h1>
        <p class="text-gray-500 mt-1 text-sm">
          Evaluasi &amp; perbandingan kinerja sistem rekomendasi Content-Based Filtering
        </p>
      </div>
      <div class="flex items-center gap-2 flex-wrap">
        <BaseButton variant="secondary" @click="runEvaluation" :loading="loading.main">
          <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
          Jalankan Evaluasi
        </BaseButton>
        <button
          @click="runComparison"
          :disabled="loading.compare"
          class="inline-flex items-center px-4 py-2 text-sm font-medium rounded-lg border border-orange-300 bg-orange-50 text-orange-700 hover:bg-orange-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <svg
            v-if="loading.compare"
            class="w-4 h-4 mr-2 animate-spin"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
          <svg v-else class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
            />
          </svg>
          Jalankan Pembanding (Tanpa Lemmatizer)
        </button>
      </div>
    </div>

    <!-- Configuration -->
    <BaseCard>
      <template #header>
        <h2 class="text-xl font-bold">Konfigurasi Evaluasi</h2>
      </template>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1">Rekomendasi Top-N</label>
          <input v-model.number="config.top_n" type="number" min="1" max="50" class="input" />
        </div>
        <div>
          <label class="block text-sm font-medium text-gray-700 mb-1"
            >ID Mahasiswa (dipisahkan koma, opsional)</label
          >
          <input
            v-model="config.student_ids"
            type="text"
            placeholder="mis. 2,3,49,50 (kosongkan untuk semua)"
            class="input"
          />
        </div>
      </div>
    </BaseCard>

    <!-- Mode Tabs -->
    <div class="flex gap-0 border-b border-gray-200">
      <button
        v-for="tab in tabs"
        :key="tab.key"
        @click="activeTab = tab.key"
        :class="[
          'px-5 py-2.5 text-sm font-medium border-b-2 -mb-px transition-colors whitespace-nowrap',
          activeTab === tab.key
            ? tab.activeClass
            : 'border-transparent text-gray-500 hover:text-gray-700',
        ]"
      >
        {{ tab.label }}
      </button>
    </div>

    <!-- ===================== TAB: EVALUASI UTAMA ===================== -->
    <template v-if="activeTab === 'main'">
      <!-- Error -->
      <div
        v-if="error.main"
        class="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm flex items-center gap-2"
      >
        <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
          />
        </svg>
        {{ error.main }}
      </div>

      <!-- Skeleton loader -->
      <div v-if="loading.main" class="space-y-4">
        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <div
            v-for="i in 6"
            :key="i"
            class="rounded-lg p-4 border border-gray-100 animate-pulse bg-gray-100 h-20"
          ></div>
        </div>
      </div>

      <!-- Overall Metrics -->
      <BaseCard v-if="evaluationData">
        <template #header>
          <div class="flex items-center gap-2">
            <span class="w-2.5 h-2.5 rounded-full bg-blue-500 inline-block"></span>
            <h2 class="text-xl font-bold">Metrik Kinerja — Dengan Bilingual Lemmatizer</h2>
          </div>
        </template>
        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <div class="bg-linear-to-br from-blue-50 to-indigo-50 rounded-lg p-4 border border-blue-100">
            <p class="text-xs font-medium text-blue-600 uppercase tracking-wide mb-1">MAP</p>
            <p class="text-3xl font-bold text-blue-900">{{ pct(evaluationData.map) }}</p>
          </div>
          <div class="bg-linear-to-br from-green-50 to-emerald-50 rounded-lg p-4 border border-green-100">
            <p class="text-xs font-medium text-green-600 uppercase tracking-wide mb-1">P@1</p>
            <p class="text-3xl font-bold text-green-900">{{ pct(evaluationData.precision_at_1) }}</p>
          </div>
          <div class="bg-linear-to-br from-purple-50 to-violet-50 rounded-lg p-4 border border-purple-100">
            <p class="text-xs font-medium text-purple-600 uppercase tracking-wide mb-1">P@3</p>
            <p class="text-3xl font-bold text-purple-900">{{ pct(evaluationData.precision_at_3) }}</p>
          </div>
          <div class="bg-linear-to-br from-orange-50 to-amber-50 rounded-lg p-4 border border-orange-100">
            <p class="text-xs font-medium text-orange-600 uppercase tracking-wide mb-1">P@5</p>
            <p class="text-3xl font-bold text-orange-900">{{ pct(evaluationData.precision_at_5) }}</p>
          </div>
          <div class="bg-linear-to-br from-teal-50 to-cyan-50 rounded-lg p-4 border border-teal-100">
            <p class="text-xs font-medium text-teal-600 uppercase tracking-wide mb-1">Recall@5</p>
            <p class="text-3xl font-bold text-teal-900">{{ pct(evaluationData.recall_at_5) }}</p>
          </div>
          <div class="bg-linear-to-br from-indigo-50 to-blue-50 rounded-lg p-4 border border-indigo-100">
            <p class="text-xs font-medium text-indigo-600 uppercase tracking-wide mb-1">NDCG@5</p>
            <p class="text-3xl font-bold text-indigo-900">{{ pct(evaluationData.ndcg_at_5) }}</p>
          </div>
        </div>
        <div class="mt-4 grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
          <div class="bg-gray-50 rounded-lg p-3">
            <span class="text-gray-500">Total Mahasiswa:</span>
            <span class="font-semibold text-gray-900 ml-2">{{ evaluationData.total_students }}</span>
          </div>
          <div class="bg-gray-50 rounded-lg p-3">
            <span class="text-gray-500">Kasus Uji Valid:</span>
            <span class="font-semibold text-gray-900 ml-2">{{ evaluationData.valid_test_cases }}</span>
          </div>
          <div class="bg-gray-50 rounded-lg p-3">
            <span class="text-gray-500">Top-N Dievaluasi:</span>
            <span class="font-semibold text-gray-900 ml-2">{{ evaluationData.top_n }}</span>
          </div>
        </div>
      </BaseCard>

      <!-- Per-Student Breakdown -->
      <BaseCard v-if="evaluationData && evaluationData.per_student">
        <template #header>
          <h2 class="text-xl font-bold">Rincian Per-Mahasiswa</h2>
        </template>
        <div class="space-y-6">
          <div
            v-for="student in evaluationData.per_student"
            :key="student.student_id"
            class="border border-gray-200 rounded-lg p-4"
          >
            <StudentDetail :student="student" @trace="handleTraceClick" />
          </div>
        </div>
      </BaseCard>

      <!-- Empty State -->
      <BaseCard v-if="!evaluationData && !loading.main && !error.main">
        <div class="text-center py-12">
          <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
              />
            </svg>
          </div>
          <h3 class="text-lg font-semibold text-gray-900 mb-2">Tidak Ada Data Evaluasi</h3>
          <p class="text-gray-500 text-sm mb-4">
            Jalankan evaluasi untuk melihat metrik kinerja rekomendasi CBF
          </p>
        </div>
      </BaseCard>
    </template>

    <!-- ===================== TAB: PEMBANDING (TANPA LEMMA) ===================== -->
    <template v-if="activeTab === 'compare'">
      <!-- Error -->
      <div
        v-if="error.compare"
        class="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm flex items-center gap-2"
      >
        <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
          />
        </svg>
        {{ error.compare }}
      </div>

      <!-- Skeleton loader -->
      <div v-if="loading.compare" class="space-y-4">
        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <div
            v-for="i in 6"
            :key="i"
            class="rounded-lg p-4 border border-gray-100 animate-pulse bg-gray-100 h-20"
          ></div>
        </div>
      </div>

      <!-- Overall Metrics (No Lemma) -->
      <BaseCard v-if="compareData">
        <template #header>
          <div class="flex items-center gap-2">
            <span class="w-2.5 h-2.5 rounded-full bg-orange-500 inline-block"></span>
            <h2 class="text-xl font-bold">Metrik Kinerja — Tanpa Bilingual Lemmatizer</h2>
          </div>
        </template>
        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <div class="bg-linear-to-br from-orange-50 to-red-50 rounded-lg p-4 border border-orange-100">
            <p class="text-xs font-medium text-orange-600 uppercase tracking-wide mb-1">MAP</p>
            <p class="text-3xl font-bold text-orange-900">{{ pct(compareData.map) }}</p>
          </div>
          <div class="bg-linear-to-br from-amber-50 to-yellow-50 rounded-lg p-4 border border-amber-100">
            <p class="text-xs font-medium text-amber-600 uppercase tracking-wide mb-1">P@1</p>
            <p class="text-3xl font-bold text-amber-900">{{ pct(compareData.precision_at_1) }}</p>
          </div>
          <div class="bg-linear-to-br from-rose-50 to-pink-50 rounded-lg p-4 border border-rose-100">
            <p class="text-xs font-medium text-rose-600 uppercase tracking-wide mb-1">P@3</p>
            <p class="text-3xl font-bold text-rose-900">{{ pct(compareData.precision_at_3) }}</p>
          </div>
          <div class="bg-linear-to-br from-red-50 to-orange-50 rounded-lg p-4 border border-red-100">
            <p class="text-xs font-medium text-red-600 uppercase tracking-wide mb-1">P@5</p>
            <p class="text-3xl font-bold text-red-900">{{ pct(compareData.precision_at_5) }}</p>
          </div>
          <div class="bg-linear-to-br from-teal-50 to-cyan-50 rounded-lg p-4 border border-teal-100">
            <p class="text-xs font-medium text-teal-600 uppercase tracking-wide mb-1">Recall@5</p>
            <p class="text-3xl font-bold text-teal-900">{{ pct(compareData.recall_at_5) }}</p>
          </div>
          <div class="bg-linear-to-br from-indigo-50 to-blue-50 rounded-lg p-4 border border-indigo-100">
            <p class="text-xs font-medium text-indigo-600 uppercase tracking-wide mb-1">NDCG@5</p>
            <p class="text-3xl font-bold text-indigo-900">{{ pct(compareData.ndcg_at_5) }}</p>
          </div>
        </div>
        <div class="mt-4 grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
          <div class="bg-gray-50 rounded-lg p-3">
            <span class="text-gray-500">Total Mahasiswa:</span>
            <span class="font-semibold text-gray-900 ml-2">{{ compareData.total_students }}</span>
          </div>
          <div class="bg-gray-50 rounded-lg p-3">
            <span class="text-gray-500">Kasus Uji Valid:</span>
            <span class="font-semibold text-gray-900 ml-2">{{ compareData.valid_test_cases }}</span>
          </div>
          <div class="bg-gray-50 rounded-lg p-3">
            <span class="text-gray-500">Top-N Dievaluasi:</span>
            <span class="font-semibold text-gray-900 ml-2">{{ compareData.top_n }}</span>
          </div>
        </div>
      </BaseCard>

      <!-- Per-Student Breakdown (No Lemma) -->
      <BaseCard v-if="compareData && compareData.per_student">
        <template #header>
          <h2 class="text-xl font-bold">Rincian Per-Mahasiswa (Tanpa Lemmatizer)</h2>
        </template>
        <div class="space-y-6">
          <div
            v-for="student in compareData.per_student"
            :key="student.student_id"
            class="border border-orange-100 rounded-lg p-4"
          >
            <StudentDetail :student="student" accent="orange" />
          </div>
        </div>
      </BaseCard>

      <!-- Empty State -->
      <BaseCard v-if="!compareData && !loading.compare && !error.compare">
        <div class="text-center py-12">
          <div class="w-16 h-16 bg-orange-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg class="w-8 h-8 text-orange-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
              />
            </svg>
          </div>
          <h3 class="text-lg font-semibold text-gray-900 mb-2">Tidak Ada Data Pembanding</h3>
          <p class="text-gray-500 text-sm mb-4">
            Klik <strong>"Jalankan Pembanding (Tanpa Lemmatizer)"</strong> untuk melihat metrik kinerja CBF tanpa preprocessing Bilingual Lemmatizer
          </p>
        </div>
      </BaseCard>
    </template>

    <!-- ===================== TAB: PERBANDINGAN BERDAMPINGAN ===================== -->
    <template v-if="activeTab === 'side-by-side'">
      <!-- Warning if data is missing -->
      <div
        v-if="!evaluationData || !compareData"
        class="p-5 bg-amber-50 border border-amber-200 rounded-lg text-amber-800 text-sm flex items-start gap-3"
      >
        <svg class="w-5 h-5 shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
          />
        </svg>
        <div>
          <p class="font-semibold mb-1">Data Belum Lengkap</p>
          <ul class="list-disc list-inside space-y-1 text-amber-700">
            <li v-if="!evaluationData">Jalankan <strong>Evaluasi</strong> (Dengan Lemmatizer) terlebih dahulu.</li>
            <li v-if="!compareData">Jalankan <strong>Pembanding</strong> (Tanpa Lemmatizer) terlebih dahulu.</li>
          </ul>
        </div>
      </div>

      <template v-else>
        <!-- Comparison Summary Cards -->
        <BaseCard>
          <template #header>
            <h2 class="text-xl font-bold">Perbandingan Metrik Keseluruhan</h2>
          </template>
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div
              v-for="m in comparisonMetrics"
              :key="m.key"
              class="border border-gray-200 rounded-xl p-4"
            >
              <p class="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">{{ m.label }}</p>
              <div class="flex items-end justify-between gap-2">
                <div>
                  <p class="text-xs text-blue-500 mb-0.5">Dengan Lemmatizer</p>
                  <p class="text-2xl font-bold text-blue-700">{{ pct(evaluationData[m.key]) }}</p>
                </div>
                <div class="text-right">
                  <p class="text-xs text-orange-500 mb-0.5">Tanpa Lemmatizer</p>
                  <p class="text-2xl font-bold text-orange-700">{{ pct(compareData[m.key]) }}</p>
                </div>
              </div>
              <!-- Delta indicator -->
              <div class="mt-2 pt-2 border-t border-gray-100">
                <div
                  class="text-xs font-medium flex items-center gap-1"
                  :class="getDeltaClass(evaluationData[m.key], compareData[m.key])"
                >
                  <span>{{ getDeltaLabel(evaluationData[m.key], compareData[m.key]) }}</span>
                  <span>{{ getDelta(evaluationData[m.key], compareData[m.key]) }}</span>
                </div>
              </div>
            </div>
          </div>
        </BaseCard>

        <!-- Side-by-side per student table -->
        <BaseCard v-if="evaluationData.per_student && compareData.per_student">
          <template #header>
            <h2 class="text-xl font-bold">Perbandingan Metrik Per-Mahasiswa</h2>
          </template>
          <div class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead>
                <tr class="bg-gray-50">
                  <th class="px-3 py-2 text-left text-gray-600 min-w-[180px]" rowspan="2">
                    Mahasiswa
                  </th>
                  <th
                    class="px-3 py-2 text-center text-blue-600 font-semibold border-l border-gray-200"
                    colspan="6"
                  >
                    🔵 Dengan Lemmatizer
                  </th>
                  <th
                    class="px-3 py-2 text-center text-orange-600 font-semibold border-l border-gray-200"
                    colspan="6"
                  >
                    🟠 Tanpa Lemmatizer
                  </th>
                </tr>
                <tr class="bg-gray-50 border-b border-gray-200">
                  <th class="px-3 py-1.5 text-center text-xs font-medium text-blue-500 border-l border-gray-200">AP</th>
                  <th class="px-3 py-1.5 text-center text-xs font-medium text-blue-500">P@1</th>
                  <th class="px-3 py-1.5 text-center text-xs font-medium text-blue-500">P@3</th>
                  <th class="px-3 py-1.5 text-center text-xs font-medium text-blue-500">P@5</th>
                  <th class="px-3 py-1.5 text-center text-xs font-medium text-teal-500">R@5</th>
                  <th class="px-3 py-1.5 text-center text-xs font-medium text-indigo-500">NDCG@5</th>
                  <th class="px-3 py-1.5 text-center text-xs font-medium text-orange-500 border-l border-gray-200">AP</th>
                  <th class="px-3 py-1.5 text-center text-xs font-medium text-orange-500">P@1</th>
                  <th class="px-3 py-1.5 text-center text-xs font-medium text-orange-500">P@3</th>
                  <th class="px-3 py-1.5 text-center text-xs font-medium text-orange-500">P@5</th>
                  <th class="px-3 py-1.5 text-center text-xs font-medium text-teal-400">R@5</th>
                  <th class="px-3 py-1.5 text-center text-xs font-medium text-indigo-400">NDCG@5</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="row in sideBySideRows"
                  :key="row.student_id"
                  class="border-b border-gray-100 hover:bg-gray-50 transition-colors"
                >
                  <td class="px-3 py-2.5">
                    <p class="font-medium text-gray-900">{{ row.student_name }}</p>
                    <p class="text-xs text-gray-400">ID: {{ row.student_id }}</p>
                  </td>
                  <!-- With Lemma columns -->
                  <td class="px-3 py-2.5 text-center font-mono text-blue-700 border-l border-gray-100">
                    {{ row.main ? pct(row.main.ap) : '—' }}
                  </td>
                  <td class="px-3 py-2.5 text-center font-mono text-blue-700">
                    {{ row.main ? pct(row.main.precision_at_1) : '—' }}
                  </td>
                  <td class="px-3 py-2.5 text-center font-mono text-blue-700">
                    {{ row.main ? pct(row.main.precision_at_3) : '—' }}
                  </td>
                  <td class="px-3 py-2.5 text-center font-mono text-blue-700">
                    {{ row.main ? pct(row.main.precision_at_5) : '—' }}
                  </td>
                  <td class="px-3 py-2.5 text-center font-mono text-teal-700">
                    {{ row.main ? pct(row.main.recall_at_5) : '—' }}
                  </td>
                  <td class="px-3 py-2.5 text-center font-mono text-indigo-700">
                    {{ row.main ? pct(row.main.ndcg_at_5) : '—' }}
                  </td>
                  <!-- No Lemma columns -->
                  <td class="px-3 py-2.5 text-center font-mono text-orange-700 border-l border-gray-100">
                    {{ row.compare ? pct(row.compare.ap) : '—' }}
                  </td>
                  <td class="px-3 py-2.5 text-center font-mono text-orange-700">
                    {{ row.compare ? pct(row.compare.precision_at_1) : '—' }}
                  </td>
                  <td class="px-3 py-2.5 text-center font-mono text-orange-700">
                    {{ row.compare ? pct(row.compare.precision_at_3) : '—' }}
                  </td>
                  <td class="px-3 py-2.5 text-center font-mono text-orange-700">
                    {{ row.compare ? pct(row.compare.precision_at_5) : '—' }}
                  </td>
                  <td class="px-3 py-2.5 text-center font-mono text-teal-600">
                    {{ row.compare ? pct(row.compare.recall_at_5) : '—' }}
                  </td>
                  <td class="px-3 py-2.5 text-center font-mono text-indigo-600">
                    {{ row.compare ? pct(row.compare.ndcg_at_5) : '—' }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </BaseCard>
      </template>
    </template>

    <!-- ===================== TAB: AUDIT & PELACAKAN (EXPLAIN) ===================== -->
    <template v-if="activeTab === 'explain'">
      <!-- Explain Inputs -->
      <BaseCard>
        <template #header>
          <h2 class="text-xl font-bold">Parameter Audit Rekomendasi</h2>
        </template>
        <form @submit.prevent="fetchTrace" class="space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">ID Mahasiswa *</label>
              <input v-model.number="explainParams.student_id" type="number" required class="input" placeholder="Masukkan ID User Mahasiswa" />
            </div>
            <div>
              <label class="block text-sm font-medium text-gray-700 mb-1">ID Mentor *</label>
              <input v-model.number="explainParams.mentor_id" type="number" required class="input" placeholder="Masukkan ID User Mentor" />
            </div>
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-700 mb-1">Kueri Kustom (Opsional)</label>
            <textarea v-model="explainParams.q" rows="2" class="input" placeholder="Isi untuk mensimulasikan kueri pencarian kustom (meng-override profil mahasiswa)"></textarea>
          </div>
          <div class="flex justify-end">
            <BaseButton type="submit" variant="primary" :loading="loading.explain">
              <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              Lacak Perhitungan
            </BaseButton>
          </div>
        </form>
      </BaseCard>

      <!-- Error explain -->
      <div
        v-if="error.explain"
        class="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm flex items-center gap-2"
      >
        <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
        {{ error.explain }}
      </div>

      <!-- No trace loaded -->
      <BaseCard v-if="!explainData && !loading.explain">
        <div class="text-center py-12">
          <div class="w-16 h-16 bg-purple-50 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg class="w-8 h-8 text-purple-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
            </svg>
          </div>
          <h3 class="text-lg font-semibold text-gray-900 mb-2">Belum Ada Pelacakan Berjalan</h3>
          <p class="text-gray-500 text-sm">
            Masukkan ID Mahasiswa dan ID Mentor di atas, atau klik tombol <strong>"Audit"</strong> pada daftar mahasiswa untuk melacak rincian perhitungan kemiripan secara matematis.
          </p>
        </div>
      </BaseCard>

      <!-- Skeleton loader explain -->
      <div v-if="loading.explain" class="space-y-4 animate-pulse">
        <div class="h-24 bg-gray-100 rounded-lg"></div>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div class="h-48 bg-gray-100 rounded-lg"></div>
          <div class="h-48 bg-gray-100 rounded-lg"></div>
        </div>
        <div class="h-64 bg-gray-100 rounded-lg"></div>
      </div>

      <!-- Trace Data Display -->
      <div v-if="explainData && !loading.explain" class="space-y-6">
        <!-- Summary Cards -->
        <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
          <!-- Score Card -->
          <div class="bg-linear-to-br from-purple-50 to-indigo-50 border border-purple-100 rounded-xl p-5 flex flex-col justify-between">
            <div>
              <p class="text-xs font-semibold text-purple-600 uppercase tracking-wide mb-1">Skor Kemiripan (Cosine Similarity)</p>
              <h3 class="text-4xl font-extrabold text-purple-900">{{ pct(explainData.similarity_score) }}</h3>
            </div>
            <p class="text-xs text-purple-700 mt-2 font-mono font-medium">Dot Product: {{ explainData.dot_product?.toFixed(4) || '0.0000' }}</p>
          </div>
          <!-- Student Card -->
          <div class="bg-white border border-gray-200 rounded-xl p-5">
            <p class="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Profil Mahasiswa</p>
            <h4 class="text-lg font-bold text-gray-900">{{ explainData.student_name }}</h4>
            <p class="text-sm text-gray-500">ID User: {{ explainData.student_id }}</p>
            <div class="mt-2 text-xs text-gray-400 line-clamp-2" :title="explainData.query_text">
              Kueri: "{{ explainData.query_text }}"
            </div>
          </div>
          <!-- Mentor Card -->
          <div class="bg-white border border-gray-200 rounded-xl p-5">
            <p class="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-1">Profil Mentor</p>
            <h4 class="text-lg font-bold text-gray-900">{{ explainData.mentor_name }}</h4>
            <p class="text-sm text-gray-500">ID User: {{ explainData.mentor_id }}</p>
            <div class="mt-2 text-xs text-gray-400 line-clamp-2" :title="explainData.mentor_text">
              Profil: "{{ explainData.mentor_text }}"
            </div>
          </div>
        </div>

        <!-- Preprocessing / Tokens -->
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
          <!-- Student Tokens -->
          <BaseCard>
            <template #header>
              <h3 class="font-bold text-gray-900 text-sm">Hasil Preprocessing Kueri Mahasiswa</h3>
            </template>
            <div class="space-y-3">
              <p class="text-sm text-gray-700 font-mono bg-gray-50 p-3 rounded-lg max-h-64 overflow-y-auto border border-gray-100">{{ explainData.query_text }}</p>
              <div>
                <p class="text-xs font-semibold text-gray-700 mb-2">Token Hasil Preprocessing ({{ explainData.query_tokens?.length || 0 }}):</p>
                <div class="flex flex-wrap gap-1.5 max-h-72 overflow-y-auto p-2 border border-gray-200 rounded-lg">
                  <span v-for="(t, idx) in explainData.query_tokens" :key="idx" class="px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-100 rounded-md text-xs font-mono">
                    {{ t }}
                  </span>
                  <span v-if="!explainData.query_tokens?.length" class="text-xs text-gray-400">Tidak ada token</span>
                </div>
              </div>
            </div>
          </BaseCard>
          <!-- Mentor Tokens -->
          <BaseCard>
            <template #header>
              <h3 class="font-bold text-gray-900 text-sm">Hasil Preprocessing Profil Mentor</h3>
            </template>
            <div class="space-y-3">
              <p class="text-sm text-gray-700 font-mono bg-gray-50 p-3 rounded-lg max-h-64 overflow-y-auto border border-gray-100">{{ explainData.mentor_text }}</p>
              <div>
                <p class="text-xs font-semibold text-gray-700 mb-2">Token Hasil Preprocessing ({{ explainData.mentor_tokens?.length || 0 }}):</p>
                <div class="flex flex-wrap gap-1.5 max-h-72 overflow-y-auto p-2 border border-gray-200 rounded-lg">
                  <span v-for="(t, idx) in explainData.mentor_tokens" :key="idx" class="px-2 py-0.5 bg-orange-50 text-orange-700 border border-orange-100 rounded-md text-xs font-mono">
                    {{ t }}
                  </span>
                  <span v-if="!explainData.mentor_tokens?.length" class="text-xs text-gray-400">Tidak ada token</span>
                </div>
              </div>
            </div>
          </BaseCard>
        </div>

        <!-- Matching Terms & Mathematical Formula -->
        <BaseCard>
          <template #header>
            <h3 class="font-bold text-gray-900">1. Analisis Term yang Cocok (Matching Terms)</h3>
          </template>
          <p class="text-xs text-gray-500 mb-4">
            Daftar term (kata kunci) yang ditemukan pada kedua dokumen beserta bobot ternormalisasi dan hasil perkaliannya.
            Formula Cosine Similarity: <code>Cosine(Q, D) = Q • D / (||Q|| × ||D||)</code>. Bobot di bawah ini adalah bobot TF-IDF yang sudah dinormalisasi (Unit Vector).
          </p>
          <div class="overflow-x-auto">
            <table class="w-full text-sm">
              <thead>
                <tr class="bg-gray-50 border-b border-gray-200">
                  <th class="px-3 py-2 text-left text-gray-600 font-medium">Term / Kata Kunci</th>
                  <th class="px-3 py-2 text-center text-gray-600 font-medium">Bobot Mahasiswa (Q)</th>
                  <th class="px-3 py-2 text-center text-gray-600 font-medium">Bobot Mentor (D)</th>
                  <th class="px-3 py-2 text-right text-gray-600 font-medium">Hasil Perkalian (Q × D)</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="m in explainData.matching_terms" :key="m.term" class="border-b border-gray-100 hover:bg-gray-50 font-mono">
                  <td class="px-3 py-2.5 text-left font-sans font-semibold text-purple-700">{{ m.term }}</td>
                  <td class="px-3 py-2.5 text-center">{{ m.query_weight?.toFixed(4) || '0.0000' }}</td>
                  <td class="px-3 py-2.5 text-center">{{ m.mentor_weight?.toFixed(4) || '0.0000' }}</td>
                  <td class="px-3 py-2.5 text-right font-bold text-green-700">{{ m.product?.toFixed(4) || '0.0000' }}</td>
                </tr>
                <tr v-if="!explainData.matching_terms?.length" class="border-b border-gray-100">
                  <td colspan="4" class="px-3 py-6 text-center text-gray-400 text-xs font-sans">
                    Tidak ada term yang cocok yang menghasilkan skor di atas nol.
                  </td>
                </tr>
                <tr class="bg-purple-50 font-bold border-t border-purple-200">
                  <td colspan="3" class="px-3 py-3 text-left text-purple-900 font-sans">Total Dot Product (Σ Perkalian Bobot)</td>
                  <td class="px-3 py-3 text-right text-purple-900 font-mono">{{ explainData.dot_product?.toFixed(4) || '0.0000' }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </BaseCard>

        <!-- Collapsible Details for TF, IDF, TF-IDF Tables -->
        <BaseCard>
          <template #header>
            <div class="flex items-center justify-between flex-wrap gap-2">
              <h3 class="font-bold text-gray-900">2. Rincian Perhitungan Komponen Vektor Lengkap</h3>
              <div class="flex bg-gray-100 p-0.5 rounded-lg text-xs">
                <button
                  v-for="subt in explainDetailTabs"
                  :key="subt.key"
                  @click="activeExplainDetailTab = subt.key"
                  :class="[
                    'px-2.5 py-1 font-medium rounded-md transition-colors',
                    activeExplainDetailTab === subt.key ? 'bg-white shadow-xs text-gray-900 font-semibold' : 'text-gray-500 hover:text-gray-900'
                  ]"
                >
                  {{ subt.label }}
                </button>
              </div>
            </div>
          </template>

          <!-- TF Sub-tab -->
          <div v-if="activeExplainDetailTab === 'tf'" class="space-y-4">
            <p class="text-xs text-gray-500">
              <strong>Term Frequency (TF)</strong>: Frekuensi kemunculan term dalam kueri mahasiswa (Q) dan profil mentor (D).
              Rumus: <code>TF = count / total_tokens</code>.
            </p>
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <!-- Student TF -->
              <div>
                <h4 class="text-xs font-bold text-blue-700 uppercase mb-2">TF Mahasiswa</h4>
                <div class="overflow-x-auto max-h-96 overflow-y-auto border border-gray-100 rounded-md">
                  <table class="w-full text-xs font-mono">
                    <thead class="bg-gray-50 sticky top-0 border-b border-gray-100">
                      <tr>
                        <th class="px-3 py-2 text-left">Term</th>
                        <th class="px-3 py-2 text-center">Frekuensi</th>
                        <th class="px-3 py-2 text-center">Total Token</th>
                        <th class="px-3 py-2 text-right">Nilai TF</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="t in explainData.query_tf" :key="t.term" class="border-b border-gray-50 hover:bg-gray-50">
                        <td class="px-3 py-1.5 text-left font-sans font-medium text-gray-700">{{ t.term }}</td>
                        <td class="px-3 py-1.5 text-center">{{ t.count }}</td>
                        <td class="px-3 py-1.5 text-center">{{ t.total }}</td>
                        <td class="px-3 py-1.5 text-right">{{ t.tf?.toFixed(4) }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
              <!-- Mentor TF -->
              <div>
                <h4 class="text-xs font-bold text-orange-700 uppercase mb-2">TF Mentor</h4>
                <div class="overflow-x-auto max-h-96 overflow-y-auto border border-gray-100 rounded-md">
                  <table class="w-full text-xs font-mono">
                    <thead class="bg-gray-50 sticky top-0 border-b border-gray-100">
                      <tr>
                        <th class="px-3 py-2 text-left">Term</th>
                        <th class="px-3 py-2 text-center">Frekuensi</th>
                        <th class="px-3 py-2 text-center">Total Token</th>
                        <th class="px-3 py-2 text-right">Nilai TF</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="t in explainData.mentor_tf" :key="t.term" class="border-b border-gray-50 hover:bg-gray-50">
                        <td class="px-3 py-1.5 text-left font-sans font-medium text-gray-700">{{ t.term }}</td>
                        <td class="px-3 py-1.5 text-center">{{ t.count }}</td>
                        <td class="px-3 py-1.5 text-center">{{ t.total }}</td>
                        <td class="px-3 py-1.5 text-right">{{ t.tf?.toFixed(4) }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          <!-- IDF Sub-tab -->
          <div v-if="activeExplainDetailTab === 'idf'" class="space-y-4">
            <p class="text-xs text-gray-500">
              <strong>Inverse Document Frequency (IDF)</strong>: Mengukur seberapa penting suatu term di seluruh korpus profil mentor.
              Rumus: <code>IDF = ln(1 + (N - DF + 0.5) / (DF + 0.5))</code> atau rumus varian logaritmik lainnya dari korpus.
            </p>
            <div class="overflow-x-auto max-h-96 border border-gray-100 rounded-md font-mono text-xs">
              <table class="w-full">
                <thead class="bg-gray-50 sticky top-0 border-b border-gray-100">
                  <tr>
                    <th class="px-3 py-2 text-left">Term</th>
                    <th class="px-3 py-2 text-center">Doc Freq (DF)</th>
                    <th class="px-3 py-2 text-center">Total Doc (N)</th>
                    <th class="px-3 py-2 text-right">Nilai IDF</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="t in explainData.idf" :key="t.term" class="border-b border-gray-50 hover:bg-gray-50">
                    <td class="px-3 py-1.5 text-left font-sans font-medium text-gray-700">{{ t.term }}</td>
                    <td class="px-3 py-1.5 text-center">{{ t.doc_freq }}</td>
                    <td class="px-3 py-1.5 text-center">{{ t.total }}</td>
                    <td class="px-3 py-1.5 text-right font-bold text-blue-900">{{ t.idf?.toFixed(4) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- TF-IDF & Normalization Sub-tab -->
          <div v-if="activeExplainDetailTab === 'tfidf'" class="space-y-4">
            <p class="text-xs text-gray-500">
              <strong>TF-IDF &amp; Normalization (Vektor Satuan)</strong>: Pembobotan akhir.
              Pembobotan <code>TF-IDF = TF × IDF</code>. Vektor dinormalisasi menggunakan L2 Normalization (Unit Vector) agar panjang vektor = 1.
              Rumus normalisasi: <code>V_norm = V / sqrt(Σ(V_i^2))</code>.
            </p>
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <!-- Student TF-IDF -->
              <div>
                <h4 class="text-xs font-bold text-blue-700 uppercase mb-2">Vektor Mahasiswa</h4>
                <div class="overflow-x-auto max-h-96 overflow-y-auto border border-gray-100 rounded-md">
                  <table class="w-full text-xs font-mono">
                    <thead class="bg-gray-50 sticky top-0 border-b border-gray-100">
                      <tr>
                        <th class="px-3 py-2 text-left">Term</th>
                        <th class="px-3 py-2 text-center">TF-IDF</th>
                        <th class="px-3 py-2 text-right">Ternormalisasi (Normalized L2)</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="v in explainData.query_vector" :key="v.term" class="border-b border-gray-50 hover:bg-gray-50">
                        <td class="px-3 py-1.5 text-left font-sans font-medium text-gray-700">{{ v.term }}</td>
                        <td class="px-3 py-1.5 text-center">{{ v.tf_idf?.toFixed(4) }}</td>
                        <td class="px-3 py-1.5 text-right font-bold text-blue-700">{{ v.normalized?.toFixed(4) }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
              <!-- Mentor TF-IDF -->
              <div>
                <h4 class="text-xs font-bold text-orange-700 uppercase mb-2">Vektor Mentor</h4>
                <div class="overflow-x-auto max-h-96 overflow-y-auto border border-gray-100 rounded-md">
                  <table class="w-full text-xs font-mono">
                    <thead class="bg-gray-50 sticky top-0 border-b border-gray-100">
                      <tr>
                        <th class="px-3 py-2 text-left">Term</th>
                        <th class="px-3 py-2 text-center">TF-IDF</th>
                        <th class="px-3 py-2 text-right">Ternormalisasi (Normalized L2)</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="v in explainData.mentor_vector" :key="v.term" class="border-b border-gray-50 hover:bg-gray-50">
                        <td class="px-3 py-1.5 text-left font-sans font-medium text-gray-700">{{ v.term }}</td>
                        <td class="px-3 py-1.5 text-center">{{ v.tf_idf?.toFixed(4) }}</td>
                        <td class="px-3 py-1.5 text-right font-bold text-orange-700">{{ v.normalized?.toFixed(4) }}</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </BaseCard>
      </div>
    </template>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { apiFetch } from '@/utils/api'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import StudentDetail from './EvaluationStudentDetail.vue'

// ---- State ----
const loading = ref({ main: false, compare: false, explain: false })
const error = ref({ main: null, compare: null, explain: null })
const evaluationData = ref(null)
const compareData = ref(null)
const explainData = ref(null)
const activeTab = ref('main')

const config = ref({
  top_n: 10,
  student_ids: '',
})

const explainParams = ref({
  student_id: '',
  mentor_id: '',
  q: '',
})

const activeExplainDetailTab = ref('tf')

// ---- Tabs ----
const tabs = [
  { key: 'main', label: '📊 Evaluasi Utama', activeClass: 'border-blue-600 text-blue-600' },
  { key: 'compare', label: '🔬 Tanpa Lemmatizer', activeClass: 'border-orange-500 text-orange-600' },
  { key: 'side-by-side', label: '⚖️ Perbandingan', activeClass: 'border-indigo-600 text-indigo-600' },
  { key: 'explain', label: '🔍 Audit & Pelacakan', activeClass: 'border-purple-600 text-purple-600' },
]

const comparisonMetrics = [
  { key: 'map', label: 'MAP' },
  { key: 'precision_at_1', label: 'Precision@1' },
  { key: 'precision_at_3', label: 'Precision@3' },
  { key: 'precision_at_5', label: 'Precision@5' },
  { key: 'recall_at_5', label: 'Recall@5' },
  { key: 'ndcg_at_5', label: 'NDCG@5' },
]

const explainDetailTabs = [
  { key: 'tf', label: 'Frekuensi Kata (TF)' },
  { key: 'idf', label: 'Kepentingan Kata (IDF)' },
  { key: 'tfidf', label: 'Bobot Akhir (TF-IDF & Normalisasi)' },
]

// ---- Helpers ----
const pct = (v) => (v != null ? (v * 100).toFixed(2) + '%' : '—')

const getDelta = (a, b) => {
  if (a == null || b == null) return ''
  const diff = (a - b) * 100
  const sign = diff > 0 ? '+' : ''
  return `${sign}${diff.toFixed(2)}%`
}

const getDeltaClass = (a, b) => {
  if (a == null || b == null) return 'text-gray-400'
  if (a > b) return 'text-green-600'
  if (a < b) return 'text-red-500'
  return 'text-gray-400'
}

const getDeltaLabel = (a, b) => {
  if (a == null || b == null) return ''
  if (a > b) return '▲ Lemmatizer lebih baik'
  if (a < b) return '▼ Tanpa Lemma lebih baik'
  return '= Setara'
}

const buildParams = () => {
  const params = new URLSearchParams({ top_n: config.value.top_n })
  if (config.value.student_ids.trim()) {
    params.append('student_ids', config.value.student_ids.trim())
  }
  return params
}

// ---- Actions ----
const runEvaluation = async () => {
  loading.value.main = true
  error.value.main = null
  evaluationData.value = null
  try {
    const res = await apiFetch(`/api/admin/evaluation/cbf?${buildParams()}`)
    evaluationData.value = res.data
    activeTab.value = 'main'
  } catch (err) {
    error.value.main = err.message || 'Gagal menjalankan evaluasi'
  } finally {
    loading.value.main = false
  }
}

const runComparison = async () => {
  loading.value.compare = true
  error.value.compare = null
  compareData.value = null
  try {
    const res = await apiFetch(`/api/admin/evaluation/cbf-no-lemma?${buildParams()}`)
    compareData.value = res.data
    activeTab.value = 'compare'
  } catch (err) {
    error.value.compare = err.message || 'Gagal menjalankan evaluasi pembanding'
  } finally {
    loading.value.compare = false
  }
}

const fetchTrace = async () => {
  if (!explainParams.value.student_id || !explainParams.value.mentor_id) {
    error.value.explain = 'ID Mahasiswa dan ID Mentor wajib diisi'
    return
  }
  loading.value.explain = true
  error.value.explain = null
  explainData.value = null
  try {
    const params = new URLSearchParams({
      student_id: explainParams.value.student_id,
      mentor_id: explainParams.value.mentor_id,
    })
    if (explainParams.value.q.trim()) {
      params.append('q', explainParams.value.q.trim())
    }
    const res = await apiFetch(`/api/admin/evaluation/cbf-explain?${params.toString()}`)
    explainData.value = res.data
  } catch (err) {
    error.value.explain = err.message || 'Gagal mengambil detail pelacakan CBF'
  } finally {
    loading.value.explain = false
  }
}

const handleTraceClick = ({ studentId, mentorId }) => {
  explainParams.value.student_id = studentId
  explainParams.value.mentor_id = mentorId
  explainParams.value.q = ''
  activeTab.value = 'explain'
  fetchTrace()
}

// ---- Side-by-side computed ----
const sideBySideRows = computed(() => {
  if (!evaluationData.value?.per_student || !compareData.value?.per_student) return []

  const mainMap = new Map(evaluationData.value.per_student.map((s) => [s.student_id, s]))
  const compareMap = new Map(compareData.value.per_student.map((s) => [s.student_id, s]))

  const ids = new Set([...mainMap.keys(), ...compareMap.keys()])
  return [...ids].map((id) => {
    const main = mainMap.get(id)
    const compare = compareMap.get(id)
    return {
      student_id: id,
      student_name: main?.student_name || compare?.student_name || `Mahasiswa ${id}`,
      main,
      compare,
    }
  })
})
</script>
