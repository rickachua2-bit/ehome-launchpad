import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { CustomAuthProvider } from './hooks/useCustomAuth'
import { AuthWithOTPProvider } from './hooks/useAuthWithOTP'
import { ErrorBoundary } from './components/ErrorBoundary'
import App from './App.tsx'
import './index.css'

createRoot(document.getElementById("root")!).render(
  <ErrorBoundary>
    <BrowserRouter>
      <AuthWithOTPProvider>
        <CustomAuthProvider>
          <App />
        </CustomAuthProvider>
      </AuthWithOTPProvider>
    </BrowserRouter>
  </ErrorBoundary>
);
