'use client'
import { useEffect, useState } from 'react'
import { getGreeting } from './getTime'
import getUserName from './supabaseTables'

function Greeting() {
  const [userName, setUserName] = useState('')

  const fetchUser = async () => {
    const user = await getUserName()
    setUserName(user)
  }

  useEffect(() => {
    fetchUser()
  }, [])

  return (
    <div>
      <p className="font-Roboto text-xs uppercase tracking-widest text-chalk">
        {getGreeting()}
      </p>
      <h1 className="font-Jakarta text-xl font-bold uppercase text-concrete md:text-2xl">
        {userName || '—'}
      </h1>
    </div>
  )
}

export default Greeting
