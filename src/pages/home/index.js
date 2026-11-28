import React, { useEffect, useState } from 'react'
import Grid from '@mui/material/Grid'
import UserTrainerDashboard from './UserTrainerDashboard'
import TraineeDashboard from './TraineeDashboard'

const Home = () => {
  const [role, setRole] = useState(null)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const user = JSON.parse(localStorage.getItem('userData') || 'null')
      setRole(user?.role || 'trainer')
    }
  }, [])

  if (!role) return null

  return (
    <Grid container spacing={4}>
      <Grid item xs={12}>
        {role === 'user' ? <TraineeDashboard /> : <UserTrainerDashboard />}
      </Grid>
    </Grid>
  )
}

export default Home
