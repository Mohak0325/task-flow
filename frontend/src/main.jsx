import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import App from './App.jsx'
import './index.css'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <AuthProvider>
        <App />
        <Toaster
          position="top-right"
          toastOptions={{
            style: {
              background: '#1e1e2e',
              color: '#e8e8f0',
              border: '1px solid #2a2a3e',
              borderRadius: '10px',
              fontSize: '0.875rem',
              fontFamily: 'DM Sans, sans-serif',
            },
            success: { iconTheme: { primary: '#4ade80', secondary: '#1e1e2e' } },
            error: { iconTheme: { primary: '#f87171', secondary: '#1e1e2e' } },
          }}
        />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>,
)
