import React, { useState } from 'react'
import { Box, Button, Grid, Paper, Stack, Typography } from '@mui/material'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts'

const COLORS = ['#22C55E', '#6366F1', '#F97316']

const aggregateNutritionData = mealData => {
  return (mealData?.Diet_Meals_FoodList || []).map(item => {
    const servingData = item.is_custom
      ? item.custom_serving
      : item.foodInfo?.servings?.serving?.find(s => s.serving_id == item.serving_id)

    return {
      name: item.foodInfo?.food_name || 'Food',
      Protein: parseFloat(servingData?.protein) || 0,
      Fat: parseFloat(servingData?.fat) || 0,
      Carbohydrates: parseFloat(servingData?.carbohydrate ?? servingData?.carbs) || 0,
      Calories: parseFloat(servingData?.calories) || 0
    }
  })
}

const NutritionChart = ({ mealsData }) => {
  const [isExpanded, setIsExpanded] = useState(false)
  if (!mealsData || mealsData.length === 0) return null

  const allMealsData = mealsData.flatMap(meal => aggregateNutritionData(meal))
  const totals = allMealsData.reduce(
    (acc, item) => {
      acc.Protein += item.Protein
      acc.Fat += item.Fat
      acc.Carbohydrates += item.Carbohydrates
      acc.Calories += item.Calories
      return acc
    },
    { Protein: 0, Fat: 0, Carbohydrates: 0, Calories: 0 }
  )

  const pieData = [
    { name: 'Protein', value: totals.Protein },
    { name: 'Fat', value: totals.Fat },
    { name: 'Carbohydrates', value: totals.Carbohydrates }
  ]

  const stats = [
    { label: 'Total Calories', value: `${totals.Calories.toFixed(0)} kcal`, color: 'error.main' },
    { label: 'Protein', value: `${totals.Protein.toFixed(1)}g`, color: 'success.main' },
    { label: 'Carbs', value: `${totals.Carbohydrates.toFixed(1)}g`, color: 'primary.main' },
    { label: 'Fat', value: `${totals.Fat.toFixed(1)}g`, color: 'warning.main' }
  ]

  return (
    <Box>
      <Stack direction='row' justifyContent='space-between' alignItems='center' mb={2} flexWrap='wrap' gap={1}>
        <Typography variant='h6' fontWeight={700}>
          Daily Nutritional Breakdown
        </Typography>
        {allMealsData.length > 0 && (
          <Button size='small' variant='outlined' onClick={() => setIsExpanded(v => !v)}>
            {isExpanded ? 'Hide Food Chart' : 'Show Per-Food Breakdown'}
          </Button>
        )}
      </Stack>

      <Grid container spacing={2} sx={{ mb: 3 }}>
        {stats.map(item => (
          <Grid item xs={6} sm={3} key={item.label}>
            <Paper variant='outlined' sx={{ p: 1.75, textAlign: 'center', borderRadius: 2 }}>
              <Typography variant='caption' color='text.secondary'>
                {item.label}
              </Typography>
              <Typography variant='h6' fontWeight={700} sx={{ color: item.color }}>
                {item.value}
              </Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>

      {totals.Protein + totals.Fat + totals.Carbohydrates > 0 && (
        <ResponsiveContainer width='100%' height={240}>
          <PieChart>
            <Pie
              data={pieData}
              cx='50%'
              cy='50%'
              labelLine={false}
              label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
              outerRadius={80}
              dataKey='value'
            >
              {pieData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Tooltip formatter={value => `${Number(value).toFixed(1)}g`} />
          </PieChart>
        </ResponsiveContainer>
      )}

      {isExpanded && allMealsData.length > 0 && (
        <Box sx={{ mt: 3 }}>
          <ResponsiveContainer width='100%' height={Math.max(240, 120 + allMealsData.length * 32)}>
            <BarChart layout='vertical' data={allMealsData} margin={{ top: 10, right: 24, left: 10, bottom: 5 }}>
              <CartesianGrid strokeDasharray='3 3' />
              <XAxis type='number' />
              <YAxis dataKey='name' type='category' width={120} />
              <Tooltip formatter={value => `${Number(value).toFixed(1)}g`} />
              <Legend />
              <Bar dataKey='Protein' fill='#22C55E' barSize={18} />
              <Bar dataKey='Fat' fill='#F97316' barSize={18} />
              <Bar dataKey='Carbohydrates' fill='#6366F1' barSize={18} />
            </BarChart>
          </ResponsiveContainer>
        </Box>
      )}
    </Box>
  )
}

export default NutritionChart
