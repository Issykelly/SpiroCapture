// src/firebase.js

import { initializeApp } from 'firebase/app'
import { getFirestore, collection, addDoc, serverTimestamp } from 'firebase/firestore'
import {
  getStorage,
  ref,
  uploadBytesResumable,
  getDownloadURL,
} from 'firebase/storage'

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}
export const isDemoMode = !firebaseConfig.apiKey || firebaseConfig.apiKey === 'your_api_key_here'

let app, db, storage

if (!isDemoMode) {
  app = initializeApp(firebaseConfig)
  db = getFirestore(app)
  storage = getStorage(app)
}

/**
 *
 * @param {Blob} videoBlob
 * @param {string} recordingId  — unique ID used as the filename
 * @param {Function} onProgress — called with 0–100 progress value
 * @returns {Promise<string>}   — download URL
 */
export function uploadVideo(videoBlob, recordingId, onProgress) {
  if (isDemoMode) {
    return new Promise((resolve) => {
      let progress = 0
      const interval = setInterval(() => {
        progress += 10
        onProgress(progress)
        if (progress >= 100) {
          clearInterval(interval)
          resolve(`https://demo-storage.example.com/recordings/${recordingId}.webm`)
        }
      }, 200)
    })
  }

  return new Promise((resolve, reject) => {
    const storageRef = ref(storage, `recordings/${recordingId}.webm`)
    const uploadTask = uploadBytesResumable(storageRef, videoBlob, {
      contentType: 'video/webm',
    })

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const pct = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100)
        onProgress(pct)
      },
      (error) => reject(error),
      async () => {
        const url = await getDownloadURL(uploadTask.snapshot.ref)
        resolve(url)
      },
    )
  })
}

/**
 * Save recording metadata to Firestore.
 * In demo mode, logs to console and resolves with a fake document ID.
 *
 * Metadata schema:
 *   recordingId        — client-generated UUID
 *   patientId          — entered by user (mock only)
 *   clinicId           — entered by user (mock only)
 *   capturedAt         — server timestamp
 *   videoStoragePath   — Firebase Storage path (or demo URL)
 *   videoDownloadUrl   — public download URL
 *   durationSeconds    — recording duration
 *   mimeType           — video MIME type reported by MediaRecorder
 *   userAgent          — browser user agent (useful for debugging codec issues)
 *   uploadStatus       — 'success' | 'failed'
 *   appVersion         — semver string for future traceability
 */
export async function saveMetadata(metadata) {
  if (isDemoMode) {
    console.info('[Demo mode] Metadata that would be saved to Firestore:', metadata)
    return 'demo-doc-id-' + metadata.recordingId.slice(0, 8)
  }

  const docRef = await addDoc(collection(db, 'recordings'), {
    ...metadata,
    capturedAt: serverTimestamp(),
  })
  return docRef.id
}
