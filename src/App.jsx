import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/layout/Layout'
import Arvore from './pages/Arvore'
import Dashboard from './pages/Dashboard'
import Pessoas from './pages/Pessoas'
import './App.css'

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/arvore" element={<Arvore />} />
          <Route path="/pessoas" element={<Pessoas />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
