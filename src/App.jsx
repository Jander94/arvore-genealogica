import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/layout/Layout'
import RequerLogin from './components/RequerLogin'
import SessaoProvider from './components/SessaoProvider'
import Arvore from './pages/Arvore'
import Dashboard from './pages/Dashboard'
import Entrar from './pages/Entrar'
import Pessoas from './pages/Pessoas'
import './App.css'

export default function App() {
  return (
    <SessaoProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Dashboard />} />
            <Route path="/arvore" element={<Arvore />} />
            <Route path="/pessoas" element={<RequerLogin><Pessoas /></RequerLogin>} />
            <Route path="/entrar" element={<Entrar />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </SessaoProvider>
  )
}
