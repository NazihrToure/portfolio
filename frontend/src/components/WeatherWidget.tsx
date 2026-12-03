import { useCallback, useEffect, useState } from 'react'

type WeatherState =
  | { status: 'loading' }
  | { status: 'success'; temperature: number }
  | { status: 'error' }

const weatherUrl = 'https://api.open-meteo.com/v1/forecast?latitude=52.07&longitude=4.30&current=temperature_2m&temperature_unit=celsius'

export default function WeatherWidget() {
  const [weather, setWeather] = useState<WeatherState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  const retry = useCallback(() => {
    setWeather({ status: 'loading' })
    setAttempt((value) => value + 1)
  }, [])

  useEffect(() => {
    let cancelled = false
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 10000)

    fetch(weatherUrl, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) {
          throw new Error('Weather request failed.')
        }
        return response.json()
      })
      .then((data) => {
        const temperature = data.current?.temperature_2m
        if (!Number.isFinite(temperature)) {
          throw new Error('Weather response contains no temperature.')
        }
        if (!cancelled) {
          setWeather({ status: 'success', temperature })
        }
      })
      .catch(() => {
        if (!cancelled) {
          setWeather({ status: 'error' })
        }
      })
      .finally(() => clearTimeout(timeout))

    return () => {
      cancelled = true
      clearTimeout(timeout)
      controller.abort()
    }
  }, [attempt])

  return (
    <div className="weather" data-state={weather.status}>
      <div className="weather-reading">
        <span>The Hague</span>
        <span className="weather-status" role="status">
          {weather.status === 'loading' && 'Loading weather...'}
          {weather.status === 'success' && `${Math.round(weather.temperature)} °C`}
          {weather.status === 'error' && 'Weather unavailable'}
        </span>
        {weather.status === 'error' && (
          <button className="weather-retry" type="button" onClick={retry}>Try again</button>
        )}
      </div>
      <a className="weather-source" href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer">
        Weather data by Open-Meteo
      </a>
    </div>
  )
}
