import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App.tsx'

// The one-page site scrolls to the section in the URL itself, so the browser must not restore
// an old scroll position over it on a refresh or Back.
history.scrollRestoration = 'manual'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)
