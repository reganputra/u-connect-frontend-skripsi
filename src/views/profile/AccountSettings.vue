<template>
  <div class="max-w-4xl mx-auto space-y-6">
    <!-- Header -->
    <div class="flex items-center justify-between">
      <h1 class="text-3xl font-bold text-gray-900">Account Settings</h1>
      <router-link to="/profile" class="text-blue-600 hover:text-blue-700">
        ← Back to Profile
      </router-link>
    </div>

    <!-- Change Password Section -->
    <BaseCard>
      <template #header>
        <h2 class="text-xl font-semibold">Change Password</h2>
        <p class="text-sm text-gray-600 mt-1">Update your account password</p>
      </template>
      <ChangePassword @success="handlePasswordChangeSuccess" />
    </BaseCard>
  </div>
</template>

<script setup>
import { useAuthStore } from '@/stores/auth'
import BaseCard from '@/components/ui/BaseCard.vue'
import ChangePassword from '@/views/auth/ChangePassword.vue'

const authStore = useAuthStore()

const handlePasswordChangeSuccess = () => {
  // Password changed successfully
  console.log('Password changed successfully')
}
</script>
