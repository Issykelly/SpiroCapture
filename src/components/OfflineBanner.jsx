// src/components/OfflineBanner.jsx
import { useState, useEffect } from 'react'
import { useOnlineStatus } from '../hooks/useOnlineStatus'

export default function OfflineBanner() {
  const { isOnline, wasOffline } = useOnlineStatus()
  const [showRestored, setShowRestored] = useState(false)
  const [dismissed, setDismissed] = useState(false)

  // When connection comes back after being lost, briefly show a "restored" message
  useEffect(() => {
    if (isOnline && wasOffline) {
      setDismissed(false)
      setShowRestored(true)
      const t = setTimeout(() => setShowRestored(false), 4000)
      return () => clearTimeout(t)
    }
  }, [isOnline, wasOffline])

  // Reset dismissed state if we go offline again
  useEffect(() => {
    if (!isOnline) setDismissed(false)
  }, [isOnline])

  if (dismissed) return null
  if (isOnline && !showRestored) return null

  const offline = !isOnline

  return (
    <div
      role="alert"
      aria-live="assertive"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 9999,
        background: offline ? 'var(--danger)' : 'var(--success)',
        color: '#fff',
        padding: '10px var(--space-5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 'var(--space-3)',
        fontSize: '0.875rem',
        fontWeight: 500,
        boxShadow: '0 2px 8px rgba(0,0,0,0.18)',
        animation: 'slideDown 0.25s ease',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)' }}>
        <span style={{ fontSize: '1rem' }}>{offline ? '⚠️' : '✓'}</span>
        <span>
          {offline
            ? 'No internet connection. Your recording will be saved, but you won\'t be able to upload until you\'re back online.'
            : 'Connection restored.'}
        </span>
      </div>
      <button
        aria-label="Dismiss"
        onClick={() => {
          setDismissed(true)
          setShowRestored(false)
        }}
        style={{
          background: 'rgba(255,255,255,0.2)',
          border: 'none',
          color: '#fff',
          borderRadius: '50%',
          width: 26,
          height: 26,
          cursor: 'pointer',
          fontSize: '0.9rem',
          lineHeight: 1,
          flexShrink: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        ✕
      </button>

      <style>{`
        @keyframes slideDown {
          from { transform: translateY(-100%); opacity: 0; }
          to   { transform: translateY(0);     opacity: 1; }
        }
      `}</style>
    </div>
  )
}