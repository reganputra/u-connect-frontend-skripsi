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
            <StudentDetail :student="student" />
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
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { apiFetch } from '@/utils/api'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import StudentDetail from './EvaluationStudentDetail.vue'

// ---- State ----
const loading = ref({ main: false, compare: false })
const error = ref({ main: null, compare: null })
const evaluationData = ref(null)
const compareData = ref(null)
const activeTab = ref('main')

const config = ref({
  top_n: 10,
  student_ids: '',
})

// ---- Tabs ----
const tabs = [
  { key: 'main', label: '📊 Evaluasi Utama', activeClass: 'border-blue-600 text-blue-600' },
  { key: 'compare', label: '🔬 Tanpa Lemmatizer', activeClass: 'border-orange-500 text-orange-600' },
  { key: 'side-by-side', label: '⚖️ Perbandingan', activeClass: 'border-indigo-600 text-indigo-600' },
]

const comparisonMetrics = [
  { key: 'map', label: 'MAP' },
  { key: 'precision_at_1', label: 'Precision@1' },
  { key: 'precision_at_3', label: 'Precision@3' },
  { key: 'precision_at_5', label: 'Precision@5' },
  { key: 'recall_at_5', label: 'Recall@5' },
  { key: 'ndcg_at_5', label: 'NDCG@5' },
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
