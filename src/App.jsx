import { useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import Navbar from './components/Navbar'
import About from './pages/About'
import Contact from './pages/Contact'
import Home from './pages/Home'
import './App.css'

function getSavedUnit() {
  const savedUnit = window.localStorage.getItem('weatherly-unit')
  return savedUnit === 'fahrenheit' ? 'fahrenheit' : 'celsius'
}

function getSavedTheme() {
  return window.localStorage.getItem('weatherly-theme') === 'dark' ? 'dark' : 'light'
}

function App() {
  const [unit, setUnit] = useState(getSavedUnit)
  const [theme, setTheme] = useState(getSavedTheme)

  useEffect(() => {
    window.localStorage.setItem('weatherly-unit', unit)
  }, [unit])

  useEffect(() => {
    window.localStorage.setItem('weatherly-theme', theme)
  }, [theme])

  function toggleUnit() {
    setUnit((currentUnit) => (currentUnit === 'celsius' ? 'fahrenheit' : 'celsius'))
  }

  function toggleTheme() {
    setTheme((currentTheme) => (currentTheme === 'light' ? 'dark' : 'light'))
  }

  return (
    <div className="app" data-theme={theme}>
      <Navbar
        unit={unit}
        theme={theme}
        onToggleUnit={toggleUnit}
        onToggleTheme={toggleTheme}
      />
      <Routes>
        <Route path="/" element={<Home unit={unit} />} />
        <Route path="/about" element={<About />} />
        <Route path="/contact" element={<Contact />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <footer className="site-footer">
        <span>Weatherly</span>
        <span>Made for clearer days.</span>
      </footer>
    </div>
  )
}

export default App
