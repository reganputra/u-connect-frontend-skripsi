<template>
  <Teleport to="body">
    <AlertModal
      v-model="alertState.show"
      :title="alertState.title"
      :message="alertState.message"
      :confirm-text="alertState.confirmText"
      @close="alertState.show = false"
    />
  </Teleport>
</template>

<script setup>
import AlertModal from './AlertModal.vue'
import { useAlert } from '@/composables/useAlert.js'

const { alertState } = useAlert()
</script>
