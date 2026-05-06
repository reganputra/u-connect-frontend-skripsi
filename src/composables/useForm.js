/**
 * Form Composable
 *
 * Reusable form handling with validation, submission, and error management.
 *
 * @example
 * const {
 *   form,
 *   errors,
 *   isSubmitting,
 *   isDirty,
 *   submit,
 *   reset,
 *   validate
 * } = useForm({
 *   initialValues: { name: '', email: '' },
 *   onSubmit: async (values) => await api.create(values),
 *   validate: (values) => { if (!values.name) return { name: 'Required' } }
 * })
 */

import { ref, computed, reactive, watch } from 'vue'

export function useForm(options = {}) {
  const {
    initialValues = {},
    onSubmit,
    validate,
    transform = (values) => values,
    resetOnSuccess = false,
  } = options

  // Form state
  const form = reactive({ ...initialValues })
  const originalValues = ref({ ...initialValues })
  const errors = ref({})
  const isSubmitting = ref(false)
  const submitError = ref(null)
  const submitCount = ref(0)

  // Track touched fields
  const touched = ref(new Set())

  // Computed
  const isDirty = computed(() => {
    return JSON.stringify(form) !== JSON.stringify(originalValues.value)
  })

  const isValid = computed(() => {
    return Object.keys(errors.value).length === 0
  })

  const hasErrors = computed(() => {
    return Object.keys(errors.value).length > 0
  })

  const isIdle = computed(() => !isSubmitting.value)

  const fieldErrors = computed(() => {
    return (fieldName) => {
      if (!touched.value.has(fieldName)) return null
      return errors.value[fieldName] || null
    }
  })

  // Set a field value
  const setField = (field, value) => {
    form[field] = value
    touched.value.add(field)

    // Clear error when field is modified
    if (errors.value[field]) {
      delete errors.value[field]
      errors.value = { ...errors.value }
    }
  }

  // Set multiple fields
  const setFields = (fields) => {
    for (const [key, value] of Object.entries(fields)) {
      form[key] = value
      touched.value.add(key)
    }

    // Clear errors for modified fields
    for (const key of Object.keys(fields)) {
      if (errors.value[key]) {
        delete errors.value[key]
      }
    }
    errors.value = { ...errors.value }
  }

  // Touch a field (mark as interacted with)
  const touchField = (field) => {
    touched.value.add(field)
  }

  // Clear a specific error
  const clearError = (field) => {
    if (errors.value[field]) {
      delete errors.value[field]
      errors.value = { ...errors.value }
    }
  }

  // Clear all errors
  const clearErrors = () => {
    errors.value = {}
  }

  // Validate form
  const runValidation = () => {
    if (!validate) return true

    const validationErrors = validate(form)

    if (validationErrors && Object.keys(validationErrors).length > 0) {
      errors.value = validationErrors
      return false
    }

    errors.value = {}
    return true
  }

  // Validate a single field
  const validateField = (field) => {
    if (!validate) return true

    const validationErrors = validate(form)
    const fieldError = validationErrors?.[field]

    if (fieldError) {
      errors.value = { ...errors.value, [field]: fieldError }
      return false
    } else {
      clearError(field)
      return true
    }
  }

  // Submit form
  const submit = async (event) => {
    if (event?.preventDefault) {
      event.preventDefault()
    }

    // Mark all fields as touched
    Object.keys(form).forEach((key) => touched.value.add(key))

    // Validate
    if (!runValidation()) {
      return { success: false, errors: errors.value }
    }

    if (!onSubmit) {
      console.warn('[useForm] No onSubmit handler provided')
      return { success: false }
    }

    isSubmitting.value = true
    submitError.value = null
    submitCount.value++

    try {
      const transformedValues = transform({ ...form })
      const result = await onSubmit(transformedValues)

      if (resetOnSuccess) {
        reset()
      }

      return { success: true, data: result }
    } catch (error) {
      submitError.value = error?.message || 'Submission failed'

      // Handle API validation errors
      if (error?.data?.errors) {
        errors.value = { ...errors.value, ...error.data.errors }
      }

      return { success: false, error }
    } finally {
      isSubmitting.value = false
    }
  }

  // Reset form to initial values
  const reset = (newValues = null) => {
    const valuesToUse = newValues || initialValues

    // Reset form values
    Object.keys(form).forEach((key) => delete form[key])
    Object.assign(form, { ...valuesToUse })

    originalValues.value = { ...valuesToUse }
    errors.value = {}
    submitError.value = null
    touched.value = new Set()
  }

  // Reset to specific values
  const resetTo = (values) => {
    reset(values)
  }

  // Get form values as plain object
  const getValues = () => {
    return { ...form }
  }

  // Watch for changes
  const watchForm = (callback) => {
    return watch(
      () => ({ ...form }),
      (newVal, oldVal) => {
        callback(newVal, oldVal)
      },
      { deep: true }
    )
  }

  return {
    // State
    form,
    errors,
    isSubmitting,
    submitError,
    submitCount,
    touched,

    // Computed
    isDirty,
    isValid,
    hasErrors,
    isIdle,
    fieldErrors,

    // Actions
    setField,
    setFields,
    touchField,
    clearError,
    clearErrors,
    validate: runValidation,
    validateField,
    submit,
    reset,
    resetTo,
    getValues,
    watchForm,
  }
}

export default useForm
