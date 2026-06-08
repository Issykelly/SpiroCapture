// src/pages/GuidePage.jsx
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { getSession } from '../utils/session'
import StepBar from '../components/StepBar'

const steps = [
  {
    icon: '📍',
    title: 'Position yourself',
    body: 'Sit upright in a chair with your back straight and feet flat on the floor. Position your face approximately 30–50 cm from the camera — about one arm\'s length away. Make sure your face and upper body are clearly visible on screen.',
  },
  {
    icon: '💡',
    title: 'Check your lighting',
    body: 'Face a light source — a window or lamp in front of you works best. Avoid strong backlighting (e.g. a window directly behind you). Good lighting helps the camera detect subtle chest movement.',
  },
  {
    icon: '🫁',
    title: 'The manoeuvre',
    body: 'When prompted, breathe in as fully and deeply as you can, then blast the air out as hard and as fast as possible until your lungs feel completely empty. This is called a forced expiratory manoeuvre — the same one used in clinical spirometry.',
  },
  {
    icon: '⏱️',
    title: 'Duration',
    body: 'The recording will last up to 15 seconds. You should aim to exhale for at least 6 seconds. Do not stop early — continue trying to push air out even if it feels like there is none left.',
  },
  {
    icon: '⚠️',
    title: 'What makes a recording unusable',
    body: 'Coughing before or during the forced breath, not inhaling fully beforehand, stopping the exhalation too early, or moving the camera mid-recording can all reduce recording quality. You will be able to review your recording before submitting.',
  },
]

// Replace these imports with your 8 photo files, in order
import frame1 from '../assets/example/frame1.jpg'
import frame2 from '../assets/example/frame2.jpg'
import frame3 from '../assets/example/frame3.jpg'
import frame4 from '../assets/example/frame4.jpg'
import frame5 from '../assets/example/frame5.jpg'
import frame6 from '../assets/example/frame6.jpg'
import frame7 from '../assets/example/frame7.jpg'
import frame8 from '../assets/example/frame8.jpg'

const EXAMPLE_FRAMES = [frame1, frame2, frame3, frame4, frame5, frame6, frame7, frame8]
const FPS = 2 // frames per second for frames 2–8
// Frame durations in ms — frame 0 is double length, rest are standard
const FRAME_DURATIONS = EXAMPLE_FRAMES.map((_, i) => (i === 0 ? 2000 / FPS : 1000 / FPS))

function ExampleAnimation() {
  const [frame, setFrame] = useState(0)

  useEffect(() => {
    const timer = setTimeout(
      () => setFrame(f => (f + 1) % EXAMPLE_FRAMES.length),
      FRAME_DURATIONS[frame]
    )
    return () => clearTimeout(timer)
  }, [frame])

  return (
    <img
      src={EXAMPLE_FRAMES[frame]}
      alt={`Example frame ${frame + 1} of ${EXAMPLE_FRAMES.length}`}
      style={{ width: '100%', borderRadius: 'var(--r-md)', display: 'block' }}
      class="demoVideo"
    />
  )
}

export default function GuidePage() {
  const navigate = useNavigate()
  const session = getSession()
  const [current, setCurrent] = useState(0)
  const [showExample, setShowExample] = useState(false)

  useEffect(() => {
    if (!session) navigate('/', { replace: true })
  }, [session, navigate])

  if (!session) return null

  const step = steps[current]
  const isFirst = current === 0
  const isLast = current === steps.length - 1

  const goNext = () => {
    if (isLast) navigate('/record')
    else setCurrent(c => c + 1)
  }

  const goBack = () => {
    if (isFirst) navigate('/')
    else setCurrent(c => c - 1)
  }

  return (
    <div className="page" style={{ paddingTop: 'var(--space-8)', paddingBottom: 'var(--space-8)' }}>
      {/* Background accent */}
      <div style={{
        position: 'fixed', bottom: '-100px', left: '-60px',
        width: '360px', height: '360px', borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(0,87,255,0.05) 0%, transparent 70%)',
        pointerEvents: 'none',
      }} />

      <div className="card fade-up" style={{ maxWidth: '560px' }}>
        <StepBar current={1} />

        <div style={{ marginBottom: 'var(--space-5)' }}>
          <span className="label">Before you record</span>
          <p style={{ marginTop: 'var(--space-2)', color: 'var(--ink-soft)', fontSize: '0.85rem' }}>
            Session: <span style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8rem' }}>
              {session.patientId} · {session.clinicId}
            </span>
          </p>
        </div>

        {/* Dot progress */}
        <div style={{ display: 'flex', gap: '6px', justifyContent: 'center', marginBottom: 'var(--space-6)' }}>
          {steps.map((_, i) => (
            <div key={i} style={{
              height: '8px',
              width: i === current ? '20px' : '8px',
              borderRadius: '4px',
              background: i === current ? 'var(--accent)' : i < current ? 'var(--accent-light)' : 'var(--border)',
              transition: 'all 0.25s ease',
            }} />
          ))}
        </div>

        {/* Step card */}
        <div key={current} className="fade-up fade-up-1" style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center',
          padding: 'var(--space-6) var(--space-4)',
          background: 'var(--surface)', borderRadius: 'var(--r-md)', border: '1px solid var(--border)',
          minHeight: '220px',
        }}>
          <span style={{ fontSize: '2.5rem', lineHeight: 1, marginBottom: 'var(--space-4)' }}>{step.icon}</span>
          <p style={{ fontWeight: 700, fontSize: '1rem', marginBottom: 'var(--space-3)', color: 'var(--ink)' }}>{step.title}</p>
          <p style={{ fontSize: '0.9rem', color: 'var(--ink-soft)', lineHeight: 1.7, maxWidth: '440px' }}>{step.body}</p>
        </div>

        {/* Step counter */}
        <p style={{ textAlign: 'center', fontSize: '0.8rem', color: 'var(--ink-soft)', marginTop: 'var(--space-3)' }}>
          {current + 1} of {steps.length}
        </p>

        {/* Clinical note — last step only */}
        {isLast && (
          <div style={{
            marginTop: 'var(--space-4)', padding: 'var(--space-3) var(--space-4)',
            background: 'var(--accent-light)', borderRadius: 'var(--r-md)',
            borderLeft: '3px solid var(--accent)', fontSize: '0.8rem', color: 'var(--ink-soft)',
          }}>
            <strong>FYI</strong> This is a demo, and no clinical analysis will take place. Potential clinical
            analysis may not be as valid as a spirometry test completed within a clinical environment.
          </div>
        )}

        {/* Navigation */}
        <div style={{ display: 'flex', gap: 'var(--space-3)', marginTop: 'var(--space-5)' }}>
          <button className="btn btn-ghost" onClick={goBack}>← Back</button>
          <button className="btn btn-primary btn-lg" style={{ flex: 1 }} onClick={goNext}>
            {isLast ? 'Start →' : 'Next →'}
          </button>
        </div>

        {/* Example button — last step only */}
        {isLast && (
          <button
            className="btn btn-ghost"
            style={{ width: '100%', marginTop: 'var(--space-2)', fontSize: '0.85rem' }}
            onClick={() => setShowExample(true)}
          >
            Show me an example please
          </button>
        )}
      </div>

      {/* Example overlay */}
      {showExample && (
        <div
          onClick={() => setShowExample(false)}
          style={{
            position: 'fixed', inset: 0, zIndex: 100,
            background: 'rgba(0,0,0,0.55)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: 'var(--space-5)',
          }}
        >
          <div
            onClick={e => e.stopPropagation()}
            id="popup"
            className="card fade-up"
            style={{ maxWidth: '560px', width: '50%', padding: 'var(--space-5)', margin: 'auto' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-3)' }}>
              <p style={{ fontWeight: 700, fontSize: '0.95rem', color: 'var(--ink)' }}>Example position &amp; manoeuvre</p>
              <button className="btn btn-ghost" style={{ padding: '4px 10px', fontSize: '1rem' }} onClick={() => setShowExample(false)}>✕</button>
            </div>
            <ExampleAnimation />
            <p style={{ fontSize: '0.8rem', color: 'var(--ink-soft)', marginTop: 'var(--space-3)', textAlign: 'center' }}>
              A full breath in, then a forced exhale.
            </p>
            <button
              className="btn btn-primary"
              style={{ width: '100%', marginTop: 'var(--space-4)' }}
              onClick={() => setShowExample(false)}
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </div>
  )
}