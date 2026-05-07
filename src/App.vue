<script setup>
import { onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import NotificationToast from '@/components/ui/NotificationToast.vue'
import GlobalAlert from '@/components/ui/GlobalAlert.vue'

const authStore = useAuthStore()

onMounted(() => {
  authStore.initAuth()
})
</script>

<template>
  <router-view />
  <NotificationToast />
  <GlobalAlert />
</template>
