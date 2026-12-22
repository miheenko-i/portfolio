import React from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import App from './App'
import { caseFromHash } from './cases'

// Preserve bookmarks from the previous, hash-based portfolio.
function oldAddress() {
  const item = caseFromHash(location.hash)
  return item && import.meta.env.BASE_URL + 'work/' + item.id + '/'
}
const address = oldAddress()
if (address) history.replaceState(null, '', address)
window.addEventListener('hashchange', () => {
  const url = oldAddress()
  if (url) location.replace(url)
})

// The first paint must include the project for cross-document transitions.
const root = createRoot(document.getElementById('root'))
flushSync(() => root.render(<React.StrictMode><App /></React.StrictMode>))
