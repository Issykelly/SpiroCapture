// src/utils/session.js
// Simple sessionStorage wrapper so patient/clinic IDs survive navigation
// but are cleared when the browser tab closes. Not a security boundary —
// this is a prototype; a production build would use authenticated JWTs.

const KEY = 'erx_session'

export function setSession(data) {
  sessionStorage.setItem(KEY, JSON.stringify(data))
}

export function getSession() {
  try {
    const raw = sessionStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export function clearSession() {
  sessionStorage.removeItem(KEY)
}

export function setRecordingResult(data) {
  sessionStorage.setItem('erx_result', JSON.stringify(data))
}

export function getRecordingResult() {
  try {
    const raw = sessionStorage.getItem('erx_result')
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}
