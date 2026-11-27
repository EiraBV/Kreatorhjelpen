import { Navigate, Route, Routes } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import Oversikt from './pages/Oversikt.jsx'
import Skapere from './pages/Skapere.jsx'
import SkaperProfil from './pages/SkaperProfil.jsx'
import Idebank from './pages/Idebank.jsx'
import Rapport from './pages/Rapport.jsx'
import Utsendelser from './pages/Utsendelser.jsx'
import Innstillinger from './pages/Innstillinger.jsx'

function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Oversikt />} />
        <Route path="skapere" element={<Skapere />} />
        <Route path="skapere/:id" element={<SkaperProfil />} />
        <Route path="idebank" element={<Idebank />} />
        <Route path="rapport" element={<Rapport />} />
        {/* Gamle lenker og bokmerker til Ukesrapport */}
        <Route path="ukesrapport" element={<Navigate to="/rapport" replace />} />
        <Route path="utsendelser" element={<Utsendelser />} />
        <Route path="innstillinger" element={<Innstillinger />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

export default App
