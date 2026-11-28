import React from 'react'
import { Dialog, DialogContent, DialogTitle, IconButton, Typography, Box } from '@mui/material'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import WorkoutList from './WorkoutList'

const BottomSlider = ({ open, onClose, workouts, onAddWorkout, dayLabel }) => {
  return (
    <Dialog open={open} onClose={onClose} maxWidth='md' fullWidth>
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid',
          borderColor: 'divider',
          py: 2
        }}
      >
        <Box>
          <Typography variant='h6' fontWeight={700}>
            Select Workout {dayLabel ? `for ${dayLabel}` : ''}
          </Typography>
          <Typography variant='caption' color='text.secondary'>
            Preview exercises and click Select to assign to this day
          </Typography>
        </Box>
        <IconButton onClick={onClose} size='small' aria-label='close'>
          <CloseRoundedIcon fontSize='small' />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{ p: 2.5 }}>
        <WorkoutList workouts={workouts} onAddWorkout={onAddWorkout} onClose={onClose} />
      </DialogContent>
    </Dialog>
  )
}

export default BottomSlider
