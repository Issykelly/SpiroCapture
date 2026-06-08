// src/hooks/useMediaRecorder.js
import { useRef, useState, useCallback } from 'react'

const PREFERRED_MIME_TYPES = [
  'video/webm;codecs=vp9,opus',
  'video/webm;codecs=vp8,opus',
  'video/webm',
  'video/mp4',
]

function getSupportedMimeType() {
  for (const type of PREFERRED_MIME_TYPES) {
    if (MediaRecorder.isTypeSupported(type)) return type
  }
  return ''
}

/**
 * useMediaRecorder
 *
 * Returns:
 *   streamRef        — live MediaStream ref (attach to <video> srcObject)
 *   status           — 'idle' | 'requesting' | 'ready' | 'recording' | 'stopped' | 'error'
 *   errorMessage     — string | null
 *   elapsed          — seconds elapsed during recording
 *   videoBlob        — Blob | null (set after recording stops)
 *   videoUrl         — object URL for preview
 *   mimeType         — MIME type used
 *   startCamera      — fn: request camera access
 *   startRecording   — fn: begin recording
 *   stopRecording    — fn: stop recording
 *   reset            — fn: clear everything and return to idle
 */
export function useMediaRecorder({ maxSeconds = 15 } = {}) {
  const streamRef = useRef(null)
  const mediaRecorderRef = useRef(null)
  const chunksRef = useRef([])
  const timerRef = useRef(null)
  const autoStopRef = useRef(null)

  const [status, setStatus] = useState('idle')
  const [errorMessage, setErrorMessage] = useState(null)
  const [elapsed, setElapsed] = useState(0)
  const [videoBlob, setVideoBlob] = useState(null)
  const [videoUrl, setVideoUrl] = useState(null)
  const [mimeType, setMimeType] = useState('')

  const startCamera = useCallback(async () => {
    setStatus('requesting')
    setErrorMessage(null)
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user',
        },
        audio: false, // spirometry capture is video-only
      })
      streamRef.current = stream
      setStatus('ready')
    } catch (err) {
      let msg = 'Camera access was denied or is unavailable.'
      if (err.name === 'NotFoundError') msg = 'No camera found on this device.'
      if (err.name === 'NotAllowedError') msg = 'Camera permission was denied. Please allow camera access in your browser settings and try again.'
      if (err.name === 'NotReadableError') msg = 'Camera is already in use by another application.'
      setErrorMessage(msg)
      setStatus('error')
    }
  }, [])

  const startRecording = useCallback(() => {
    if (!streamRef.current) return
    chunksRef.current = []

    const type = getSupportedMimeType()
    setMimeType(type)

    const recorder = new MediaRecorder(streamRef.current, type ? { mimeType: type } : undefined)
    mediaRecorderRef.current = recorder

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunksRef.current.push(e.data)
    }

    recorder.onstop = () => {
      const blob = new Blob(chunksRef.current, { type: type || 'video/webm' })
      const url = URL.createObjectURL(blob)
      setVideoBlob(blob)
      setVideoUrl(url)
      setStatus('stopped')
      clearInterval(timerRef.current)
      clearTimeout(autoStopRef.current)
    }

    recorder.start(250) // collect data every 250ms
    setStatus('recording')
    setElapsed(0)

    timerRef.current = setInterval(() => {
      setElapsed((s) => s + 1)
    }, 1000)

    // Auto-stop after maxSeconds
    autoStopRef.current = setTimeout(() => {
      if (mediaRecorderRef.current?.state === 'recording') {
        mediaRecorderRef.current.stop()
      }
    }, maxSeconds * 1000)
  }, [maxSeconds])

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current?.state === 'recording') {
      mediaRecorderRef.current.stop()
    }
    clearTimeout(autoStopRef.current)
  }, [])

  const reset = useCallback(() => {
    stopRecording()
    clearInterval(timerRef.current)
    clearTimeout(autoStopRef.current)

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
    if (videoUrl) {
      URL.revokeObjectURL(videoUrl)
    }

    setStatus('idle')
    setErrorMessage(null)
    setElapsed(0)
    setVideoBlob(null)
    setVideoUrl(null)
    setMimeType('')
    chunksRef.current = []
  }, [stopRecording, videoUrl])

  return {
    streamRef,
    status,
    errorMessage,
    elapsed,
    videoBlob,
    videoUrl,
    mimeType,
    startCamera,
    startRecording,
    stopRecording,
    reset,
  }
}
