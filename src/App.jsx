import { useState, useEffect, useCallback } from 'react'
import './App.css'

const API_KEY = import.meta.env.VITE_WEATHER_API_KEY || ''
const BASE_URL = 'https://api.openweathermap.org/data/2.5'

const WEATHER_ICONS = {
  Clear: '☀️',
  Clouds: '☁️',
  Rain: '🌧️',
  Drizzle: '🌦️',
  Thunderstorm: '⛈️',
  Snow: '❄️',
  Mist: '🌫️',
  Fog: '🌫️',
  Haze: '🌫️',
  Smoke: '🌫️',
  Dust: '💨',
  Sand: '💨',
  Ash: '🌋',
  Squall: '💨',
  Tornado: '🌪️',
}

const WIND_DIRECTIONS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
const getWindDir = (deg) => WIND_DIRECTIONS[Math.round(deg / 45) % 8]

const formatTime = (unix, offset) => {
  const date = new Date((unix + offset) * 1000)
  return date.toUTCString().slice(17, 22)
}

const kelvinToCelsius = (k) => (k - 273.15).toFixed(1)
const kelvinToFahrenheit = (k) => ((k - 273.15) * 9/5 + 32).toFixed(1)

// ── Weather Particle Components ──────────────────────────────
function RainParticles() {
  const drops = Array.from({ length: 80 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 2,
    duration: 0.6 + Math.random() * 0.6,
    opacity: 0.15 + Math.random() * 0.35,
    width: 1 + Math.random(),
    height: 10 + Math.random() * 14,
  }))
  return (
    <div className="particles-wrap">
      {drops.map(d => (
        <div key={d.id} className="rain-drop" style={{
          left: `${d.left}%`,
          animationDelay: `${d.delay}s`,
          animationDuration: `${d.duration}s`,
          opacity: d.opacity,
          width: `${d.width}px`,
          height: `${d.height}px`,
        }} />
      ))}
    </div>
  )
}

function ThunderParticles() {
  const drops = Array.from({ length: 100 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 1.5,
    duration: 0.4 + Math.random() * 0.4,
    opacity: 0.2 + Math.random() * 0.4,
    width: 1 + Math.random() * 1.5,
    height: 14 + Math.random() * 18,
  }))
  return (
    <div className="particles-wrap">
      <div className="lightning" />
      <div className="lightning lightning-2" />
      {drops.map(d => (
        <div key={d.id} className="rain-drop rain-heavy" style={{
          left: `${d.left}%`,
          animationDelay: `${d.delay}s`,
          animationDuration: `${d.duration}s`,
          opacity: d.opacity,
          width: `${d.width}px`,
          height: `${d.height}px`,
        }} />
      ))}
    </div>
  )
}

function SnowParticles() {
  const flakes = Array.from({ length: 60 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 8,
    duration: 6 + Math.random() * 8,
    size: 3 + Math.random() * 6,
    opacity: 0.3 + Math.random() * 0.5,
    drift: (Math.random() - 0.5) * 80,
  }))
  return (
    <div className="particles-wrap">
      {flakes.map(f => (
        <div key={f.id} className="snow-flake" style={{
          left: `${f.left}%`,
          animationDelay: `${f.delay}s`,
          animationDuration: `${f.duration}s`,
          width: `${f.size}px`,
          height: `${f.size}px`,
          opacity: f.opacity,
          '--drift': `${f.drift}px`,
        }} />
      ))}
    </div>
  )
}

function SunParticles() {
  const rays = Array.from({ length: 12 }, (_, i) => ({
    id: i,
    angle: (360 / 12) * i,
    delay: i * 0.15,
    length: 120 + Math.random() * 80,
  }))
  const motes = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    left: 10 + Math.random() * 80,
    top: 10 + Math.random() * 80,
    delay: Math.random() * 5,
    duration: 3 + Math.random() * 4,
    size: 2 + Math.random() * 4,
  }))
  return (
    <div className="particles-wrap">
      <div className="sun-orb">
        {rays.map(r => (
          <div key={r.id} className="sun-ray" style={{
            transform: `rotate(${r.angle}deg)`,
            animationDelay: `${r.delay}s`,
            height: `${r.length}px`,
          }} />
        ))}
      </div>
      {motes.map(m => (
        <div key={m.id} className="sun-mote" style={{
          left: `${m.left}%`,
          top: `${m.top}%`,
          animationDelay: `${m.delay}s`,
          animationDuration: `${m.duration}s`,
          width: `${m.size}px`,
          height: `${m.size}px`,
        }} />
      ))}
    </div>
  )
}

function CloudParticles() {
  const clouds = Array.from({ length: 5 }, (_, i) => ({
    id: i,
    top: 5 + i * 12,
    scale: 0.6 + Math.random() * 0.8,
    duration: 25 + i * 10,
    delay: -i * 8,
    opacity: 0.06 + Math.random() * 0.08,
  }))
  return (
    <div className="particles-wrap">
      {clouds.map(c => (
        <div key={c.id} className="cloud" style={{
          top: `${c.top}%`,
          transform: `scale(${c.scale})`,
          animationDuration: `${c.duration}s`,
          animationDelay: `${c.delay}s`,
          opacity: c.opacity,
        }} />
      ))}
    </div>
  )
}

function WeatherParticles({ condition }) {
  if (!condition) return null
  if (condition === 'Thunderstorm') return <ThunderParticles />
  if (['Rain', 'Drizzle'].includes(condition)) return <RainParticles />
  if (condition === 'Snow') return <SnowParticles />
  if (condition === 'Clear') return <SunParticles />
  if (condition === 'Clouds') return <CloudParticles />
  return null
}

export default function App() {
  const [query, setQuery] = useState('')
  const [weather, setWeather] = useState(null)
  const [forecast, setForecast] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [unit, setUnit] = useState('C')
  const [searched, setSearched] = useState(false)
  const [locating, setLocating] = useState(false)

  const getTemp = useCallback((kelvin) => {
    return unit === 'C' ? `${kelvinToCelsius(kelvin)}°C` : `${kelvinToFahrenheit(kelvin)}°F`
  }, [unit])

  const fetchWeatherByCoords = useCallback(async (lat, lon) => {
    if (!API_KEY) {
      setError('API key missing. Add VITE_WEATHER_API_KEY to your .env file.')
      return
    }
    setLoading(true)
    setError('')
    setSearched(true)
    try {
      const [currentRes, forecastRes] = await Promise.all([
        fetch(`${BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}`),
        fetch(`${BASE_URL}/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&cnt=40`)
      ])
      if (!currentRes.ok) throw new Error('Could not fetch weather for your location')
      const current = await currentRes.json()
      const forecastData = await forecastRes.json()
      setWeather(current)
      setQuery(current.name)
      const dailyMap = {}
      forecastData.list.forEach(item => {
        const date = new Date(item.dt * 1000).toDateString()
        const hour = new Date(item.dt * 1000).getHours()
        if (!dailyMap[date] || Math.abs(hour - 12) < Math.abs(new Date(dailyMap[date].dt * 1000).getHours() - 12)) {
          dailyMap[date] = item
        }
      })
      const today = new Date().toDateString()
      const dailyForecast = Object.entries(dailyMap)
        .filter(([date]) => date !== today)
        .slice(0, 5)
        .map(([, item]) => item)
      setForecast(dailyForecast)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
      setLocating(false)
    }
  }, [])

  const handleDetectLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser.')
      return
    }
    setLocating(true)
    setError('')
    navigator.geolocation.getCurrentPosition(
      (pos) => fetchWeatherByCoords(pos.coords.latitude, pos.coords.longitude),
      (err) => {
        setLocating(false)
        if (err.code === 1) {
          setError('Location access denied. Please allow location in your browser settings.')
        } else if (err.code === 2) {
          setError('Location unavailable. Try searching manually.')
        } else {
          setError('Location request timed out. Try searching manually.')
        }
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    )
  }, [fetchWeatherByCoords])

  // Auto-detect on first load
  useEffect(() => {
    handleDetectLocation()
  }, [handleDetectLocation])

  const fetchWeather = async (city) => {
    if (!city.trim()) return
    if (!API_KEY) {
      setError('API key missing. Add VITE_WEATHER_API_KEY to your .env file.')
      return
    }

    setLoading(true)
    setError('')
    setSearched(true)

    try {
      const [currentRes, forecastRes] = await Promise.all([
        fetch(`${BASE_URL}/weather?q=${encodeURIComponent(city)}&appid=${API_KEY}`),
        fetch(`${BASE_URL}/forecast?q=${encodeURIComponent(city)}&appid=${API_KEY}&cnt=40`)
      ])

      if (!currentRes.ok) {
        const data = await currentRes.json()
        throw new Error(data.message || 'City not found')
      }

      const current = await currentRes.json()
      const forecastData = await forecastRes.json()

      setWeather(current)

      // Get one forecast entry per day (at noon-ish)
      const dailyMap = {}
      forecastData.list.forEach(item => {
        const date = new Date(item.dt * 1000).toDateString()
        const hour = new Date(item.dt * 1000).getHours()
        if (!dailyMap[date] || Math.abs(hour - 12) < Math.abs(new Date(dailyMap[date].dt * 1000).getHours() - 12)) {
          dailyMap[date] = item
        }
      })

      const today = new Date().toDateString()
      const dailyForecast = Object.entries(dailyMap)
        .filter(([date]) => date !== today)
        .slice(0, 5)
        .map(([, item]) => item)

      setForecast(dailyForecast)
    } catch (err) {
      setError(err.message)
      setWeather(null)
      setForecast([])
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    fetchWeather(query)
  }

  const icon = weather ? (WEATHER_ICONS[weather.weather[0].main] || '🌡️') : null
  const weatherMain = weather?.weather[0].main || ''
  const temp = weather?.main.temp || 0

  const getScene = () => {
    if (!weather) return 'default'
    if (['Thunderstorm', 'Tornado', 'Squall'].includes(weatherMain)) return 'stormy'
    if (['Snow', 'Mist', 'Fog', 'Haze', 'Rain', 'Drizzle'].includes(weatherMain)) return 'cold'
    if (temp > 300) return 'warm'
    if (weatherMain === 'Clear') return 'clear'
    return 'cold'
  }

  return (
    <div className="app">
      <div className={`scene ${getScene()}`}>
        <div className="orb orb-a" />
        <div className="orb orb-b" />
        <div className="orb orb-c" />
        <WeatherParticles condition={weather?.weather[0].main} />
      </div>

      <div className="container">
        <header className="header">
          <div className="logo">
            <span className="logo-dot" />
            <span className="logo-text">SkyVault</span>
          </div>
          <p className="tagline">Real-time weather intelligence</p>
        </header>

        <form className="search-form" onSubmit={handleSubmit}>
          <div className="search-wrap">
            <span className="search-icon">⌕</span>
            <input
              className="search-input"
              type="text"
              placeholder="Search any city..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              autoFocus
            />
            <button className="search-btn" type="submit" disabled={loading || locating}>
              {loading ? <span className="spinner" /> : 'Search'}
            </button>
          </div>
          <button
            className="locate-btn"
            type="button"
            onClick={handleDetectLocation}
            disabled={loading || locating}
          >
            {locating
              ? <><span className="spinner" /> Detecting location...</>
              : <><span className="locate-icon">◎</span> Use My Location</>
            }
          </button>
        </form>

        {error && (
          <div className="error-box">⚠ {error}</div>
        )}

        {weather && (
          <div className="dashboard">
            <div className="main-card">
              <div className="main-top">
                <div>
                  <h1 className="city-name">{weather.name}, {weather.sys.country}</h1>
                  <p className="condition">{weather.weather[0].description}</p>
                </div>
                <div className="unit-toggle">
                  <button className={`unit-btn ${unit === 'C' ? 'active' : ''}`} onClick={() => setUnit('C')} type="button">°C</button>
                  <button className={`unit-btn ${unit === 'F' ? 'active' : ''}`} onClick={() => setUnit('F')} type="button">°F</button>
                </div>
              </div>

              <div className="hero-temp">
                <span className="weather-icon-big">{icon}</span>
                <span className="temperature">{getTemp(weather.main.temp)}</span>
              </div>

              <p className="feels-like">
                Feels like {getTemp(weather.main.feels_like)} &nbsp;·&nbsp; High {getTemp(weather.main.temp_max)} &nbsp;·&nbsp; Low {getTemp(weather.main.temp_min)}
              </p>

              <div className="stats-grid">
                <div className="stat">
                  <span className="stat-emoji">💧</span>
                  <span className="stat-label">Humidity</span>
                  <span className="stat-value">{weather.main.humidity}%</span>
                  <div className="stat-bar"><div className="stat-fill" style={{ width: `${weather.main.humidity}%` }} /></div>
                </div>
                <div className="stat">
                  <span className="stat-emoji">💨</span>
                  <span className="stat-label">Wind</span>
                  <span className="stat-value">{weather.wind.speed} m/s</span>
                  <div className="stat-bar"><div className="stat-fill" style={{ width: `${Math.min(weather.wind.speed * 5, 100)}%` }} /></div>
                </div>
                <div className="stat">
                  <span className="stat-emoji">👁️</span>
                  <span className="stat-label">Visibility</span>
                  <span className="stat-value">{(weather.visibility / 1000).toFixed(1)} km</span>
                  <div className="stat-bar"><div className="stat-fill" style={{ width: `${Math.min(weather.visibility / 100, 100)}%` }} /></div>
                </div>
                <div className="stat">
                  <span className="stat-emoji">🌡️</span>
                  <span className="stat-label">Pressure</span>
                  <span className="stat-value">{weather.main.pressure} hPa</span>
                  <div className="stat-bar"><div className="stat-fill" style={{ width: `${Math.min(((weather.main.pressure - 950) / 100) * 100, 100)}%` }} /></div>
                </div>
              </div>

              <div className="sun-times">
                <div className="sun-item">
                  <span className="sun-emoji">🌅</span>
                  <div className="sun-info">
                    <span className="sun-label">Sunrise</span>
                    <span className="sun-time">{formatTime(weather.sys.sunrise, weather.timezone)}</span>
                  </div>
                </div>
                <div className="sun-divider" />
                <div className="sun-item">
                  <span className="sun-emoji">🌇</span>
                  <div className="sun-info">
                    <span className="sun-label">Sunset</span>
                    <span className="sun-time">{formatTime(weather.sys.sunset, weather.timezone)}</span>
                  </div>
                </div>
              </div>
            </div>

            {forecast.length > 0 && (
              <div className="forecast-section">
                <h2 className="section-title">5-Day Forecast</h2>
                <div className="forecast-grid">
                  {forecast.map((day) => {
                    const date = new Date(day.dt * 1000)
                    const dayName = date.toLocaleDateString('en-US', { weekday: 'short' })
                    const dayIcon = WEATHER_ICONS[day.weather[0].main] || '🌡️'
                    return (
                      <div className="forecast-card" key={day.dt}>
                        <span className="fc-day">{dayName}</span>
                        <span className="fc-icon">{dayIcon}</span>
                        <span className="fc-temp">{getTemp(day.main.temp)}</span>
                        <span className="fc-desc">{day.weather[0].main}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        )}

        {!searched && !loading && !locating && (
          <div className="empty-state">
            <span className="empty-icon">🌍</span>
            <p>Search for any city to see live weather data</p>
          </div>
        )}

        {locating && !weather && (
          <div className="empty-state">
            <span className="empty-icon locating-spin">◎</span>
            <p>Detecting your location...</p>
          </div>
        )}
      </div>
    </div>
  )
}