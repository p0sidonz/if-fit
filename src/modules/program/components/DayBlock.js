import React, { useState } from 'react'
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  Tooltip,
  Typography
} from '@mui/material'
import HotelRoundedIcon from '@mui/icons-material/HotelRounded'
import FitnessCenterRoundedIcon from '@mui/icons-material/FitnessCenterRounded'
import SwapHorizRoundedIcon from '@mui/icons-material/SwapHorizRounded'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import BottomSlider from '../workout/BottomSlider'
import JustWorkout from '../workout/JustWorkout'

const DayBlock = ({ day, onUpdate, index, workouts }) => {
  const [sliderOpen, setSliderOpen] = useState(false)
  const [previewOpen, setPreviewOpen] = useState(false)

  const hasWorkout = Boolean(day.workout_id && day.Workout)
  const isRest = Boolean(day.rest_day)

  const handleSetRestDay = () => {
    onUpdate({ workout_id: null, rest_day: true })
    setSliderOpen(false)
  }

  const handleAddWorkout = workout_id => {
    onUpdate({ workout_id, rest_day: false })
    setSliderOpen(false)
  }

  return (
    <Card
      variant='outlined'
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 2,
        borderColor: hasWorkout ? 'primary.main' : 'divider',
        bgcolor: isRest ? 'action.hover' : 'background.paper'
      }}
    >
      <CardContent sx={{ p: 2, flexGrow: 1, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        <Stack direction='row' justifyContent='space-between' alignItems='center'>
          <Chip size='small' label={`Day ${index}`} color={hasWorkout ? 'primary' : 'default'} variant={hasWorkout ? 'filled' : 'outlined'} />
          {hasWorkout && (
            <Tooltip title='Clear workout / set as rest'>
              <IconButton size='small' onClick={handleSetRestDay} aria-label='clear workout'>
                <CloseRoundedIcon fontSize='small' />
              </IconButton>
            </Tooltip>
          )}
        </Stack>

        <Box sx={{ flexGrow: 1, display: 'flex', alignItems: 'center', minHeight: 56 }}>
          {isRest ? (
            <Stack direction='row' spacing={1} alignItems='center' color='text.secondary'>
              <HotelRoundedIcon fontSize='small' />
              <Typography variant='body2' fontWeight={600}>
                Rest &amp; Recovery
              </Typography>
            </Stack>
          ) : hasWorkout ? (
            <Box
              onClick={() => setPreviewOpen(true)}
              sx={{
                cursor: 'pointer',
                width: '100%',
                p: 1.25,
                borderRadius: 1.5,
                bgcolor: 'action.hover',
                '&:hover': { bgcolor: 'action.selected' }
              }}
            >
              <Stack direction='row' spacing={1} alignItems='center'>
                <FitnessCenterRoundedIcon fontSize='small' color='primary' />
                <Typography variant='subtitle2' fontWeight={700} noWrap>
                  {day.Workout.title}
                </Typography>
              </Stack>
              <Typography variant='caption' color='primary.main'>
                Click to preview exercises
              </Typography>
            </Box>
          ) : (
            <Typography variant='body2' color='text.secondary'>
              No workout assigned
            </Typography>
          )}
        </Box>

        <Stack direction='row' spacing={1} sx={{ mt: 'auto' }}>
          <Button
            fullWidth
            size='small'
            variant={hasWorkout ? 'outlined' : 'contained'}
            startIcon={hasWorkout ? <SwapHorizRoundedIcon fontSize='small' /> : <AddRoundedIcon fontSize='small' />}
            onClick={() => setSliderOpen(true)}
          >
            {hasWorkout ? 'Change' : 'Workout'}
          </Button>
          {!isRest && (
            <Button size='small' variant='text' color='secondary' onClick={handleSetRestDay}>
              Rest
            </Button>
          )}
        </Stack>
      </CardContent>

      <BottomSlider
        open={sliderOpen}
        onClose={() => setSliderOpen(false)}
        workouts={workouts}
        onAddWorkout={handleAddWorkout}
        dayLabel={`Day ${index}`}
      />

      <Dialog open={previewOpen} onClose={() => setPreviewOpen(false)} maxWidth='md' fullWidth>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 700 }}>
          {day.Workout?.title || 'Workout Details'}
          <IconButton size='small' onClick={() => setPreviewOpen(false)}>
            <CloseRoundedIcon fontSize='small' />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers sx={{ p: 0 }}>
          {day.Workout && <JustWorkout workout={day.Workout} />}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setPreviewOpen(false)} variant='contained'>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Card>
  )
}

export default DayBlock
