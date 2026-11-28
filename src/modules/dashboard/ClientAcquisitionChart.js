import React, { useMemo, useState } from 'react'
import { Box, Card, CardContent, Stack, ToggleButton, ToggleButtonGroup, Typography, useTheme } from '@mui/material'
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import {
  addDays,
  addMonths,
  eachDayOfInterval,
  eachMonthOfInterval,
  format,
  startOfMonth,
  startOfWeek,
  startOfYear,
  subMonths,
  subYears
} from 'date-fns'

const ClientAcquisitionChart = ({ relationships = [] }) => {
  const theme = useTheme()
  const [timeRange, setTimeRange] = useState('all')

  const chartData = useMemo(() => {
    const now = new Date()
    let intervals = []
    let formatDate = date => format(date, 'MMM yyyy')
    let getEnd = start => addMonths(start, 1)

    if (timeRange === 'week') {
      intervals = eachDayOfInterval({ start: startOfWeek(now), end: now })
      formatDate = date => format(date, 'EEE')
      getEnd = start => addDays(start, 1)
    } else if (timeRange === 'month') {
      intervals = eachMonthOfInterval({ start: startOfMonth(subMonths(now, 1)), end: now })
    } else if (timeRange === 'year') {
      intervals = eachMonthOfInterval({ start: startOfYear(now), end: now })
    } else {
      intervals = eachMonthOfInterval({ start: startOfYear(subYears(now, 1)), end: now })
    }

    return intervals.map(intervalStart => {
      const intervalEnd = getEnd(intervalStart)
      const count = (relationships || []).filter(rel => {
        const createdAt = new Date(rel.created_at)
        return createdAt >= intervalStart && createdAt < intervalEnd
      }).length

      return {
        date: formatDate(intervalStart),
        clients: count
      }
    })
  }, [relationships, timeRange])

  return (
    <Card variant='outlined' sx={{ mb: 3, borderRadius: 2.5 }}>
      <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent='space-between'
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          gap={1.5}
          mb={2}
        >
          <Box>
            <Typography variant='h6' fontWeight={700}>
              Client Growth
            </Typography>
            <Typography variant='caption' color='text.secondary'>
              New client onboarding trend over time
            </Typography>
          </Box>
          <ToggleButtonGroup
            size='small'
            value={timeRange}
            exclusive
            onChange={(_, val) => val && setTimeRange(val)}
          >
            <ToggleButton value='week'>Week</ToggleButton>
            <ToggleButton value='month'>Month</ToggleButton>
            <ToggleButton value='year'>Year</ToggleButton>
            <ToggleButton value='all'>All Time</ToggleButton>
          </ToggleButtonGroup>
        </Stack>

        <ResponsiveContainer width='100%' height={250}>
          <LineChart data={chartData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
            <CartesianGrid strokeDasharray='3 3' />
            <XAxis dataKey='date' tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} allowDecimals={false} />
            <Tooltip />
            <Legend />
            <Line
              type='monotone'
              dataKey='clients'
              name='Clients'
              stroke={theme.palette.primary.main}
              strokeWidth={2.5}
              dot={{ r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  )
}

export default ClientAcquisitionChart

