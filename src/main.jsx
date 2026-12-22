import React from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import App from './App'

// The first paint must include the project for cross-document transitions.
const root = createRoot(document.getElementById('root'))
flushSync(() => root.render(<React.StrictMode><App /></React.StrictMode>))
