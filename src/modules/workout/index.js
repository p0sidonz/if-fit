import React, { useMemo, useState } from 'react'
import { useRouter } from 'next/router'
import { Alert, Box, Button, Chip, CircularProgress, Grid, Stack, TextField, Typography } from '@mui/material'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import FitnessCenterRoundedIcon from '@mui/icons-material/FitnessCenterRounded'
import WorkoutCard from './component/WorkoutCard'
import PageHeader from '../components/PageHeader'
import SearchToolbar from '../components/SearchToolbar'
import ConfirmDialog from '../components/ConfirmDialog'
import EmptyState from '../components/EmptyState'
import FormModal from '../components/FormModal'
import {
  useCreateWorkout,
  useDeleteWorkout,
  useGetWorkouts,
  useUpdateWorkout
} from './hooks/useWorkout'

const EMPTY_WORKOUT = { title: '', description: '' }

const WORKOUT_PRESETS = [
  { label: 'Push Day', title: 'Push Day (Chest, Shoulders & Triceps)', description: 'Upper body pushing movements focused on hypertrophy.' },
  { label: 'Pull Day', title: 'Pull Day (Back & Biceps)', description: 'Vertical & horizontal pulling exercises with arm isolation.' },
  { label: 'Leg Day', title: 'Lower Body Strength', description: 'Squat, hinge, and unilateral leg training.' },
  { label: 'Full Body', title: 'Full Body Conditioning', description: 'Balanced compound session hitting all major muscle groups.' }
]

const WorkoutsList = () => {
  const router = useRouter()
  const { data: workouts = [], isLoading, error } = useGetWorkouts()
  const { mutateAsync: createNewWorkout, isLoading: newWorkoutLoading } = useCreateWorkout()
  const { mutateAsync: deleteWorkout, isLoading: deleteWorkoutLoading } = useDeleteWorkout()
  const { mutateAsync: updateWorkout, isLoading: updateWorkoutLoading } = useUpdateWorkout()

  const [searchQuery, setSearchQuery] = useState('')
  const [dialogMode, setDialogMode] = useState(null) // 'create' | 'edit' | null
  const [formState, setFormState] = useState(EMPTY_WORKOUT)
  const [selectedWorkout, setSelectedWorkout] = useState(null)
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false)

  const filteredWorkouts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return workouts || []
    return (workouts || []).filter(
      workout =>
        (workout.title || '').toLowerCase().includes(q) ||
        (workout.description || '').toLowerCase().includes(q)
    )
  }, [workouts, searchQuery])

  const openCreate = () => {
    setSelectedWorkout(null)
    setFormState(EMPTY_WORKOUT)
    setDialogMode('create')
  }

  const openEdit = workout => {
    setSelectedWorkout(workout)
    setFormState({ title: workout.title || '', description: workout.description || '' })
    setDialogMode('edit')
  }

  const handleSave = async () => {
    try {
      if (dialogMode === 'edit' && selectedWorkout) {
        await updateWorkout({
          workout_id: selectedWorkout.id,
          title: formState.title,
          description: formState.description
        })
      } else {
        await createNewWorkout({
          title: formState.title,
          description: formState.description
        })
      }
      setDialogMode(null)
      setFormState(EMPTY_WORKOUT)
    } catch (err) {
      console.error('Error saving workout:', err)
    }
  }

  const handleConfirmDelete = async () => {
    if (!selectedWorkout) return
    try {
      await deleteWorkout(selectedWorkout.id)
      setOpenDeleteDialog(false)
      setSelectedWorkout(null)
    } catch (err) {
      console.error('Error deleting workout:', err)
    }
  }

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    )
  }

  if (error) {
    return <Alert severity='error'>Failed to load workouts: {error.message}</Alert>
  }

  return (
    <Box>
      <PageHeader
        title='Workouts'
        subtitle='Build reusable workout templates with exercises, sets, tempo, and rest targets.'
        actions={
          <Button variant='contained' startIcon={<AddRoundedIcon />} onClick={openCreate}>
            New Workout
          </Button>
        }
      />

      <SearchToolbar
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder='Search workouts by title or description...'
        totalCount={filteredWorkouts.length}
        countLabel={filteredWorkouts.length === 1 ? 'workout' : 'workouts'}
      />

      {filteredWorkouts.length === 0 ? (
        <EmptyState
          icon={<FitnessCenterRoundedIcon fontSize='large' />}
          title={workouts.length === 0 ? 'No workouts yet' : 'No matching workouts'}
          description={
            workouts.length === 0
              ? 'Create your first workout template and add exercises and sets.'
              : 'Try searching with a different keyword.'
          }
          actionLabel={workouts.length === 0 ? 'Create First Workout' : undefined}
          onAction={workouts.length === 0 ? openCreate : undefined}
        />
      ) : (
        <Grid container spacing={3}>
          {filteredWorkouts.map(workout => (
            <Grid item xs={12} sm={6} lg={4} key={workout.id}>
              <WorkoutCard
                workout={workout}
                handleNavigation={id => router.push(`/workout/${id}`)}
                handleEdit={openEdit}
                handleDelete={w => {
                  setSelectedWorkout(w)
                  setOpenDeleteDialog(true)
                }}
              />
            </Grid>
          ))}
        </Grid>
      )}

      <FormModal
        open={Boolean(dialogMode)}
        onClose={() => setDialogMode(null)}
        onSubmit={handleSave}
        loading={newWorkoutLoading || updateWorkoutLoading}
        submitDisabled={!formState.title?.trim()}
        submitLabel={dialogMode === 'edit' ? 'Save Changes' : 'Create Workout'}
        title={dialogMode === 'edit' ? 'Edit Workout' : 'New Workout'}
        subtitle={
          dialogMode === 'edit'
            ? 'Update workout title and coaching overview'
            : 'Create a workout session — add exercises & sets next'
        }
        icon={<FitnessCenterRoundedIcon fontSize='small' />}
      >
        <Stack spacing={2.5}>
          {dialogMode === 'create' && (
            <Box>
              <Typography variant='caption' color='text.secondary' fontWeight={600} display='block' mb={1}>
                QUICK TEMPLATES
              </Typography>
              <Stack direction='row' spacing={1} flexWrap='wrap' useFlexGap>
                {WORKOUT_PRESETS.map(preset => (
                  <Chip
                    key={preset.label}
                    label={preset.label}
                    size='small'
                    variant='outlined'
                    color='primary'
                    clickable
                    onClick={() => setFormState({ title: preset.title, description: preset.description })}
                  />
                ))}
              </Stack>
            </Box>
          )}

          <TextField
            autoFocus
            label='Workout Title'
            placeholder='e.g., Push Day A'
            fullWidth
            value={formState.title}
            onChange={e => setFormState(prev => ({ ...prev, title: e.target.value }))}
          />
          <TextField
            label='Description & Focus'
            placeholder='Target muscle groups, warm-up cues, or intensity notes...'
            fullWidth
            multiline
            rows={3}
            value={formState.description}
            onChange={e => setFormState(prev => ({ ...prev, description: e.target.value }))}
          />
        </Stack>
      </FormModal>

      <ConfirmDialog
        open={openDeleteDialog}
        onClose={() => setOpenDeleteDialog(false)}
        onConfirm={handleConfirmDelete}
        title='Delete Workout'
        description={`Are you sure you want to delete "${selectedWorkout?.title}"?`}
        confirmLabel='Delete'
        loading={deleteWorkoutLoading}
      />
    </Box>
  )
}

export default WorkoutsList
