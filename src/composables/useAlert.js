import { ref } from 'vue'

const alertState = ref({
  show: false,
  title: 'Alert',
  message: '',
  confirmText: 'OK'
})

export function useAlert() {
  const showAlert = (message, title = 'Alert', confirmText = 'OK') => {
    alertState.value = {
      show: true,
      title,
      message,
      confirmText
    }
  }

  const closeAlert = () => {
    alertState.value.show = false
  }

  return {
    alertState,
    showAlert,
    closeAlert
  }
}
