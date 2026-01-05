<template>
  <div class="space-y-6">
    <h1 class="text-3xl font-bold text-gray-900">Admin Dashboard</h1>

    <!-- Stats Grid -->
    <div class="grid grid-cols-1 md:grid-cols-4 gap-6">
      <BaseCard>
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-600 mb-1">Total Users</p>
            <p class="text-3xl font-bold text-gray-900">150</p>
          </div>
          <div class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
            <svg
              class="w-6 h-6 text-blue-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
              />
            </svg>
          </div>
        </div>
      </BaseCard>

      <BaseCard>
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-600 mb-1">Forum Threads</p>
            <p class="text-3xl font-bold text-gray-900">{{ forumStore.threads.length }}</p>
          </div>
          <div class="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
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
                d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z"
              />
            </svg>
          </div>
        </div>
      </BaseCard>

      <BaseCard>
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-600 mb-1">Job Postings</p>
            <p class="text-3xl font-bold text-gray-900">{{ jobsStore.jobs.length }}</p>
          </div>
          <div class="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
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
                d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
          </div>
        </div>
      </BaseCard>
      <BaseCard>
        <div class="flex items-center justify-between">
          <div>
            <p class="text-sm text-gray-600 mb-1">Upcoming Events</p>
            <p class="text-3xl font-bold text-gray-900">{{ eventsStore.events.length }}</p>
          </div>
          <div class="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
            <svg
              class="w-6 h-6 text-orange-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>
        </div>
      </BaseCard>
    </div>

    <!-- Quick Actions -->
    <BaseCard>
      <template #header>
        <h2 class="text-xl font-semibold">Quick Actions</h2>
      </template>
      <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
        <router-link
          to="/admin/users"
          class="flex flex-col items-center p-4 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <div class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-2">
            <svg
              class="w-6 h-6 text-blue-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
              />
            </svg>
          </div>
          <span class="text-sm font-medium text-gray-900">Manage Users</span>
        </router-link>

        <router-link
          to="/admin/tracer"
          class="flex flex-col items-center p-4 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <div class="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-2">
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
                d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
              />
            </svg>
          </div>
          <span class="text-sm font-medium text-gray-900">Tracer Study</span>
        </router-link>

        <router-link
          to="/admin/export"
          class="flex flex-col items-center p-4 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <div class="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center mb-2">
            <svg
              class="w-6 h-6 text-orange-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
              />
            </svg>
          </div>
          <span class="text-sm font-medium text-gray-900">Export Data</span>
        </router-link>

        <router-link
          to="/admin/categories"
          class="flex flex-col items-center p-4 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <div class="w-12 h-12 bg-indigo-100 rounded-lg flex items-center justify-center mb-2">
            <svg
              class="w-6 h-6 text-indigo-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
              />
            </svg>
          </div>
          <span class="text-sm font-medium text-gray-900">Manage Categories</span>
        </router-link>

        <router-link
          to="/admin/mentoring"
          class="flex flex-col items-center p-4 rounded-lg hover:bg-gray-50 transition-colors"
        >
          <div class="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-2">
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
                d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
              />
            </svg>
          </div>
          <span class="text-sm font-medium text-gray-900">Mentoring Matches</span>
        </router-link>
      </div>
    </BaseCard>

    <!-- Recent Activity -->
    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <BaseCard>
        <template #header>
          <h2 class="text-xl font-semibold">Recent Job Postings</h2>
        </template>
        <div class="space-y-3">
          <div
            v-for="job in jobsStore.jobs.slice(0, 5)"
            :key="job.id"
            class="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50"
          >
            <div>
              <p class="font-medium text-gray-900">{{ job.title }}</p>
              <p class="text-sm text-gray-600">{{ job.company }}</p>
            </div>
            <span :class="['badge', job.status === 'active' ? 'badge-success' : 'badge-warning']">
              {{ job.status }}
            </span>
          </div>
        </div>
      </BaseCard>

      <BaseCard>
        <template #header>
          <h2 class="text-xl font-semibold">Recent Forum Activity</h2>
        </template>
        <div class="space-y-3">
          <div
            v-for="thread in forumStore.threads.slice(0, 5)"
            :key="thread.id"
            class="p-3 rounded-lg hover:bg-gray-50"
          >
            <p class="font-medium text-gray-900 mb-1">{{ thread.title }}</p>
            <p class="text-sm text-gray-600">
              {{ thread.author.name }} • {{ thread.replyCount }} replies
            </p>
          </div>
        </div>
      </BaseCard>
    </div>
  </div>
</template>

<script setup>
import { useForumStore } from '@/stores/forum'
import { useJobsStore } from '@/stores/jobs'
import { useEventsStore } from '@/stores/events'

import BaseCard from '@/components/ui/BaseCard.vue'

const forumStore = useForumStore()
const jobsStore = useJobsStore()
const eventsStore = useEventsStore()
</script>
