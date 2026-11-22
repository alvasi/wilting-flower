// Browser entry. index.html loads this file.
// createRoot attaches the React tree to <div id="root">.
// App.tsx decides which screen that tree shows.

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
