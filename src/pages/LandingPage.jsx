// src/pages/LandingPage.jsx
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { setSession } from '../utils/session'
import { isDemoMode } from '../firebase'
import StepBar from '../components/StepBar'

// Validation: IDs should be 4-16 alphanumeric characters (prototype rules)
const ID_PATTERN = /^[A-Za-z0-9]{4,16}$/

export default function LandingPage() {
  const navigate = useNavigate()
  const [patientId, setPatientId] = useState('')
  const [clinicId, setClinicId] = useState('')
  const [touched, setTouched] = useState({ patientId: false, clinicId: false })

  const patientError =
    touched.patientId && !ID_PATTERN.test(patientId)
      ? '4–16 alphanumeric characters required'
      : null

  const clinicError =
    touched.clinicId && !ID_PATTERN.test(clinicId)
      ? '4–16 alphanumeric characters required'
      : null

  const canContinue =
    ID_PATTERN.test(patientId) && ID_PATTERN.test(clinicId)

  function handleContinue() {
    setTouched({ patientId: true, clinicId: true })
    if (!canContinue) return
    setSession({ patientId, clinicId, startedAt: new Date().toISOString() })
    navigate('/guide')
  }

  return (
    <div className="page" style={{ justifyContent: 'center', minHeight: '100vh' }}>
      {/* Background accent */}
      <div style={{
        position: 'fixed',
        top: '-120px',
        right: '-80px',
        width: '420px',
        height: '420px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(0,87,255,0.06) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <div className="card fade-up" style={{ position: 'relative' }}>
        {/* Wordmark */}
        <div className="fade-up fade-up-1" style={{ marginBottom: 'var(--space-6)' }}>
          <span className="label">electronRx</span>
          <h1 className="display" style={{ marginTop: 'var(--space-2)' }}>
            Spiro<em>Capture</em>
          </h1>
          <p style={{ marginTop: 'var(--space-3)', color: 'var(--ink-soft)', fontSize: '0.92rem', maxWidth: '380px' }}>
            A guided, contactless spirometry recording tool using your device camera.
          </p>
        </div>

        <StepBar current={0} />

        {isDemoMode && (
          <div className="demo-banner fade-up fade-up-2">
            ⚡ Demo mode — no Firebase configured. Uploads will be simulated.
          </div>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-4)' }}>
          {/* Patient ID */}
          <div className="field fade-up fade-up-2">
            <label className="field-label" htmlFor="patientId">Patient ID</label>
            <input
              id="patientId"
              className={`input ${patientError ? 'error' : ''}`}
              type="text"
              placeholder="e.g. PT001234"
              value={patientId}
              maxLength={16}
              autoComplete="off"
              autoCapitalize="characters"
              onChange={(e) => setPatientId(e.target.value.trim())}
              onBlur={() => setTouched((t) => ({ ...t, patientId: true }))}
            />
            {patientError && <span className="error-msg">{patientError}</span>}
          </div>
          {/* Clinic ID */}
          <div className="field fade-up fade-up-3">
            <label className="field-label" htmlFor="clinicId">Clinic ID</label>
            <input
              id="clinicId"
              className={`input ${clinicError ? 'error' : ''}`}
              type="text"
              placeholder="e.g. CLINIC01"
              value={clinicId}
              maxLength={16}
              autoComplete="off"
              autoCapitalize="characters"
              onChange={(e) => setClinicId(e.target.value.trim())}
              onBlur={() => setTouched((t) => ({ ...t, clinicId: true }))}
            />
            {clinicError && <span className="error-msg">{clinicError}</span>}
          </div>

          <button
          className="btn btn-primary btn-lg btn-full fade-up fade-up-4"
          style={{ marginTop: 'var(--space-3)', opacity: canContinue ? 1 : 0.42 }}
          onClick={handleContinue}
        >
          Begin →
        </button>
        </div>

        <div className="divider fade-up fade-up-5" />
        <p className="fade-up fade-up-5" style={{ fontSize: '0.75rem', color: 'var(--ink-muted)', textAlign: 'center' }}>
          This is a prototype only, and should not have any real pateint infomation inputted.
        </p>
      </div>
    </div>
  )
}
