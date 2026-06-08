// src/App.jsx
import { Routes, Route, Navigate } from 'react-router-dom'
import LandingPage from './pages/LandingPage'
import GuidePage from './pages/GuidePage'
import RecordPage from './pages/RecordPage'
import CompletePage from './pages/CompletePage'
import OfflineBanner from './components/OfflineBanner'

export default function App() {
  return (
    <>
      <OfflineBanner />
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/guide" element={<GuidePage />} />
        <Route path="/record" element={<RecordPage />} />
        <Route path="/complete" element={<CompletePage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}