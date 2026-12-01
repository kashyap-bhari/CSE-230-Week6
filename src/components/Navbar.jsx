import { NavLink } from 'react-router-dom'

function Navbar({ unit, theme, onToggleUnit, onToggleTheme }) {
  const unitLabel = unit === 'celsius' ? '°C' : '°F'

  return (
    <header className="site-header">
      <div className="header-inner">
        <NavLink className="brand" to="/" aria-label="Weatherly home">
          <span className="brand-mark" aria-hidden="true">
            ☼
          </span>
          <span>weatherly</span>
        </NavLink>

        <nav className="main-nav" aria-label="Main navigation">
          <NavLink
            end
            to="/"
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
          >
            Home
          </NavLink>
          <NavLink
            to="/about"
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
          >
            About
          </NavLink>
          <NavLink
            to="/contact"
            className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}
          >
            Contact
          </NavLink>
        </nav>

        <div className="header-controls">
          <button
            className="unit-toggle"
            type="button"
            onClick={onToggleUnit}
            aria-label={`Switch to ${unit === 'celsius' ? 'Fahrenheit' : 'Celsius'}`}
            title="Change temperature unit"
          >
            <span aria-hidden="true">°</span>
            <span>{unitLabel.slice(1)}</span>
            <span className="toggle-chevron" aria-hidden="true">
              ↕
            </span>
          </button>
          <button
            className="theme-toggle"
            type="button"
            onClick={onToggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
          >
            <span aria-hidden="true">{theme === 'light' ? '☾' : '☀'}</span>
            <span>{theme === 'light' ? 'Dark' : 'Light'}</span>
          </button>
        </div>
      </div>
    </header>
  )
}

export default Navbar
