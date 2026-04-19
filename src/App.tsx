import { useState, useEffect } from 'react'
import { Toaster } from 'react-hot-toast'
import { isAuthenticated } from './lib/auth'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'

function App() {
  const [loggedIn, setLoggedIn] = useState(isAuthenticated())

  useEffect(() => {
    const handleStorage = () => setLoggedIn(isAuthenticated())
    window.addEventListener('storage', handleStorage)
    return () => window.removeEventListener('storage', handleStorage)
  }, [])

  return (
    <>
      {/* Animated background orbs */}
      <div className="bg-orb bg-orb-1" />
      <div className="bg-orb bg-orb-2" />
      <div className="bg-orb bg-orb-3" />

      <div className="relative z-10 min-h-screen">
        {loggedIn ? (
          <Dashboard onLogout={() => setLoggedIn(false)} />
        ) : (
          <Login onLogin={() => setLoggedIn(true)} />
        )}
      </div>

      <Toaster
        position="bottom-center"
        toastOptions={{
          style: {
            background: 'rgba(30, 30, 40, 0.95)',
            color: '#e2e8f0',
            border: '1px solid rgba(139, 92, 246, 0.2)',
            borderRadius: '12px',
            backdropFilter: 'blur(10px)',
            fontSize: '14px',
          },
          success: {
            iconTheme: {
              primary: '#34d399',
              secondary: '#0a0a0f',
            },
          },
          error: {
            iconTheme: {
              primary: '#f87171',
              secondary: '#0a0a0f',
            },
          },
        }}
      />
    </>
  )
}

export default App
