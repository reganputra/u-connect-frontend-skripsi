<template>
  <div class="space-y-6">
    <BaseCard>
      <div class="text-center py-8">
        <h1 class="text-3xl font-bold text-gray-900 mb-4">Program Mentoring</h1>
        <p class="text-lg text-gray-600 mb-8">
          Terhubung dengan alumni berpengalaman untuk membimbing perjalanan karier Anda
        </p>

        <div class="flex justify-center gap-4">
          <router-link to="/mentoring/mentors">
            <BaseButton variant="primary" size="lg"> Cari Mentor </BaseButton>
          </router-link>
          <BaseButton variant="outline" size="lg"> Jadi Mentor </BaseButton>
        </div>
      </div>
    </BaseCard>

    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <BaseCard>
        <div class="text-center">
          <div
            class="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4"
          >
            <svg
              class="w-8 h-8 text-blue-600"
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
          </div>
          <h3 class="text-lg font-semibold text-gray-900 mb-2">Cari Mentor</h3>
          <p class="text-gray-600">
            Telusuri alumni berpengalaman berdasarkan keahlian dan keahlian
          </p>
        </div>
      </BaseCard>

      <BaseCard>
        <div class="text-center">
          <div
            class="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4"
          >
            <svg
              class="w-8 h-8 text-green-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
              />
            </svg>
          </div>
          <h3 class="text-lg font-semibold text-gray-900 mb-2">Minta Sesi</h3>
          <p class="text-gray-600">Terhubung dengan mentor untuk bimbingan dan saran</p>
        </div>
      </BaseCard>

      <BaseCard>
        <div class="text-center">
          <div
            class="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4"
          >
            <svg
              class="w-8 h-8 text-purple-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M13 10V3L4 14h7v7l9-11h-7z"
              />
            </svg>
          </div>
          <h3 class="text-lg font-semibold text-gray-900 mb-2">Tumbuh Bersama</h3>
          <p class="text-gray-600">Bangun hubungan profesional yang langgeng</p>
        </div>
      </BaseCard>
    </div>

    <BaseCard>
      <template #header>
        <h2 class="text-xl font-semibold">Mentor Tersedia</h2>
      </template>
      <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div
          v-for="mentor in mentoringStore.mentors.slice(0, 4)"
          :key="mentor.id"
          class="flex items-start gap-4 p-4 rounded-lg hover:bg-gray-50 cursor-pointer transition-colors"
          @click="$router.push('/mentoring/mentors')"
        >
          <div
            class="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-medium flex-shrink-0"
          >
            {{ mentor.name.charAt(0) }}
          </div>
          <div class="flex-1">
            <h3 class="font-semibold text-gray-900">{{ mentor.name }}</h3>
            <p class="text-sm text-gray-600 mb-2">{{ mentor.jobTitle }} at {{ mentor.company }}</p>
            <div class="flex flex-wrap gap-1">
              <span
                v-for="skill in mentor.skills.slice(0, 3)"
                :key="skill"
                class="badge badge-primary text-xs"
              >
                {{ skill }}
              </span>
            </div>
          </div>
        </div>
      </div>
      <template #footer>
        <router-link to="/mentoring/mentors">
          <BaseButton variant="outline" class="w-full">Lihat Semua Mentor</BaseButton>
        </router-link>
      </template>
    </BaseCard>
  </div>
</template>

<script setup>
import { useMentoringStore } from '@/stores/mentoring'
import BaseCard from '@/components/ui/BaseCard.vue'
import BaseButton from '@/components/ui/BaseButton.vue'

const mentoringStore = useMentoringStore()
</script>
