<template>
  <BaseModal v-model="showModel">
    <template #title>Report Content</template>
    <form @submit.prevent="handleSubmit" class="space-y-4">
      <!-- Report Type -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">Reason <span class="text-red-500">*</span></label>
        <select v-model="form.report_type" class="input" required>
          <option value="" disabled>Select a reason</option>
          <option v-for="reason in reportsStore.reportReasons" :key="reason.value" :value="reason.value">
            {{ reason.label }}
          </option>
        </select>
      </div>

      <!-- Description — required only when "other" -->
      <div>
        <label class="block text-sm font-medium text-gray-700 mb-1">
          Description
          <span v-if="form.report_type === 'other'" class="text-red-500">*</span>
          <span v-else class="text-gray-400">(optional)</span>
        </label>
        <textarea
          v-model="form.description"
          rows="4"
          class="input"
          placeholder="Provide additional details about this report..."
          :required="form.report_type === 'other'"
        ></textarea>
      </div>

      <div class="flex justify-end gap-3 mt-6">
        <BaseButton type="button" variant="secondary" @click="$emit('close')">Cancel</BaseButton>
        <BaseButton
          type="submit"
          variant="danger"
          :loading="loading"
          :disabled="!form.report_type || (form.report_type === 'other' && !form.description.trim())"
        >Submit Report</BaseButton>
      </div>
    </form>
  </BaseModal>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import BaseModal from '@/components/ui/BaseModal.vue'
import BaseButton from '@/components/ui/BaseButton.vue'
import { useReportsStore } from '@/stores/reports'

const props = defineProps({
  show: Boolean,
  loading: Boolean,
})

const emit = defineEmits(['close', 'submit'])

const showModel = computed({
  get: () => props.show,
  set: (value) => { if (!value) emit('close') },
})

const reportsStore = useReportsStore()

const form = ref({ report_type: '', description: '' })

// Reset form when modal opens
watch(() => props.show, (open) => {
  if (open) form.value = { report_type: '', description: '' }
})

const handleSubmit = () => {
  if (!form.value.report_type) return
  if (form.value.report_type === 'other' && !form.value.description.trim()) return
  emit('submit', { report_type: form.value.report_type, description: form.value.description })
  form.value = { report_type: '', description: '' }
}
</script>
