import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import CfsLtbWorkflow from './CfsLtbWorkflow.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <CfsLtbWorkflow />
  </StrictMode>,
)
