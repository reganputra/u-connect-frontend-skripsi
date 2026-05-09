import { useAlert } from '@/composables/useAlert.js'

// Global alert function that can be used anywhere
export function showAlert(message, title = 'Alert', confirmText = 'OK') {
  const { showAlert } = useAlert()
  showAlert(message, title, confirmText)
}
