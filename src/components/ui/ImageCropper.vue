<template>
  <BaseModal v-model="internalValue" :title="title" size="lg" :z-index="60" @close="handleClose">
    <div class="flex flex-col gap-4">
      <div v-if="src" class="cropper-wrapper">
        <Cropper
          ref="cropperRef"
          class="cropper"
          :src="src"
          :stencil-props="stencilProps"
          :image-restriction="imageRestriction"
          @change="handleChange"
        />
      </div>

      <div class="flex justify-center gap-4 mt-2">
        <BaseButton variant="outline" size="sm" @click="rotate(90)">
          <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path
              stroke-linecap="round"
              stroke-linejoin="round"
              stroke-width="2"
              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
            />
          </svg>
          Rotate
        </BaseButton>
        <BaseButton variant="outline" size="sm" @click="flip(true, false)"> Flip H </BaseButton>
        <BaseButton variant="outline" size="sm" @click="flip(false, true)"> Flip V </BaseButton>
      </div>
    </div>

    <template #actions>
      <div class="flex justify-between w-full">
        <div>
          <BaseButton v-if="showSkip" variant="ghost" @click="handleSkip">Use Original</BaseButton>
        </div>
        <div class="flex gap-2">
          <BaseButton variant="secondary" @click="handleClose">Cancel</BaseButton>
          <BaseButton variant="primary" @click="handleCrop">Apply Crop</BaseButton>
        </div>
      </div>
    </template>
  </BaseModal>
</template>

<script setup>
import { ref, watch, computed } from 'vue'
import { Cropper } from 'vue-advanced-cropper'
import 'vue-advanced-cropper/dist/style.css'
import BaseModal from './BaseModal.vue'
import BaseButton from './BaseButton.vue'

const props = defineProps({
  modelValue: Boolean,
  src: String,
  title: {
    type: String,
    default: 'Crop Image',
  },
  aspectRatio: {
    type: Number,
    default: null,
  },
  imageRestriction: {
    type: String,
    default: 'fit-area',
  },
  showSkip: {
    type: Boolean,
    default: true,
  },
})

const emit = defineEmits(['update:modelValue', 'crop', 'skip', 'close'])

const cropperRef = ref(null)
const internalValue = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
})

const stencilProps = computed(() => {
  return {
    aspectRatio: props.aspectRatio,
  }
})

const result = ref(null)

const handleChange = ({ coordinates, canvas }) => {
  result.value = { coordinates, canvas }
}

const handleCrop = () => {
  if (result.value && result.value.canvas) {
    // Get the cropped image as a data URL or blob
    const canvas = result.value.canvas
    const dataUrl = canvas.toDataURL()

    // Convert to WebP Blob for uploading
    canvas.toBlob(
      (blob) => {
        const isWebp = blob?.type === 'image/webp'
        emit('crop', {
          dataUrl,
          blob,
          file: new File([blob], isWebp ? 'cropped-image.webp' : 'cropped-image.jpg', {
            type: isWebp ? 'image/webp' : 'image/jpeg',
          }),
        })
        internalValue.value = false
      },
      'image/webp',
      0.82,
    )
  }
}

const handleSkip = () => {
  emit('skip')
  internalValue.value = false
}

const handleClose = () => {
  internalValue.value = false
  emit('close')
}

const rotate = (angle) => {
  cropperRef.value.rotate(angle)
}

const flip = (h, v) => {
  cropperRef.value.flip(h, v)
}
</script>

<style scoped>
.cropper-wrapper {
  max-height: 500px;
  background: #f8fafc;
  border-radius: 0.5rem;
  overflow: hidden;
}

.cropper {
  width: 100%;
  height: 400px;
  background: #ddd;
}
</style>
