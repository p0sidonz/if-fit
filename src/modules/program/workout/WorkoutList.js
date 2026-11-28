import React, { useMemo, useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Chip,
  Divider,
  Grid,
  InputAdornment,
  List,
  ListItem,
  ListItemText,
  Paper,
  Stack,
  TextField,
  Typography
} from '@mui/material'
import SearchRoundedIcon from '@mui/icons-material/SearchRounded'
import CheckRoundedIcon from '@mui/icons-material/CheckRounded'
import FitnessCenterRoundedIcon from '@mui/icons-material/FitnessCenterRounded'
import WorkoutDetail from './WorkoutDetail'

const WorkoutList = ({ workouts = [], onAddWorkout }) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedWorkout, setSelectedWorkout] = useState(workouts?.[0] || null)

  const filteredWorkouts = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    if (!q) return workouts || []
    return (workouts || []).filter(
      w =>
        (w.title || '').toLowerCase().includes(q) ||
        (w.description || '').toLowerCase().includes(q)
    )
  }, [workouts, searchTerm])

  return (
    <Grid container spacing={2.5} sx={{ minHeight: 420 }}>
      <Grid item xs={12} md={5}>
        <TextField
          autoFocus
          fullWidth
          size='small'
          placeholder='Search workouts...'
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position='start'>
                <SearchRoundedIcon fontSize='small' color='action' />
              </InputAdornment>
            )
          }}
          sx={{ mb: 1.5 }}
        />

        <Paper variant='outlined' sx={{ maxHeight: 380, overflow: 'auto', borderRadius: 2 }}>
          {filteredWorkouts.length === 0 ? (
            <Box sx={{ p: 3, textAlign: 'center' }}>
              <Typography variant='body2' color='text.secondary'>
                {workouts.length === 0 ? 'No workouts created yet.' : 'No workouts match your search.'}
              </Typography>
            </Box>
          ) : (
            <List disablePadding>
              {filteredWorkouts.map((workout, idx) => {
                const isSelected = selectedWorkout?.id === workout.id
                const exerciseCount = workout.totalExercises ?? workout.Workout_Exercise?.length ?? 0
                return (
                  <React.Fragment key={workout.id}>
                    <ListItem
                      button
                      selected={isSelected}
                      onClick={() => setSelectedWorkout(workout)}
                      sx={{
                        py: 1.5,
                        px: 2,
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 1
                      }}
                    >
                      <ListItemText
                        primary={
                          <Typography variant='subtitle2' fontWeight={700}>
                            {workout.title}
                          </Typography>
                        }
                        secondary={`${exerciseCount} ${exerciseCount === 1 ? 'exercise' : 'exercises'}`}
                      />
                      <Button
                        size='small'
                        variant={isSelected ? 'contained' : 'outlined'}
                        startIcon={<CheckRoundedIcon fontSize='small' />}
                        onClick={e => {
                          e.stopPropagation()
                          onAddWorkout(workout.id)
                        }}
                      >
                        Select
                      </Button>
                    </ListItem>
                    {idx < filteredWorkouts.length - 1 && <Divider />}
                  </React.Fragment>
                )
              })}
            </List>
          )}
        </Paper>
      </Grid>

      <Grid item xs={12} md={7}>
        <Paper variant='outlined' sx={{ p: 2.5, height: '100%', maxHeight: 430, overflow: 'auto', borderRadius: 2 }}>
          {selectedWorkout ? (
            <Box>
              <Stack direction='row' spacing={2} alignItems='center' justifyContent='space-between' mb={1.5} flexWrap='wrap'>
                <Box>
                  <Typography variant='h6' fontWeight={700}>
                    {selectedWorkout.title}
                  </Typography>
                  {selectedWorkout.description && (
                    <Typography variant='body2' color='text.secondary'>
                      {selectedWorkout.description}
                    </Typography>
                  )}
                </Box>
                <Button
                  variant='contained'
                  startIcon={<FitnessCenterRoundedIcon fontSize='small' />}
                  onClick={() => onAddWorkout(selectedWorkout.id)}
                >
                  Assign Workout
                </Button>
              </Stack>
              <Divider sx={{ mb: 2 }} />
              {(selectedWorkout.Workout_Exercise || []).length === 0 ? (
                <Alert severity='info' variant='outlined'>
                  This workout has no exercises added yet.
                </Alert>
              ) : (
                <Stack spacing={1.5}>
                  {selectedWorkout.Workout_Exercise.map((exercise, index) => (
                    <WorkoutDetail key={exercise.id || index} exercise={exercise} />
                  ))}
                </Stack>
              )}
            </Box>
          ) : (
            <Box sx={{ py: 8, textAlign: 'center' }}>
              <Typography variant='body2' color='text.secondary'>
                Select a workout from the left to preview its exercises before assigning.
              </Typography>
            </Box>
          )}
        </Paper>
      </Grid>
    </Grid>
  )
}

export default WorkoutList
