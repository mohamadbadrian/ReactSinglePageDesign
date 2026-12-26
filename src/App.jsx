import { Routes, Route } from 'react-router-dom'
import Menu from './Menu.jsx'
import PageShell from './PageShell.jsx'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Menu />} />
      <Route path="/p/:slug" element={<PageShell />} />
      <Route path="*" element={<Menu />} />
    </Routes>
  )
}
