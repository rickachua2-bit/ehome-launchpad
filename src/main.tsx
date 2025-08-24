import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { CustomAuthProvider } from './hooks/useCustomAuth'
import App from './App.tsx'
import './index.css'

createRoot(document.getElementById("root")!).render(
  <BrowserRouter>
    <CustomAuthProvider>
      <App />
    </CustomAuthProvider>
  </BrowserRouter>
);
