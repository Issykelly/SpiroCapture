// src/pages/RecordPage.jsx
import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { v4 as uuidv4 } from 'uuid'
import { getSession, setRecordingResult } from '../utils/session'
import { uploadVideo, saveMetadata, isDemoMode } from '../firebase'
import { useMediaRecorder } from '../hooks/useMediaRecorder'
import StepBar from '../components/StepBar'

const MAX_SECONDS = 15

export default function RecordPage() {
  const navigate = useNavigate()
  const session = getSession()

  const liveVideoRef = useRef(null)
  const previewVideoRef = useRef(null)

  const {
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
  } = useMediaRecorder({ maxSeconds: MAX_SECONDS })

  const [uploadProgress, setUploadProgress] = useState(0)
  const [uploadStatus, setUploadStatus] = useState('idle') // idle | uploading | success | failed
  const [uploadError, setUploadError] = useState(null)

  // Guard: redirect if no session
  useEffect(() => {
    if (!session) navigate('/', { replace: true })
  }, [session, navigate])

  // Attach live stream to video element
  useEffect(() => {
    if (liveVideoRef.current && streamRef.current) {
      liveVideoRef.current.srcObject = streamRef.current
    }
  }, [status, streamRef])

  // Stop all camera tracks when the live feed is no longer needed.
  useEffect(() => {
    const isLiveActive = status === 'ready' || status === 'recording'
    if (!isLiveActive && streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
      streamRef.current = null
      if (liveVideoRef.current) liveVideoRef.current.srcObject = null
    }
  }, [status, streamRef])

  // Belt-and-braces: stop tracks on unmount (e.g. navigating away mid-recording)
  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop())
        streamRef.current = null
      }
    }
  }, [streamRef])

  // Attach preview blob to preview video element
  useEffect(() => {
    if (previewVideoRef.current && videoUrl) {
      previewVideoRef.current.src = videoUrl
    }
  }, [videoUrl])

  if (!session) return null

  // ── Helpers ──────────────────────────────────────────────────────────────

  function formatTime(s) {
    const m = Math.floor(s / 60)
    const sec = s % 60
    return `${m}:${String(sec).padStart(2, '0')}`
  }

  const progressPct = Math.min((elapsed / MAX_SECONDS) * 100, 100)

  async function handleSubmit() {
    if (!videoBlob) return
    setUploadStatus('uploading')
    setUploadError(null)

    const recordingId = uuidv4()
    const storagePath = `recordings/${recordingId}.webm`

    try {
      const downloadUrl = await uploadVideo(videoBlob, recordingId, (pct) => {
        setUploadProgress(pct)
      })

      const metadata = {
        recordingId,
        patientId: session.patientId,
        clinicId: session.clinicId,
        sessionStartedAt: session.startedAt,
        capturedAt: new Date().toISOString(),
        videoStoragePath: storagePath,
        videoDownloadUrl: downloadUrl,
        durationSeconds: elapsed,
        mimeType: mimeType || 'video/webm',
        userAgent: navigator.userAgent,
        uploadStatus: 'success',
        appVersion: '1.0.0',
        isDemoMode,
      }

      const docId = await saveMetadata(metadata)

      setRecordingResult({ ...metadata, firestoreDocId: docId })
      setUploadStatus('success')

      // Brief pause so user sees 100% before navigating
      setTimeout(() => navigate('/complete'), 600)
    } catch (err) {
      console.error('Upload failed:', err)
      setUploadError(err?.message || 'Upload failed. Please check your connection and try again.')
      setUploadStatus('failed')

      // Still save metadata with failed status so it's traceable
      try {
        await saveMetadata({
          recordingId: uuidv4(),
          patientId: session.patientId,
          clinicId: session.clinicId,
          capturedAt: new Date().toISOString(),
          uploadStatus: 'failed',
          errorMessage: err?.message,
          appVersion: '1.0.0',
        })
      } catch {
      }
    }
  }

  function handleRetry() {
    setUploadStatus('idle')
    setUploadError(null)
    setUploadProgress(0)
    reset()
  }

  // ── Render states ─────────────────────────────────────────────────────────

  return (
    <div className="page" style={{ paddingTop: 'var(--space-7)', paddingBottom: 'var(--space-8)' }}>
      <div className="card fade-up" style={{ maxWidth: '600px' }}>
        <StepBar current={2} />

        <div className="fade-up fade-up-1" style={{ marginBottom: 'var(--space-5)' }}>
          <span className="label">Step 3 of 4</span>
          <h2 className="heading" style={{ marginTop: 'var(--space-2)' }}>
            {status === 'stopped' ? 'Review your recording' : 'Record your manoeuvre'}
          </h2>
        </div>

        {/* ── IDLE: start camera ── */}
        {status === 'idle' && (
          <div className="fade-up fade-up-2" style={{ textAlign: 'center' }}>
            <div style={{
              background: 'var(--surface-sunken)',
              borderRadius: 'var(--r-lg)',
              aspectRatio: '16/9',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 'var(--space-3)',
              marginBottom: 'var(--space-5)',
              border: '1px dashed var(--border-strong)',
            }}>
              <span style={{ fontSize: '3rem' }}>📷</span>
              <p style={{ color: 'var(--ink-muted)', fontSize: '0.9rem' }}>
                Camera preview will appear here
              </p>
            </div>
            <button className="btn btn-primary btn-lg btn-full" onClick={startCamera}>
              Enable camera
            </button>
            <p style={{ marginTop: 'var(--space-3)', fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
              Your browser will ask for permission. Video is not stored until you submit.
            </p>
          </div>
        )}

        {/* ── REQUESTING ── */}
        {status === 'requesting' && (
          <div style={{ textAlign: 'center', padding: 'var(--space-7) 0' }}>
            <div className="spinner" style={{
              width: 40, height: 40, margin: '0 auto var(--space-4)',
              border: '3px solid var(--border)',
              borderTop: '3px solid var(--accent)',
              borderRadius: '50%',
              animation: 'spin 0.8s linear infinite',
            }} />
            <p style={{ color: 'var(--ink-muted)' }}>Requesting camera access…</p>
          </div>
        )}

        {/* ── ERROR ── */}
        {status === 'error' && (
          <div style={{
            padding: 'var(--space-5)',
            background: 'var(--danger-light)',
            borderRadius: 'var(--r-md)',
            borderLeft: '3px solid var(--danger)',
            marginBottom: 'var(--space-5)',
          }}>
            <p style={{ fontWeight: 600, color: 'var(--danger)', marginBottom: 'var(--space-2)' }}>
              Camera unavailable
            </p>
            <p style={{ fontSize: '0.875rem', color: 'var(--ink-soft)' }}>{errorMessage}</p>
            <button className="btn btn-ghost" style={{ marginTop: 'var(--space-4)' }} onClick={startCamera}>
              Try again
            </button>
          </div>
        )}

        {/* ── READY / RECORDING ── */}
        {(status === 'ready' || status === 'recording') && (
          <div className="fade-up fade-up-2">
            {/* Live video preview */}
            <div style={{ position: 'relative', borderRadius: 'var(--r-lg)', overflow: 'hidden', background: '#000', marginBottom: 'var(--space-4)' }}>
              <video
                ref={liveVideoRef}
                autoPlay
                muted
                playsInline
                style={{ width: '100%', display: 'block', aspectRatio: '16/9', objectFit: 'cover' }}
              />

              {/* Recording indicator */}
              {status === 'recording' && (
                <div style={{
                  position: 'absolute',
                  top: 12,
                  left: 12,
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  background: 'rgba(0,0,0,0.65)',
                  borderRadius: 20,
                  padding: '4px 12px',
                }}>
                  <span style={{
                    width: 8, height: 8, borderRadius: '50%',
                    background: 'var(--danger)',
                    animation: 'pulse 1s ease-in-out infinite',
                  }} />
                  <span style={{ color: '#fff', fontFamily: 'var(--font-mono)', fontSize: '0.75rem' }}>
                    REC {formatTime(elapsed)}
                  </span>
                </div>
              )}

              {/* Time remaining overlay */}
              {status === 'recording' && (
                <div style={{
                  position: 'absolute',
                  top: 12,
                  right: 12,
                  background: 'rgba(0,0,0,0.50)',
                  color: '#fff',
                  fontFamily: 'var(--font-mono)',
                  fontSize: '0.72rem',
                  borderRadius: 12,
                  padding: '3px 10px',
                }}>
                  max {formatTime(MAX_SECONDS - elapsed)}
                </div>
              )}
            </div>

            {/* Progress bar (only during recording) */}
            {status === 'recording' && (
              <div style={{
                height: 4,
                background: 'var(--surface-sunken)',
                borderRadius: 2,
                overflow: 'hidden',
                marginBottom: 'var(--space-4)',
              }}>
                <div style={{
                  height: '100%',
                  width: `${progressPct}%`,
                  background: elapsed < 10 ? 'var(--accent)' : 'var(--warning)',
                  transition: 'width 1s linear',
                  borderRadius: 2,
                }} />
              </div>
            )}

            {/* Instructions reminder */}
            {status === 'ready' && (
              <div style={{
                background: 'var(--accent-light)',
                borderRadius: 'var(--r-md)',
                padding: 'var(--space-3) var(--space-4)',
                marginBottom: 'var(--space-4)',
                fontSize: '0.85rem',
                color: 'var(--ink-soft)',
              }}>
                <strong>Ready?</strong> When you click record, take a full breath in, then exhale as hard and fast as you can for at least 6 seconds.
              </div>
            )}

            {/* Controls */}
            <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
              {status === 'ready' && (
                <>
                  <button className="btn btn-ghost" onClick={() => navigate('/guide')}>
                    ← Guide
                  </button>
                  <button className="btn btn-danger btn-lg" style={{ flex: 1 }} onClick={startRecording}>
                    ● Start recording
                  </button>
                </>
              )}
              {status === 'recording' && (
                <button className="btn btn-primary btn-lg btn-full" onClick={stopRecording}>
                  ■ Stop recording
                </button>
              )}
            </div>
          </div>
        )}

        {/* ── STOPPED: preview + submit ── */}
        {status === 'stopped' && (
          <div className="fade-up fade-up-2">
            <div style={{
              borderRadius: 'var(--r-lg)',
              overflow: 'hidden',
              background: '#000',
              marginBottom: 'var(--space-4)',
              position: 'relative',
            }}>
              <video
                ref={previewVideoRef}
                controls
                playsInline
                style={{ width: '100%', display: 'block', aspectRatio: '16/9', objectFit: 'cover' }}
              />
              <div style={{
                position: 'absolute',
                bottom: 8,
                right: 10,
                background: 'rgba(0,0,0,0.55)',
                color: '#fff',
                fontFamily: 'var(--font-mono)',
                fontSize: '0.7rem',
                borderRadius: 10,
                padding: '2px 8px',
              }}>
                {elapsed}s recorded
              </div>
            </div>

            {/* Quality checklist */}
            <div style={{
              background: 'var(--surface)',
              borderRadius: 'var(--r-md)',
              padding: 'var(--space-4)',
              border: '1px solid var(--border)',
              marginBottom: 'var(--space-5)',
            }}>
              <p style={{ fontWeight: 600, fontSize: '0.88rem', marginBottom: 'var(--space-3)' }}>
                Before submitting, check:
              </p>
              {[
                'Your face is visible throughout',
                'The exhalation lasted at least 6 seconds',
                'There was no significant coughing',
                'The recording is not too dark or blurry',
              ].map((item, i) => (
                <label key={i} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', marginBottom: 'var(--space-2)', fontSize: '0.85rem', cursor: 'pointer' }}>
                  <input type="checkbox" style={{ accentColor: 'var(--success)', width: 16, height: 16 }} />
                  {item}
                </label>
              ))}
            </div>

            {/* Upload progress */}
            {uploadStatus === 'uploading' && (
              <div style={{ marginBottom: 'var(--space-4)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 'var(--space-2)', fontSize: '0.8rem', color: 'var(--ink-muted)' }}>
                  <span>Uploading recording…</span>
                  <span style={{ fontFamily: 'var(--font-mono)' }}>{uploadProgress}%</span>
                </div>
                <div style={{ height: 6, background: 'var(--surface-sunken)', borderRadius: 3, overflow: 'hidden' }}>
                  <div style={{
                    height: '100%',
                    width: `${uploadProgress}%`,
                    background: 'var(--accent)',
                    transition: 'width 0.2s ease',
                    borderRadius: 3,
                  }} />
                </div>
              </div>
            )}

            {/* Upload error */}
            {uploadStatus === 'failed' && uploadError && (
              <div style={{
                padding: 'var(--space-3) var(--space-4)',
                background: 'var(--danger-light)',
                borderRadius: 'var(--r-md)',
                borderLeft: '3px solid var(--danger)',
                marginBottom: 'var(--space-4)',
                fontSize: '0.85rem',
                color: 'var(--ink-soft)',
              }}>
                <strong style={{ color: 'var(--danger)' }}>Upload failed.</strong> {uploadError}
              </div>
            )}

            <div style={{ display: 'flex', gap: 'var(--space-3)' }}>
              <button
                className="btn btn-ghost"
                disabled={uploadStatus === 'uploading'}
                onClick={handleRetry}
              >
                ↩ Re-record
              </button>
              <button
                className="btn btn-success btn-lg"
                style={{ flex: 1 }}
                disabled={uploadStatus === 'uploading' || uploadStatus === 'success'}
                onClick={handleSubmit}
              >
                {uploadStatus === 'uploading' ? 'Uploading…' : '✓ Submit recording'}
              </button>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.3; }
        }
      `}</style>
    </div>
  )
}