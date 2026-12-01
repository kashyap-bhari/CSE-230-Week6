import { fetchWeatherApi } from 'openmeteo'

const API_URL =
  import.meta.env?.VITE_OPEN_METEO_API_URL || 'https://api.open-meteo.com/v1/forecast'
const currentFields =
  'temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m'
const hourlyFields =
  'temperature_2m,relative_humidity_2m,precipitation_probability,precipitation,rain,wind_speed_80m,wind_speed_10m,wind_speed_120m,wind_speed_180m,wind_direction_10m,wind_direction_80m,wind_direction_120m,wind_direction_180m'
const dailyFields = 'weather_code,temperature_2m_max,temperature_2m_min'
const featuredCityQueries = ['Kathmandu', 'New York', 'London', 'Tokyo', 'Sydney']

const weatherConditions = {
  0: { label: 'Clear sky', icon: '☀️' },
  1: { label: 'Mostly clear', icon: '🌤️' },
  2: { label: 'Partly cloudy', icon: '⛅' },
  3: { label: 'Overcast', icon: '☁️' },
  45: { label: 'Foggy', icon: '🌫️' },
  48: { label: 'Icy fog', icon: '🌫️' },
  51: { label: 'Light drizzle', icon: '🌦️' },
  53: { label: 'Drizzle', icon: '🌦️' },
  55: { label: 'Heavy drizzle', icon: '🌧️' },
  56: { label: 'Freezing drizzle', icon: '🌧️' },
  57: { label: 'Heavy freezing drizzle', icon: '🌧️' },
  61: { label: 'Light rain', icon: '🌦️' },
  63: { label: 'Rain', icon: '🌧️' },
  65: { label: 'Heavy rain', icon: '🌧️' },
  66: { label: 'Freezing rain', icon: '🌧️' },
  67: { label: 'Heavy freezing rain', icon: '🌧️' },
  71: { label: 'Light snow', icon: '🌨️' },
  73: { label: 'Snow', icon: '🌨️' },
  75: { label: 'Heavy snow', icon: '❄️' },
  77: { label: 'Snow grains', icon: '❄️' },
  80: { label: 'Light showers', icon: '🌦️' },
  81: { label: 'Showers', icon: '🌧️' },
  82: { label: 'Heavy showers', icon: '🌧️' },
  85: { label: 'Snow showers', icon: '🌨️' },
  86: { label: 'Heavy snow showers', icon: '❄️' },
  95: { label: 'Thunderstorm', icon: '⛈️' },
  96: { label: 'Thunderstorm with hail', icon: '⛈️' },
  99: { label: 'Heavy thunderstorm with hail', icon: '⛈️' },
}

async function searchCities(query, signal) {
  const params = new URLSearchParams({
    name: query,
    count: '10',
    language: 'en',
    format: 'json',
  })
  const response = await fetch(
    `https://geocoding-api.open-meteo.com/v1/search?${params}`,
    { signal },
  )

  if (!response.ok) {
    throw new Error(`City search failed (${response.status}).`)
  }

  const data = await response.json()

  return (data.results ?? []).map((location) => ({
    id: String(location.id),
    name: location.name,
    region: location.admin1,
    country: location.country,
    latitude: location.latitude,
    longitude: location.longitude,
  }))
}

export async function fetchFeaturedCities(signal) {
  const results = await Promise.all(
    featuredCityQueries.map((query) => searchCities(query, signal)),
  )

  return results.map((locations, index) => {
    const query = featuredCityQueries[index]
    const city = locations.find(
      (location) => location.name.toLowerCase() === query.toLowerCase(),
    )

    if (!city) throw new Error(`Could not find ${query} in city search.`)
    return city
  })
}

export function getWeatherCondition(code) {
  return weatherConditions[code] ?? { label: 'Conditions unavailable', icon: '🌡️' }
}

function getTimes(section, offset, dateOnly = false) {
  const start = Number(section.time())
  const interval = section.interval()
  const count = (Number(section.timeEnd()) - start) / interval

  return Array.from({ length: count }, (_, index) => {
    const date = new Date((start + index * interval + offset) * 1000)
    return dateOnly ? date.toISOString().slice(0, 10) : date
  })
}

function getValues(section, fields, { current = false, length } = {}) {
  return Object.fromEntries(
    fields.split(',').map((field, index) => {
      const variable = section.variables(index)
      const values = current ? variable?.value() : variable?.valuesArray()

      if (values == null || (!current && values.length !== length)) {
        throw new Error(`Open-Meteo did not return valid data for ${field}.`)
      }

      return [field, current ? values : Array.from(values)]
    }),
  )
}

export async function fetchWeather(city, signal) {
  if (!Number.isFinite(city?.latitude) || !Number.isFinite(city?.longitude)) {
    throw new Error('A city with valid coordinates is required.')
  }

  const responses = await fetchWeatherApi(
    API_URL,
    {
      latitude: [city.latitude],
      longitude: [city.longitude],
      current: currentFields,
      hourly: hourlyFields,
      daily: dailyFields,
      forecast_days: 5,
      timezone: 'auto',
      temperature_unit: 'celsius',
      wind_speed_unit: 'kmh',
    },
    3,
    0.2,
    2,
    { signal },
  )
  const response = responses[0]
  const current = response?.current()
  const hourly = response?.hourly()
  const daily = response?.daily()

  if (!response || !current || !hourly || !daily) {
    throw new Error('Open-Meteo returned an incomplete forecast.')
  }

  const utcOffsetSeconds = response.utcOffsetSeconds()
  const hourlyTimes = getTimes(hourly, utcOffsetSeconds)
  const dailyTimes = getTimes(daily, utcOffsetSeconds, true)

  return {
    current: {
      time: new Date((Number(current.time()) + utcOffsetSeconds) * 1000),
      ...getValues(current, currentFields, { current: true }),
      condition: getWeatherCondition(current.variables(5)?.value()),
    },
    hourly: {
      time: hourlyTimes,
      ...getValues(hourly, hourlyFields, { length: hourlyTimes.length }),
    },
    daily: {
      time: dailyTimes,
      ...getValues(daily, dailyFields, { length: dailyTimes.length }),
    },
    latitude: response.latitude(),
    longitude: response.longitude(),
    elevation: response.elevation(),
    timezone: response.timezone(),
    timezoneAbbreviation: response.timezoneAbbreviation(),
    utcOffsetSeconds,
  }
}
