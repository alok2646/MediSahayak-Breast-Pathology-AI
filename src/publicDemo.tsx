import {createRoot} from 'react-dom/client'
import Evidence from './pages/Evidence'
import './index.css'
createRoot(document.getElementById('root')!).render(<Evidence presenting={location.protocol==='file:'}/>)
