import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './style.css'
import Navegation from './pages/Routes'


createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Navegation/>
  </StrictMode>
)
