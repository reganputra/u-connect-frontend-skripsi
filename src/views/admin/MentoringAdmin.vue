<template>
  <div class="space-y-6">
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-3xl font-bold text-gray-900">Ringkasan Mentoring</h1>
        <p class="text-gray-500 text-sm mt-1">Sekilas platform mentoring</p>
      </div>
      <router-link
        to="/admin"
        class="text-indigo-600 hover:text-indigo-800 text-sm font-medium flex items-center gap-1"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="2"
            d="M15 19l-7-7 7-7"
          />
        </svg>
        Kembali ke Dasbor
      </router-link>
    </div>

    <!-- Info Banner -->
    <div class="p-4 bg-indigo-50 border border-indigo-200 rounded-xl flex gap-3">
      <svg
        class="w-5 h-5 text-indigo-500 flex-shrink-0 mt-0.5"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        <path
          stroke-linecap="round"
          stroke-linejoin="round"
          stroke-width="2"
          d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
        />
      </svg>
      <div class="text-sm text-indigo-700">
        <p class="font-medium mb-1">Mentoring adalah mandiri</p>
        <p>
          Mahasiswa mengirim permintaan langsung ke mentor. Mentor dapat menyetujui atau menolak
          permintaan mereka sendiri. Peran admin tidak mengelola pasangan mentor-mahasiswa individu.
        </p>
      </div>
    </div>

    <!-- Stats from dashboard -->
    <div
      v-if="adminStore.loading && !adminStore.stats"
      class="grid grid-cols-1 md:grid-cols-3 gap-4 animate-pulse"
    >
      <div v-for="i in 3" :key="i" class="bg-white rounded-xl p-6 border border-gray-100 shadow-sm">
        <div class="h-4 bg-gray-200 rounded w-2/3 mb-3"></div>
        <div class="h-8 bg-gray-200 rounded w-1/2"></div>
      </div>
    </div>

    <div v-else-if="adminStore.stats" class="grid grid-cols-1 md:grid-cols-3 gap-4">
      <BaseCard>
        <div class="flex items-center gap-4">
          <div class="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center">
            <svg
              class="w-6 h-6 text-purple-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
              />
            </svg>
          </div>
          <div>
            <p class="text-sm text-gray-500">Total Pengguna</p>
            <p class="text-3xl font-bold text-gray-900">{{ adminStore.stats.users }}</p>
          </div>
        </div>
      </BaseCard>
      <BaseCard>
        <div class="flex items-center gap-4">
          <div class="w-12 h-12 bg-yellow-100 rounded-xl flex items-center justify-center">
            <svg
              class="w-6 h-6 text-yellow-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
          <div>
            <p class="text-sm text-gray-500">Laporan Tertunda</p>
            <p class="text-3xl font-bold text-gray-900">{{ adminStore.stats.reports_pending }}</p>
          </div>
        </div>
      </BaseCard>
      <BaseCard>
        <div class="flex items-center gap-4">
          <div class="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center">
            <svg
              class="w-6 h-6 text-green-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
          </div>
          <div>
            <p class="text-sm text-gray-500">Lowongan Pekerjaan</p>
            <p class="text-3xl font-bold text-gray-900">{{ adminStore.stats.jobs }}</p>
          </div>
        </div>
      </BaseCard>
    </div>

    <!-- Quick links -->
    <BaseCard>
      <template #header><h2 class="text-lg font-semibold">Tindakan Admin Terkait</h2></template>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
        <router-link
          to="/admin/users?role=alumni"
          class="flex items-center gap-3 p-4 rounded-xl border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition-colors"
        >
          <div
            class="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center flex-shrink-0"
          >
            <svg
              class="w-5 h-5 text-indigo-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
              />
            </svg>
          </div>
          <div>
            <p class="font-medium text-gray-900 text-sm">Kelola Mentor Alumni</p>
            <p class="text-xs text-gray-500">
              Lihat dan kelola pengguna alumni yang terdaftar sebagai mentor
            </p>
          </div>
        </router-link>
        <router-link
          to="/admin/users?role=student"
          class="flex items-center gap-3 p-4 rounded-xl border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 transition-colors"
        >
          <div
            class="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0"
          >
            <svg
              class="w-5 h-5 text-green-600"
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
          </div>
          <div>
            <p class="font-medium text-gray-900 text-sm">Kelola Mahasiswa</p>
            <p class="text-xs text-gray-500">Lihat semua akun mahasiswa dan aktivitas mereka</p>
          </div>
        </router-link>
      </div>
    </BaseCard>
  </div>
</template>

<script setup>
import { onMounted } from 'vue'
import { useAdminStore } from '@/stores/admin'
import BaseCard from '@/components/ui/BaseCard.vue'

const adminStore = useAdminStore()

onMounted(() => {
  if (!adminStore.stats) adminStore.fetchDashboardStats()
})
</script>
