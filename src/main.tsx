import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { AsteroidsGame } from './components/AsteroidsGame'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <AsteroidsGame />
  </StrictMode>
)
