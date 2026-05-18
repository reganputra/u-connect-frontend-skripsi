<template>
  <header class="bg-white border-b border-gray-200 sticky top-0 z-40">
    <div class="container-custom">
      <div class="flex items-center justify-between h-16">
        <!-- Logo -->
        <router-link to="/" class="flex items-center gap-2">
          <div
            class="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center"
          >
            <span class="text-white font-bold text-xl">AC</span>
          </div>
          <span class="text-lg font-bold text-gray-900">Alumni Connect</span>
        </router-link>

        <!-- Navigation -->
        <nav class="hidden md:flex items-center gap-6">
          <router-link
            v-if="!authStore.isCompanyEmployee"
            to="/feed"
            class="px-3 py-2 rounded-md text-sm font-medium hover:bg-gray-100 transition-colors"
            active-class="bg-blue-100 text-blue-700"
            >Feed</router-link
          >
          <router-link
            v-if="!authStore.isCompanyEmployee"
            to="/chat"
            class="px-3 py-2 rounded-md text-sm font-medium hover:bg-gray-100 transition-colors"
            active-class="bg-blue-100 text-blue-700"
            >Pesan</router-link
          >
          <router-link
            to="/groups"
            class="px-3 py-2 rounded-md text-sm font-medium hover:bg-gray-100 transition-colors"
            active-class="bg-blue-100 text-blue-700"
            >Grup</router-link
          >
          <router-link
            to="/jobs"
            class="px-3 py-2 rounded-md text-sm font-medium hover:bg-gray-100 transition-colors"
            active-class="bg-blue-100 text-blue-700"
            >Pekerjaan</router-link
          >
          <router-link
            to="/events"
            class="px-3 py-2 rounded-md text-sm font-medium hover:bg-gray-100 transition-colors"
            active-class="bg-blue-100 text-blue-700"
            >Acara</router-link
          >
          <router-link
            v-if="!authStore.isCompanyEmployee"
            to="/mentoring"
            class="px-3 py-2 rounded-md text-sm font-medium hover:bg-gray-100 transition-colors"
            active-class="bg-blue-100 text-blue-700"
            >Mentoring</router-link
          >
          <router-link
            to="/directory"
            class="px-3 py-2 rounded-md text-sm font-medium hover:bg-gray-100 transition-colors"
            active-class="bg-blue-100 text-blue-700"
            >Direktori</router-link
          >
          <router-link
            v-if="authStore.isAdmin"
            to="/admin"
            class="px-3 py-2 rounded-md text-sm font-medium text-purple-600 hover:bg-purple-50 transition-colors"
            active-class="bg-purple-100"
            >Admin</router-link
          >
        </nav>

        <!-- Right Section -->
        <div class="flex items-center gap-4">
          <!-- Mobile Menu Button -->
          <button
            @click="showMobileMenu = !showMobileMenu"
            class="md:hidden p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <svg
              v-if="!showMobileMenu"
              class="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M4 6h16M4 12h16M4 18h16"
              />
            </svg>
            <svg v-else class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>

          <!-- Notifications -->
          <button
            class="relative p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
            @click="$router.push('/notifications')"
          >
            <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
              />
            </svg>
            <span
              v-if="notificationsStore.unreadCount > 0"
              class="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center"
            >
              {{ notificationsStore.unreadCount }}
            </span>
          </button>

          <!-- User Menu -->
          <div class="relative">
            <button
              @click="showUserMenu = !showUserMenu"
              class="flex items-center gap-2 p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <img
                v-if="authStore.user?.photo || authStore.user?.picture"
                :src="authStore.user?.photo || authStore.user?.picture"
                class="w-8 h-8 rounded-full object-cover"
                alt="Profile"
              />
              <div
                v-else
                class="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-medium"
              >
                {{ authStore.user?.name?.charAt(0) || 'U' }}
              </div>
              <svg
                class="w-4 h-4 text-gray-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  stroke-linecap="round"
                  stroke-linejoin="round"
                  stroke-width="2"
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>

            <!-- Dropdown -->
            <Transition name="dropdown">
              <div
                v-if="showUserMenu"
                class="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 py-2"
              >
                <div class="px-4 py-3 border-b border-gray-200">
                  <p class="text-sm font-medium text-gray-900">{{ authStore.user?.name }}</p>
                  <p class="text-xs text-gray-500">{{ authStore.user?.email }}</p>
                </div>
                <router-link
                  to="/profile"
                  class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  @click="showUserMenu = false"
                >
                  Lihat Profil
                </router-link>
                <router-link
                  to="/"
                  class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  @click="showUserMenu = false"
                >
                  Aktivitas Saya
                </router-link>
                <router-link
                  to="/profile/edit"
                  class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  @click="showUserMenu = false"
                >
                  Edit Profil
                </router-link>
                <router-link
                  to="/profile/settings"
                  class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  @click="showUserMenu = false"
                >
                  Pengaturan Akun
                </router-link>
                <button
                  @click="handleLogout"
                  class="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50"
                >
                  Keluar
                </button>
              </div>
            </Transition>
          </div>
        </div>
      </div>

      <!-- Mobile Navigation Menu -->
      <Transition name="mobile-menu">
        <div v-if="showMobileMenu" class="md:hidden border-t border-gray-200 bg-white">
          <nav class="flex flex-col space-y-1 p-4">
            <router-link
              v-if="!authStore.isCompanyEmployee"
              to="/feed"
              class="px-3 py-2 rounded-md text-sm font-medium hover:bg-gray-100 transition-colors"
              active-class="bg-blue-100 text-blue-700"
              @click="showMobileMenu = false"
              >Feed</router-link
            >
            <router-link
              v-if="!authStore.isCompanyEmployee"
              to="/chat"
              class="px-3 py-2 rounded-md text-sm font-medium hover:bg-gray-100 transition-colors"
              active-class="bg-blue-100 text-blue-700"
              @click="showMobileMenu = false"
              >Pesan</router-link
            >
            <router-link
              to="/groups"
              class="px-3 py-2 rounded-md text-sm font-medium hover:bg-gray-100 transition-colors"
              active-class="bg-blue-100 text-blue-700"
              @click="showMobileMenu = false"
              >Grup</router-link
            >
            <router-link
              to="/jobs"
              class="px-3 py-2 rounded-md text-sm font-medium hover:bg-gray-100 transition-colors"
              active-class="bg-blue-100 text-blue-700"
              @click="showMobileMenu = false"
              >Pekerjaan</router-link
            >
            <router-link
              to="/events"
              class="px-3 py-2 rounded-md text-sm font-medium hover:bg-gray-100 transition-colors"
              active-class="bg-blue-100 text-blue-700"
              @click="showMobileMenu = false"
              >Acara</router-link
            >
            <router-link
              v-if="!authStore.isCompanyEmployee"
              to="/mentoring"
              class="px-3 py-2 rounded-md text-sm font-medium hover:bg-gray-100 transition-colors"
              active-class="bg-blue-100 text-blue-700"
              @click="showMobileMenu = false"
              >Mentoring</router-link
            >
            <router-link
              to="/directory"
              class="px-3 py-2 rounded-md text-sm font-medium hover:bg-gray-100 transition-colors"
              active-class="bg-blue-100 text-blue-700"
              @click="showMobileMenu = false"
              >Direktori</router-link
            >
            <router-link
              v-if="authStore.isAdmin"
              to="/admin"
              class="px-3 py-2 rounded-md text-sm font-medium text-purple-600 hover:bg-purple-50 transition-colors"
              active-class="bg-purple-100"
              @click="showMobileMenu = false"
              >Admin</router-link
            >
          </nav>
        </div>
      </Transition>
    </div>
  </header>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useNotificationsStore } from '@/stores/notifications'

const router = useRouter()
const authStore = useAuthStore()
const notificationsStore = useNotificationsStore()
const showUserMenu = ref(false)
const showMobileMenu = ref(false)

const handleLogout = () => {
  authStore.logout()
  router.push('/login')
}
</script>

<style scoped>
.dropdown-enter-active,
.dropdown-leave-active {
  transition: all 0.2s ease;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

.mobile-menu-enter-active,
.mobile-menu-leave-active {
  transition: all 0.2s ease;
}

.mobile-menu-enter-from,
.mobile-menu-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>
