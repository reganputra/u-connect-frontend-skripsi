import { API_BASE_URL, apiFetch } from '@/utils/api'

const RAW_WS_BASE = import.meta.env?.VITE_WS_URL || API_BASE_URL.replace(/^http/, 'ws')
const WS_BASE_URL = RAW_WS_BASE.replace(/\/+$/, '')

const MAX_RETRIES = 5
const BASE_DELAY_MS = 1_000

let ws = null
let connecting = false
let retries = 0
let reconnectTimer = null
let intentionallyClosed = false

const messageListeners = new Set()
const statusListeners = new Set()

function notifyStatus(status) {
  statusListeners.forEach((fn) => fn(status))
}

function scheduleReconnect() {
  if (intentionallyClosed) return
  if (retries >= MAX_RETRIES) {
    notifyStatus('max-retries')
    return
  }
  const delay = BASE_DELAY_MS * 2 ** retries
  retries++
  clearTimeout(reconnectTimer)
  reconnectTimer = setTimeout(() => {
    connectSharedSocket()
  }, delay)
}

export async function connectSharedSocket() {
  if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) return
  if (connecting) return
  if (!localStorage.getItem('token')) return

  intentionallyClosed = false
  connecting = true

  try {
    const res = await apiFetch('/api/ws/ticket', { method: 'POST' })
    const ticket = res?.data?.ticket
    if (!ticket) {
      connecting = false
      scheduleReconnect()
      return
    }

    const socket = new WebSocket(`${WS_BASE_URL}/api/ws?ticket=${encodeURIComponent(ticket)}`)
    ws = socket

    socket.onopen = () => {
      connecting = false
      retries = 0
      notifyStatus('open')
    }

    socket.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data)
        messageListeners.forEach((fn) => fn(payload))
      } catch {
        // Ignore malformed frames
      }
    }

    socket.onerror = () => {
      // onclose handles reconnect
    }

    socket.onclose = ({ code, wasClean }) => {
      connecting = false
      if (ws === socket) ws = null
      notifyStatus('closed')
      if (intentionallyClosed) return
      if (code === 1008 || (code === 1000 && wasClean)) {
        notifyStatus('max-retries')
        return
      }
      scheduleReconnect()
    }
  } catch {
    connecting = false
    notifyStatus('closed')
    scheduleReconnect()
  }
}

export function reconnectSharedSocket() {
  if (!localStorage.getItem('token')) return
  // Only reconnect if a socket was active or being retried
  const wasActive = !!ws || connecting || !!reconnectTimer || messageListeners.size > 0
  if (!wasActive) return

  clearTimeout(reconnectTimer)
  reconnectTimer = null
  retries = 0
  if (ws) {
    intentionallyClosed = true
    ws.close()
    ws = null
  }
  intentionallyClosed = false
  connectSharedSocket()
}

export function disconnectSharedSocket() {
  intentionallyClosed = true
  connecting = false
  retries = 0
  clearTimeout(reconnectTimer)
  reconnectTimer = null
  if (ws) {
    ws.close()
    ws = null
  }
  notifyStatus('closed')
}

export function isSharedSocketOpen() {
  return ws?.readyState === WebSocket.OPEN
}

export function sendSharedMessage(payload) {
  if (ws?.readyState !== WebSocket.OPEN) return false
  ws.send(JSON.stringify(payload))
  return true
}

export function onSharedSocketMessage(fn) {
  messageListeners.add(fn)
  return () => messageListeners.delete(fn)
}

export function onSharedSocketStatus(fn) {
  statusListeners.add(fn)
  return () => statusListeners.delete(fn)
}
