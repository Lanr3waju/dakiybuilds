'use client'
import { useState, useEffect, useContext } from 'react'
import Image from 'next/image'
import { DakiyStore } from '@/context/context'
import { getCurrentWeather } from './getWeather'

const Weather = () => {
  const { project } = useContext(DakiyStore)
  const [weather, setWeather] = useState(null)

  useEffect(() => {
    if (!project?.location) return
    getCurrentWeather(project.location)
      .then((data) => setWeather(data))
      .catch((error) => console.error('Error fetching weather:', error))
  }, [project?.location])

  if (!weather?.weather?.[0]) {
    return null
  }

  const weatherIcon = `https://openweathermap.org/img/wn/${weather.weather[0].icon}@2x.png`

  return (
    <section className="flex items-center gap-2">
      <div className="relative h-10 w-10 shrink-0">
        <Image
          src={weatherIcon}
          alt={weather.weather[0].description}
          fill
          sizes="100%"
        />
      </div>
      <div>
        <p className="font-Roboto text-sm tabular-nums text-chalk">
          {Math.round(weather.main.temp)}°C
        </p>
        <p className="font-Roboto text-xs capitalize text-steel">
          {weather.weather[0].description}
        </p>
      </div>
    </section>
  )
}

export default Weather
