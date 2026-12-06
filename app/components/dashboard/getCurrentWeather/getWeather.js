'use client'
import axios from 'axios'

const API_KEY = '194095d7d7f3bbd8e788854eb49fa87b'
const BASE_URL = 'https://api.openweathermap.org/data/2.5'

export const getCurrentWeather = async (city) => {
  if (!city) return null
  // If the location has multiple segments (e.g. "Carlton Gate Estate, Ibadan"), extract the city
  const queryCity = city.includes(',') ? city.split(',').pop().trim() : city.trim()

  try {
    const response = await axios.get(`${BASE_URL}/weather`, {
      params: {
        q: queryCity,
        appid: API_KEY,
        units: 'metric', // You can use 'imperial' for Fahrenheit
      },
    })
    return response.data
  } catch (error) {
    console.error('Weather fetch failed for:', queryCity, error?.response?.status)
    return null
  }
}
