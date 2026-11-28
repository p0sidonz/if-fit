import React from 'react'
import { Box, Chip, IconButton, Paper, Stack, Tooltip, Typography } from '@mui/material'
import ModeEditOutlineRoundedIcon from '@mui/icons-material/ModeEditOutlineRounded'
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded'

const SPECIAL_UNITS = ['cup', 'diced', 'wedge', 'slice', 'piece', 'small', 'medium', 'large', 'whole', 'half', 'thigh']

const hasSpecialUnit = description => {
  if (!description) return false
  const lower = description.toLowerCase()
  if (lower === 'serving' || lower.includes('g serving')) return false
  return SPECIAL_UNITS.some(unit => lower.includes(unit))
}

const formatNumber = num => {
  const parsed = parseFloat(num)
  if (Number.isNaN(parsed)) return '0'
  return parseFloat(parsed.toFixed(2)).toString()
}

export default function MobileDietMeal({ meal, handleEditFood, handleDeleteFoodModal }) {
  const foodItems = meal?.Diet_Meals_FoodList || []

  if (foodItems.length === 0) {
    return (
      <Box sx={{ py: 2, textAlign: 'center' }}>
        <Typography variant='body2' color='text.secondary'>
          No foods added to this meal yet.
        </Typography>
      </Box>
    )
  }

  return (
    <Stack spacing={1} sx={{ mt: 1 }}>
      {foodItems.map(food => {
        const activeServings = food.is_custom
          ? food.custom_serving
          : food.foodInfo?.servings?.serving?.find(
              serve => serve.serving_id === food.serving_id || serve.serving_id === JSON.stringify(food.serving_id)
            )

        if (!activeServings) return null

        const carbs = food.is_custom ? activeServings.carbs ?? activeServings.carbohydrate : activeServings.carbohydrate
        const unitText = hasSpecialUnit(activeServings.measurement_description)
          ? `${formatNumber(activeServings.metric_serving_amount)}x ${activeServings.measurement_description}`
          : `${formatNumber(activeServings.metric_serving_amount)}g`

        return (
          <Paper
            key={food.id}
            variant='outlined'
            sx={{
              px: 2,
              py: 1.25,
              borderRadius: 2,
              display: 'flex',
              flexDirection: { xs: 'column', sm: 'row' },
              alignItems: { xs: 'flex-start', sm: 'center' },
              justifyContent: 'space-between',
              gap: 1.5
            }}
          >
            <Box sx={{ minWidth: 0 }}>
              <Typography variant='subtitle2' fontWeight={700}>
                {food?.foodInfo?.food_name}
              </Typography>
              <Typography variant='caption' color='text.secondary'>
                {unitText}
              </Typography>
            </Box>

            <Stack direction='row' spacing={1} alignItems='center' flexWrap='wrap' useFlexGap>
              <Chip size='small' label={`${formatNumber(activeServings.calories)} kcal`} color='primary' variant='outlined' />
              <Chip size='small' label={`P ${formatNumber(activeServings.protein)}g`} variant='outlined' />
              <Chip size='small' label={`C ${formatNumber(carbs)}g`} variant='outlined' />
              <Chip size='small' label={`F ${formatNumber(activeServings.fat)}g`} variant='outlined' />

              <Tooltip title='Edit serving'>
                <IconButton size='small' onClick={() => handleEditFood(food, activeServings)}>
                  <ModeEditOutlineRoundedIcon fontSize='small' />
                </IconButton>
              </Tooltip>
              <Tooltip title='Remove food'>
                <IconButton size='small' color='error' onClick={() => handleDeleteFoodModal(food)}>
                  <DeleteOutlineRoundedIcon fontSize='small' />
                </IconButton>
              </Tooltip>
            </Stack>
          </Paper>
        )
      })}
    </Stack>
  )
}
