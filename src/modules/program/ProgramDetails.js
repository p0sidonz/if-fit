import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import {
  Box,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Grid,
  IconButton,
  Stack,
  Tooltip,
  Typography
} from '@mui/material'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded'
import LoadingButton from '@mui/lab/LoadingButton'
import DayBlock from './components/DayBlock'
import EditableText from '../components/EditableText'
import PageHeader from '../components/PageHeader'
import ConfirmDialog from '../components/ConfirmDialog'
import EmptyState from '../components/EmptyState'
import { useGetWorkouts } from '../workout/hooks/useWorkout'
import {
  useAddNewWeek,
  useAddWorkoutToProgramDay,
  useDeleteWeek,
  useGetProgram,
  useUpdateWeek
} from './hooks/useProgram'

const ProgramDetails = ({ param }) => {
  const router = useRouter()
  const programId = param
  const { data: workoutsList = [] } = useGetWorkouts()
  const { data: program, isLoading, refetch: refetchProgram } = useGetProgram(programId)
  const addWeek = useAddNewWeek()
  const addWorkoutToProgramDay = useAddWorkoutToProgramDay()
  const onUpdateWeek = useUpdateWeek()
  const onDeleteWeek = useDeleteWeek()

  const [weekToDelete, setWeekToDelete] = useState(null)

  useEffect(() => {
    if (programId) {
      refetchProgram()
    }
  }, [programId, refetchProgram])

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    )
  }

  const weeks = program?.Program_Week || []

  return (
    <Box>
      <PageHeader
        title={program?.title || 'Program Schedule'}
        subtitle={program?.description}
        onBack={() => router.push('/program')}
        badge={
          <Stack direction='row' spacing={1}>
            {program?.type && (
              <Chip
                size='small'
                color='primary'
                variant='outlined'
                label={program.type.charAt(0).toUpperCase() + program.type.slice(1)}
              />
            )}
            <Chip size='small' variant='outlined' label={`${weeks.length} ${weeks.length === 1 ? 'Week' : 'Weeks'}`} />
          </Stack>
        }
        actions={
          <LoadingButton
            loading={addWeek.status === 'pending' || addWeek.isLoading}
            variant='contained'
            startIcon={<AddRoundedIcon />}
            onClick={() => addWeek.mutate(programId)}
          >
            Add Week
          </LoadingButton>
        }
      />

      {weeks.length === 0 ? (
        <EmptyState
          title='No weeks in this program yet'
          description='Add Week 1 to start assigning workouts and rest days across the 7-day schedule.'
          actionLabel='Add Week 1'
          onAction={() => addWeek.mutate(programId)}
        />
      ) : (
        <Stack spacing={3}>
          {weeks.map((week, weekIndex) => (
            <Card key={week.id} variant='outlined' sx={{ borderRadius: 2.5 }}>
              <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
                <Stack direction='row' justifyContent='space-between' alignItems='center' mb={1.5}>
                  <Stack direction='row' spacing={1.5} alignItems='center'>
                    <Typography variant='h6' fontWeight={700}>
                      Week {weekIndex + 1}
                    </Typography>
                    <Chip
                      size='small'
                      variant='outlined'
                      label={`${week.Program_Days?.filter(d => d.workout_id).length || 0} workouts`}
                    />
                  </Stack>

                  <Tooltip title='Delete week'>
                    <IconButton onClick={() => setWeekToDelete(week)} size='small' color='error'>
                      <DeleteOutlineRoundedIcon fontSize='small' />
                    </IconButton>
                  </Tooltip>
                </Stack>

                <Box sx={{ mb: 2 }}>
                  <EditableText
                    text={week.notes}
                    onChange={value => onUpdateWeek.mutate({ week_id: week.id, notes: value })}
                  />
                </Box>

                <Grid container spacing={2}>
                  {week.Program_Days.map((day, dayIndex) => {
                    const cumulativeDayIndex = weekIndex * 7 + dayIndex + 1
                    return (
                      <Grid item xs={12} sm={6} md={4} lg={3} key={day.id || dayIndex}>
                        <DayBlock
                          workouts={workoutsList}
                          day={day}
                          onUpdate={({ workout_id, rest_day = false }) =>
                            addWorkoutToProgramDay.mutate({
                              week_id: week.id,
                              day_id: day.id,
                              workout_id,
                              rest_day
                            })
                          }
                          index={cumulativeDayIndex}
                          weekNumber={weekIndex + 1}
                        />
                      </Grid>
                    )
                  })}
                </Grid>
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}

      <ConfirmDialog
        open={Boolean(weekToDelete)}
        onClose={() => setWeekToDelete(null)}
        onConfirm={() => {
          if (!weekToDelete) return
          onDeleteWeek.mutate(
            { program_week_id: weekToDelete.id },
            { onSuccess: () => setWeekToDelete(null) }
          )
        }}
        title='Delete Week'
        description='Are you sure you want to remove this week and its scheduled days?'
        confirmLabel='Delete Week'
        loading={onDeleteWeek.isLoading}
      />
    </Box>
  )
}

export default ProgramDetails
