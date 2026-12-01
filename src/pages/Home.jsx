import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  fetchFeaturedCities,
  fetchWeather,
  getWeatherCondition,
} from '../API/weatherApi'

function formatTemperature(value, unit) {
  const temperature = unit === 'fahrenheit' ? (value * 9) / 5 + 32 : value
  return `${Math.round(temperature)}°`
}

function formatHumidity(value) {
  return `${value.toFixed(2).padStart(5, '0')}%`
}

function formatHour(date) {
  return date.toLocaleTimeString(undefined, { hour: 'numeric', timeZone: 'UTC' })
}

function Home({ unit }) {
  const [city, setCity] = useState(null)
  const [featuredCities, setFeaturedCities] = useState([])
  const [weather, setWeather] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [refreshKey, setRefreshKey] = useState(0)
  const [cityRetryKey, setCityRetryKey] = useState(0)
  const current = weather?.current
  const condition = current?.condition ?? getWeatherCondition(current?.weather_code)
  const unitName = unit === 'celsius' ? 'C' : 'F'
  const hourlyForecast =
    current && weather?.hourly?.time
      ? weather.hourly.time
          .map((time, index) => ({ time, index }))
          .filter(({ time }) => time >= current.time)
          .slice(0, 6)
      : []
  const status = error ? 'error' : loading ? 'loading' : 'success'

  useEffect(() => {
    const controller = new AbortController()

    async function loadDefaultCity() {
      try {
        const results = await fetchFeaturedCities(controller.signal)
        const defaultCity = results.find((result) => result.name === 'Kathmandu')
        if (!defaultCity) throw new Error('Could not find Kathmandu in city search.')
        setFeaturedCities(results)
        setCity(defaultCity)
      } catch (requestError) {
        if (requestError.name !== 'AbortError') {
          setError(requestError.message || 'Unable to find the default city.')
          setLoading(false)
        }
      }
    }

    loadDefaultCity()
    return () => controller.abort()
  }, [cityRetryKey])

  useEffect(() => {
    if (!city) return undefined

    const controller = new AbortController()

    async function loadWeather() {
      setLoading(true)
      setWeather(null)
      setError('')

      try {
        setWeather(await fetchWeather(city, controller.signal))
      } catch (requestError) {
        if (requestError.name !== 'AbortError') {
          setError(requestError.message || 'Unable to load weather. Please try again.')
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false)
      }
    }

    loadWeather()
    return () => controller.abort()
  }, [city, refreshKey])

  function retryWeather() {
    if (!city) {
      setCityRetryKey((key) => key + 1)
      return
    }
    setRefreshKey((key) => key + 1)
  }

  function chooseCity(event) {
    const selectedCity = featuredCities.find(
      (option) => option.id === event.target.value,
    )
    if (!selectedCity) return

    setCity(selectedCity)
  }

  return (
    <main className="page-shell">
      <section className="page-heading">
        <div>
          <p className="eyebrow">YOUR DAILY WEATHER</p>
          <h1>A little more in tune with the sky.</h1>
          <p className="page-subtitle">A clear view of what’s happening outside.</p>
        </div>
        <div className="city-picker">
          <label className="picker-label" htmlFor="city-select">
            Choose a city
          </label>
          {featuredCities.length > 0 && (
            <span className="select-wrap">
              <select
                id="city-select"
                value={
                  featuredCities.some((option) => option.id === city?.id) ? city.id : ''
                }
                onChange={chooseCity}
              >
                <option value="" disabled>
                  Choose a city
                </option>
                {featuredCities.map((option) => (
                  <option key={option.id} value={option.id}>
                    {[option.name, option.region, option.country].filter(Boolean).join(', ')}
                  </option>
                ))}
              </select>
              <span className="select-chevron" aria-hidden="true">
                ▾
              </span>
            </span>
          )}
          {city && (
            <p className="selected-city">
              Weather for {city.name}, {city.country}
            </p>
          )}
        </div>
      </section>

      <section
        className="current-weather-card"
        aria-label={`Current weather in ${city?.name ?? 'your selected city'}`}
      >
        <div className="weather-card-topline">
          <span className="live-indicator">
            <span aria-hidden="true" />
            LIVE CONDITIONS
          </span>
          <span className="city-country">{city?.country ?? 'Finding default city…'}</span>
        </div>

        {status === 'loading' && !weather ? (
          <div className="status-panel" role="status" aria-live="polite">
            <span className="spinner" aria-hidden="true" />
            <span>Finding the latest weather…</span>
          </div>
        ) : status === 'error' && !weather ? (
          <div className="status-panel error-panel" role="alert">
            <p>{error}</p>
            <button className="text-button" type="button" onClick={retryWeather}>
              Try again
            </button>
          </div>
        ) : current ? (
          <div className="current-main">
            <div className="current-copy">
              <h2>{city.name}</h2>
              <p className="condition-label">{condition.label}</p>
              <p className="feels-like">
                Feels like {formatTemperature(current.apparent_temperature, unit)}
              </p>
            </div>
            <div className="temperature-display">
              <span
                className="weather-icon weather-icon-large"
                role="img"
                aria-label={condition.label}
              >
                {condition.icon}
              </span>
              <span className="temperature-value">
                {formatTemperature(current.temperature_2m, unit)}
                <sup>{unitName}</sup>
              </span>
            </div>
          </div>
        ) : null}
      </section>

      {weather && current && (
        <section className="metrics-grid" aria-label="Weather details">
          <article className="metric-card">
            <span className="metric-icon humidity-icon" aria-hidden="true">
              ◉
            </span>
            <div>
              <p className="metric-label">Humidity</p>
              <p className="metric-value">{formatHumidity(current.relative_humidity_2m)}</p>
              <p className="metric-note">Relative humidity</p>
            </div>
          </article>
          <article className="metric-card">
            <span className="metric-icon wind-icon" aria-hidden="true">
              ≋
            </span>
            <div>
              <p className="metric-label">Wind</p>
              <p className="metric-value">{Math.round(current.wind_speed_10m)} km/h</p>
              <p className="metric-note">At ground level</p>
            </div>
          </article>
          <article className="metric-card">
            <span className="metric-icon rain-icon" aria-hidden="true">
              ◌
            </span>
            <div>
              <p className="metric-label">Precipitation</p>
              <p className="metric-value">{current.precipitation} mm</p>
              <p className="metric-note">Current amount</p>
            </div>
          </article>
        </section>
      )}

      {city && hourlyForecast.length > 0 && (
        <section className="hourly-section" aria-label={`Hourly forecast for ${city.name}`}>
          <div className="hourly-heading">
            <p className="eyebrow">COMING UP</p>
            <h2>Next few hours</h2>
          </div>
          <div className="hourly-grid">
            {hourlyForecast.map(({ time, index }) => (
              <article className="hourly-card" key={time.toISOString()}>
                <p className="hourly-time">{formatHour(time)}</p>
                <p className="hourly-temperature">
                  {formatTemperature(weather.hourly.temperature_2m[index], unit)}
                </p>
                <p className="hourly-detail">
                  {formatHumidity(weather.hourly.relative_humidity_2m[index])} humidity
                </p>
                <p className="hourly-detail">
                  {weather.hourly.precipitation_probability[index]}% rain
                </p>
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="forecast-teaser">
        <div>
          <p className="eyebrow">GET IN TOUCH</p>
          <h2>Questions or feedback?</h2>
          <p className="page-subtitle">We’d love to hear from you.</p>
        </div>
        <Link className="primary-link" to="/contact">
          Contact us <span aria-hidden="true">→</span>
        </Link>
      </section>
    </main>
  )
}

export default Home
