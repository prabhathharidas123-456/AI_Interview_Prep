// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBJWbabLhAvtVZgRm4EGHUNZiV6K2HOAWc",
  authDomain: "codeprep-ai-e3378.firebaseapp.com",
  projectId: "codeprep-ai-e3378",
  storageBucket: "codeprep-ai-e3378.firebasestorage.app",
  messagingSenderId: "469013572294",
  appId: "1:469013572294:web:192499cb28f679942805c7",
  measurementId: "G-F3E4XWSNHQ"
}

// Simple initialization that works reliably
export const initializeFirebaseServices = async () => {
  if (typeof window === 'undefined') {
    return { success: false, error: 'Server-side execution not supported' }
  }

  try {
    // Import all Firebase modules at once
    const [
      { initializeApp, getApps },
      { getAuth },
      { getFirestore }
    ] = await Promise.all([
      import('firebase/app'),
      import('firebase/auth'),
      import('firebase/firestore')
    ])

    // Initialize app
    let app
    if (getApps().length === 0) {
      app = initializeApp(firebaseConfig)
    } else {
      app = getApps()[0]
    }

    // Initialize services directly - no separate calls
    const auth = getAuth(app)
    const db = getFirestore(app)

    return { 
      success: true, 
      app, 
      auth, 
      db,
      error: null 
    }

  } catch (error: any) {
    console.error('Firebase initialization error:', error)
    return { 
      success: false, 
      app: null, 
      auth: null, 
      db: null,
      error: error.message 
    }
  }
}

export { firebaseConfig }
