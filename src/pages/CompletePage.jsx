// src/pages/CompletePage.jsx
import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getRecordingResult, clearSession } from '../utils/session'
import { isDemoMode } from '../firebase'

export default function CompletePage() {
  const navigate = useNavigate()
  const result = getRecordingResult()

  useEffect(() => {
    if (!result) navigate('/', { replace: true })
  }, [result, navigate])

  if (!result) return null

  const failed = result.uploadStatus === 'failed'

  function handleNewSession() {
    clearSession()
    navigate('/')
  }

  function handleRetry() {
    // Go back to record page without clearing session so patient/clinic IDs are preserved
    navigate('/record')
  }

  const ts = result.capturedAt
    ? new Date(result.capturedAt).toLocaleString()
    : '—'

  // ── FAILED STATE ─────────────────────────────────────────────────────────
  if (failed) {
    return (
      <div className="page" style={{ justifyContent: 'center', minHeight: '100vh' }}>
        {/* Error radial glow */}
        <div style={{
          position: 'fixed',
          top: '30%',
          left: '50%',
          transform: 'translateX(-50%)',
          width: '500px',
          height: '500px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(200,30,30,0.06) 0%, transparent 65%)',
          pointerEvents: 'none',
        }} />

        <div className="card fade-up" style={{ textAlign: 'center', maxWidth: '520px' }}>
          {/* Error icon */}
          <div className="fade-up fade-up-1" style={{
            width: 72,
            height: 72,
            borderRadius: '50%',
            background: 'var(--danger-light)',
            border: '2px solid var(--danger)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '2rem',
            margin: '0 auto var(--space-5)',
          }}>
            ✕
          </div>

          <div className="fade-up fade-up-2">
            <span className="label">Upload failed</span>
            <h2 className="heading" style={{ marginTop: 'var(--space-2)', marginBottom: 'var(--space-3)' }}>
              Something went wrong
            </h2>
            <p style={{ color: 'var(--ink-soft)', fontSize: '0.9rem', maxWidth: '380px', margin: '0 auto' }}>
              Your recording was captured successfully but could not be uploaded. This is usually a connection issue — your recording has not been lost.
            </p>
          </div>

          {/* Error detail */}
          {result.errorMessage && (
            <div className="fade-up fade-up-3" style={{
              marginTop: 'var(--space-4)',
              padding: 'var(--space-3) var(--space-4)',
              background: 'var(--danger-light)',
              borderRadius: 'var(--r-md)',
              borderLeft: '3px solid var(--danger)',
              textAlign: 'left',
              fontSize: '0.8rem',
              color: 'var(--ink-soft)',
              fontFamily: 'var(--font-mono)',
            }}>
              {result.errorMessage}
            </div>
          )}

          <div className="divider fade-up fade-up-3" />

          {/* What to do */}
          <div className="fade-up fade-up-3" style={{
            background: 'var(--surface)',
            borderRadius: 'var(--r-md)',
            padding: 'var(--space-4)',
            border: '1px solid var(--border)',
            textAlign: 'left',
            fontSize: '0.85rem',
            color: 'var(--ink-soft)',
            lineHeight: 1.8,
          }}>
            <p style={{ fontWeight: 600, color: 'var(--ink)', marginBottom: 'var(--space-2)', fontSize: '0.88rem' }}>
              What you can do
            </p>
            <p>
              Check your internet connection, then tap <strong>Try again</strong> to return to the recording screen and re-record. Your patient and clinic details are still saved.
            </p>
            <p style={{ marginTop: 'var(--space-2)' }}>
              If the problem persists, note your recording ID below and contact the study team so they can assist.
            </p>
          </div>

          {/* Metadata for reference */}
          <div className="fade-up fade-up-4" style={{
            marginTop: 'var(--space-4)',
            background: 'var(--surface)',
            borderRadius: 'var(--r-md)',
            padding: 'var(--space-4)',
            border: '1px solid var(--border)',
            textAlign: 'left',
            fontFamily: 'var(--font-mono)',
            fontSize: '0.78rem',
            lineHeight: 2,
            color: 'var(--ink-soft)',
          }}>
            <Row label="Patient ID" value={result.patientId} />
            <Row label="Clinic ID" value={result.clinicId} />
            <Row label="Recording ID" value={result.recordingId?.slice(0, 13) + '…'} />
            <Row label="Attempted at" value={ts} />
            <Row label="Status" value={
              <span style={{ color: 'var(--danger)', fontWeight: 600 }}>✕ Upload failed</span>
            } />
          </div>

          <div className="fade-up fade-up-5" style={{ marginTop: 'var(--space-5)', display: 'flex', flexDirection: 'column', gap: 'var(--space-3)' }}>
            <button className="btn btn-primary btn-lg btn-full" onClick={handleRetry}>
              Try again
            </button>
            <button className="btn btn-ghost btn-full" onClick={handleNewSession}>
              ← Start a new session
            </button>
          </div>
        </div>
      </div>
    )
  }

  // ── SUCCESS STATE ─────────────────────────────────────────────────────────
  return (
    <div className="page" style={{ justifyContent: 'center', minHeight: '100vh' }}>
      {/* Success radial glow */}
      <div style={{
        position: 'fixed',
        top: '30%',
        left: '50%',
        transform: 'translateX(-50%)',
        width: '500px',
        height: '500px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(0,135,90,0.07) 0%, transparent 65%)',
        pointerEvents: 'none',
      }} />

      <div className="card fade-up" style={{ textAlign: 'center', maxWidth: '520px' }}>
        {/* Big tick */}
        <div className="fade-up fade-up-1" style={{
          width: 72,
          height: 72,
          borderRadius: '50%',
          background: 'var(--success-light)',
          border: '2px solid var(--success)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '2rem',
          margin: '0 auto var(--space-5)',
        }}>
          ✓
        </div>

        <div className="fade-up fade-up-2">
          <span className="label">Recording submitted</span>
          <h2 className="heading" style={{ marginTop: 'var(--space-2)', marginBottom: 'var(--space-3)' }}>
            Thank you — all done!
          </h2>
          <p style={{ color: 'var(--ink-soft)', fontSize: '0.9rem', maxWidth: '380px', margin: '0 auto' }}>
            Your spirometry recording has been securely uploaded and stored. A clinician or researcher can now review it.
          </p>
        </div>

        <div className="divider fade-up fade-up-3" />

        {/* Summary metadata */}
        <div className="fade-up fade-up-3" style={{
          background: 'var(--surface)',
          borderRadius: 'var(--r-md)',
          padding: 'var(--space-4)',
          border: '1px solid var(--border)',
          textAlign: 'left',
          fontFamily: 'var(--font-mono)',
          fontSize: '0.78rem',
          lineHeight: 2,
          color: 'var(--ink-soft)',
        }}>
          <Row label="Patient ID" value={result.patientId} />
          <Row label="Clinic ID" value={result.clinicId} />
          <Row label="Recording ID" value={result.recordingId?.slice(0, 13) + '…'} />
          <Row label="Duration" value={`${result.durationSeconds}s`} />
          <Row label="Captured at" value={ts} />
          <Row label="Status" value={
            <span style={{ color: 'var(--success)', fontWeight: 600 }}>✓ Uploaded successfully</span>
          } />
          {isDemoMode && (
            <Row label="Mode" value={<span style={{ color: 'var(--warning)' }}>Demo (simulated)</span>} />
          )}
        </div>

        {isDemoMode && (
          <div className="demo-banner fade-up fade-up-4" style={{ marginTop: 'var(--space-4)', marginBottom: 0 }}>
            Demo mode: no real data was uploaded. Configure Firebase to persist recordings.
          </div>
        )}

        <div className="fade-up fade-up-5" style={{ marginTop: 'var(--space-5)' }}>
          <p style={{ fontSize: '0.85rem', color: 'var(--ink-soft)', marginBottom: 'var(--space-4)' }}>
            You can safely close this window, or start a new session below.
          </p>
          <button className="btn btn-ghost btn-full" onClick={handleNewSession}>
            ← Start a new session
          </button>
        </div>
      </div>
    </div>
  )
}

function Row({ label, value }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: 'var(--space-4)' }}>
      <span style={{ color: 'var(--ink-muted)' }}>{label}</span>
      <span style={{ color: 'var(--ink)', textAlign: 'right' }}>{value}</span>
    </div>
  )
}