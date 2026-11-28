import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/router'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Collapse,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  Grid,
  IconButton,
  InputAdornment,
  InputLabel,
  List,
  ListItem,
  ListItemText,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Tooltip,
  Typography
} from '@mui/material'
import { LoadingButton } from '@mui/lab'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import SearchRoundedIcon from '@mui/icons-material/SearchRounded'
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded'
import ContentCopyRoundedIcon from '@mui/icons-material/ContentCopyRounded'
import CheckRoundedIcon from '@mui/icons-material/CheckRounded'
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined'
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded'
import ExpandLessRoundedIcon from '@mui/icons-material/ExpandLessRounded'
import FitnessCenterRoundedIcon from '@mui/icons-material/FitnessCenterRounded'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import debounce from 'lodash/debounce'
import ExerciseDetail from './ExerciseDetail'
import ExerciseMotionPreview from './ExerciseMotionPreview'
import PageHeader from '../components/PageHeader'
import ConfirmDialog from '../components/ConfirmDialog'
import EmptyState from '../components/EmptyState'
import {
  useAddExerciseToWorkout,
  useAddSet,
  useDeleteExerciseFromWorkout,
  useDeleteSet,
  useGetWorkout,
  useSearchExercises,
  useUpdateExcercise,
  useUpdateWorkoutNew
} from './hooks/useWorkout'

const INPUT_UNITS = {
  weight: { kg: 'KG', lbs: 'LBS' },
  reps: { range: 'Range', rpe: 'RPE', rm: '1RM%', time: 'Time', many: 'AMRAP' },
  rest: { ready: 'Ready', seconds: 'sec', minute: 'min' },
  tempo: { epcp: 'EPCP', normal: 'Normal', fast: 'Fast' }
}

const WorkoutSetRow = ({ index, set, typesOfSet, exerciseId, onUpdateSet, onRequestDelete }) => {
  const addSetMutation = useAddSet()

  const [localSet, setLocalSet] = useState({
    weight: String(set.weight || ''),
    reps: String(set.reps || ''),
    tempo: String(set.tempo || ''),
    rest: String(set.rest || '')
  })

  useEffect(() => {
    setLocalSet({
      weight: String(set.weight || ''),
      reps: String(set.reps || ''),
      tempo: String(set.tempo || ''),
      rest: String(set.rest || '')
    })
  }, [set.weight, set.reps, set.tempo, set.rest])

  const hasChanges =
    localSet.weight !== String(set.weight || '') ||
    localSet.reps !== String(set.reps || '') ||
    localSet.tempo !== String(set.tempo || '') ||
    localSet.rest !== String(set.rest || '')

  const handleField = e => {
    const { name, value } = e.target
    setLocalSet(prev => ({ ...prev, [name]: String(value) }))
  }

  const handleCopySet = () => {
    addSetMutation.mutate({
      workout_exercise_id: exerciseId,
      weight: localSet.weight,
      reps: localSet.reps,
      tempo: localSet.tempo,
      rest: localSet.rest
    })
  }

  return (
    <Paper variant='outlined' sx={{ p: 1.5, borderRadius: 2 }}>
      <Grid container spacing={1.5} alignItems='center'>
        <Grid item xs={12} md={1}>
          <Chip size='small' label={`Set ${index + 1}`} sx={{ fontWeight: 700 }} />
        </Grid>

        <Grid item xs={6} sm={3} md={2}>
          <TextField
            size='small'
            fullWidth
            label='Weight'
            name='weight'
            disabled={typesOfSet.weight === 'bodyweight'}
            value={typesOfSet.weight === 'bodyweight' ? 'Bodyweight' : localSet.weight}
            onChange={handleField}
            InputProps={{
              endAdornment: INPUT_UNITS.weight[typesOfSet.weight] ? (
                <InputAdornment position='end'>
                  <Typography variant='caption' color='primary' fontWeight={700}>
                    {INPUT_UNITS.weight[typesOfSet.weight]}
                  </Typography>
                </InputAdornment>
              ) : null
            }}
          />
        </Grid>

        <Grid item xs={6} sm={3} md={2}>
          <TextField
            size='small'
            fullWidth
            label='Reps'
            name='reps'
            type={typesOfSet.reps === 'range' ? 'text' : 'number'}
            value={localSet.reps}
            onChange={handleField}
            InputProps={{
              endAdornment: INPUT_UNITS.reps[typesOfSet.reps] ? (
                <InputAdornment position='end'>
                  <Typography variant='caption' color='primary' fontWeight={700}>
                    {INPUT_UNITS.reps[typesOfSet.reps]}
                  </Typography>
                </InputAdornment>
              ) : null
            }}
          />
        </Grid>

        <Grid item xs={6} sm={3} md={2}>
          <TextField
            size='small'
            fullWidth
            label='Rest'
            name='rest'
            type='number'
            value={localSet.rest}
            onChange={handleField}
            InputProps={{
              endAdornment: INPUT_UNITS.rest[typesOfSet.rest] ? (
                <InputAdornment position='end'>
                  <Typography variant='caption' color='primary' fontWeight={700}>
                    {INPUT_UNITS.rest[typesOfSet.rest]}
                  </Typography>
                </InputAdornment>
              ) : null
            }}
          />
        </Grid>

        <Grid item xs={6} sm={3} md={2}>
          <TextField
            size='small'
            fullWidth
            label='Tempo'
            name='tempo'
            type='number'
            value={localSet.tempo}
            onChange={handleField}
            InputProps={{
              endAdornment: INPUT_UNITS.tempo[typesOfSet.tempo] ? (
                <InputAdornment position='end'>
                  <Typography variant='caption' color='primary' fontWeight={700}>
                    {INPUT_UNITS.tempo[typesOfSet.tempo]}
                  </Typography>
                </InputAdornment>
              ) : null
            }}
          />
        </Grid>

        <Grid item xs={12} md={3}>
          <Stack direction='row' spacing={1} justifyContent={{ xs: 'flex-end', md: 'flex-end' }}>
            <Button
              size='small'
              variant={hasChanges ? 'contained' : 'outlined'}
              disabled={!hasChanges}
              startIcon={<CheckRoundedIcon fontSize='small' />}
              onClick={() => onUpdateSet({ workout_set_id: set.id, ...localSet })}
            >
              Save
            </Button>
            <Tooltip title='Duplicate set'>
              <span>
                <IconButton
                  size='small'
                  color='primary'
                  onClick={handleCopySet}
                  disabled={addSetMutation.status === 'pending'}
                >
                  <ContentCopyRoundedIcon fontSize='small' />
                </IconButton>
              </span>
            </Tooltip>
            <Tooltip title='Delete set'>
              <IconButton size='small' color='error' onClick={() => onRequestDelete(set)}>
                <DeleteOutlineRoundedIcon fontSize='small' />
              </IconButton>
            </Tooltip>
          </Stack>
        </Grid>
      </Grid>
    </Paper>
  )
}

const WorkoutExerciseCard = ({
  exercise,
  workoutId,
  onRequestDeleteExercise,
  onRequestDeleteSet
}) => {
  const [expanded, setExpanded] = useState(true)
  const [showDetailModal, setShowDetailModal] = useState(false)
  const [newSet, setNewSet] = useState({ weight: '', reps: '', rest: '', tempo: '' })
  const [note, setNote] = useState(exercise.notes || '')
  const [isEditingNote, setIsEditingNote] = useState(false)
  const [typesOfSet, setTypesOfSet] = useState({
    weight: exercise.weight || '',
    reps: exercise.reps || '',
    rest: exercise.rest || '',
    tempo: exercise.tempo || ''
  })

  const addSetMutation = useAddSet()
  const updateExerciseMutation = useUpdateExcercise()
  const updateWorkoutNew = useUpdateWorkoutNew()

  useEffect(() => {
    setTypesOfSet({
      weight: exercise.weight || '',
      reps: exercise.reps || '',
      rest: exercise.rest || '',
      tempo: exercise.tempo || ''
    })
  }, [exercise.weight, exercise.reps, exercise.rest, exercise.tempo])

  useEffect(() => {
    setNote(exercise.notes || '')
  }, [exercise.notes])

  const sortedSets = useMemo(() => {
    return [...(exercise.Workout_Set || [])].sort((a, b) => a.id - b.id)
  }, [exercise.Workout_Set])

  const handleChangeUnitType = e => {
    const { name, value } = e.target
    setTypesOfSet(prev => ({ ...prev, [name]: value }))
    updateWorkoutNew.mutate(
      { [name]: value, excercise_id: exercise.id },
      {
        onError: () => {
          setTypesOfSet(prev => ({ ...prev, [name]: exercise[name] || '' }))
        }
      }
    )
  }

  const handleSaveNote = () => {
    setIsEditingNote(false)
    if ((exercise.notes || '') === note) return
    updateWorkoutNew.mutate({ excercise_id: exercise.id, notes: note })
  }

  const handleAddSet = e => {
    e.preventDefault()
    addSetMutation.mutate({ ...newSet, workout_id: workoutId, workout_exercise_id: exercise.id })
    setNewSet({ weight: '', reps: '', rest: '', tempo: '' })
  }

  const handleUpdateSet = data => {
    updateExerciseMutation.mutate({ ...data, excercise_id: exercise.id })
  }

  return (
    <Card variant='outlined' sx={{ borderRadius: 2.5 }}>
      <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
        {/* Header */}
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent='space-between'
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          gap={1.5}
        >
          <Stack direction='row' spacing={1.5} alignItems='center'>
            <ExerciseMotionPreview
              exercise={exercise.Exercise}
              width={52}
              height={52}
              compact
              borderRadius={1.5}
              onClick={() => setShowDetailModal(true)}
            />
            <Box>
              <Stack direction='row' spacing={1} alignItems='center' flexWrap='wrap'>
                <Typography variant='h6' fontWeight={700}>
                  {exercise.Exercise?.name}
                </Typography>
                <Chip size='small' label={`${sortedSets.length} sets`} variant='outlined' />
                {exercise.Exercise?.equipment && (
                  <Chip size='small' label={exercise.Exercise.equipment} color='primary' variant='outlined' />
                )}
              </Stack>
            </Box>
          </Stack>

          <Stack direction='row' spacing={1} alignItems='center'>
            <Button
              size='small'
              variant='outlined'
              startIcon={<InfoOutlinedIcon fontSize='small' />}
              onClick={() => setShowDetailModal(true)}
            >
              Guide
            </Button>
            <Tooltip title='Remove exercise'>
              <IconButton size='small' color='error' onClick={() => onRequestDeleteExercise(exercise)}>
                <DeleteOutlineRoundedIcon fontSize='small' />
              </IconButton>
            </Tooltip>
            <IconButton size='small' onClick={() => setExpanded(v => !v)}>
              {expanded ? <ExpandLessRoundedIcon /> : <ExpandMoreRoundedIcon />}
            </IconButton>
          </Stack>
        </Stack>

        <Collapse in={expanded}>
          <Box sx={{ mt: 2 }}>
            {/* Coaching Notes */}
            {isEditingNote ? (
              <TextField
                fullWidth
                multiline
                rows={2}
                size='small'
                label='Coaching Notes'
                value={note}
                onChange={e => setNote(e.target.value)}
                onBlur={handleSaveNote}
                autoFocus
                sx={{ mb: 2.5 }}
              />
            ) : (
              <Paper
                variant='outlined'
                onClick={() => setIsEditingNote(true)}
                sx={{
                  px: 2,
                  py: 1.25,
                  mb: 2.5,
                  borderStyle: 'dashed',
                  cursor: 'pointer',
                  bgcolor: 'action.hover'
                }}
              >
                <Typography variant='body2' color={note ? 'text.primary' : 'text.secondary'}>
                  {note || 'Click to add coaching cues or form notes...'}
                </Typography>
              </Paper>
            )}

            {/* Unit Config */}
            <Grid container spacing={1.5} sx={{ mb: 2 }}>
              <Grid item xs={6} sm={3}>
                <FormControl fullWidth size='small'>
                  <InputLabel>Weight Unit</InputLabel>
                  <Select label='Weight Unit' name='weight' value={typesOfSet.weight} onChange={handleChangeUnitType}>
                    <MenuItem value='kg'>Weight (kg)</MenuItem>
                    <MenuItem value='lbs'>Weight (lbs)</MenuItem>
                    <MenuItem value='bodyweight'>Bodyweight</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={6} sm={3}>
                <FormControl fullWidth size='small'>
                  <InputLabel>Reps Mode</InputLabel>
                  <Select label='Reps Mode' name='reps' value={typesOfSet.reps} onChange={handleChangeUnitType}>
                    <MenuItem value='range'>Range</MenuItem>
                    <MenuItem value='rpe'>RPE</MenuItem>
                    <MenuItem value='rm'>1RM%</MenuItem>
                    <MenuItem value='time'>Time</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={6} sm={3}>
                <FormControl fullWidth size='small'>
                  <InputLabel>Rest Unit</InputLabel>
                  <Select label='Rest Unit' name='rest' value={typesOfSet.rest} onChange={handleChangeUnitType}>
                    <MenuItem value='seconds'>Seconds</MenuItem>
                    <MenuItem value='minute'>Minutes</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={6} sm={3}>
                <FormControl fullWidth size='small'>
                  <InputLabel>Tempo</InputLabel>
                  <Select label='Tempo' name='tempo' value={typesOfSet.tempo} onChange={handleChangeUnitType}>
                    <MenuItem value='epcp'>EPCP</MenuItem>
                    <MenuItem value='normal'>Normal</MenuItem>
                    <MenuItem value='fast'>Fast</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>

            {/* Sets List */}
            {sortedSets.length > 0 ? (
              <Stack spacing={1.25} sx={{ mb: 2 }}>
                {sortedSets.map((set, idx) => (
                  <WorkoutSetRow
                    key={set.id}
                    index={idx}
                    set={set}
                    typesOfSet={typesOfSet}
                    exerciseId={exercise.id}
                    onUpdateSet={handleUpdateSet}
                    onRequestDelete={s => onRequestDeleteSet({ workoutId, setId: s.id })}
                  />
                ))}
              </Stack>
            ) : (
              <Alert severity='info' variant='outlined' sx={{ mb: 2 }}>
                No sets added yet. Use the row below to add your first set.
              </Alert>
            )}

            <Divider sx={{ my: 2 }} />

            {/* Add New Set Row */}
            <Box component='form' onSubmit={handleAddSet}>
              <Grid container spacing={1.5} alignItems='center'>
                <Grid item xs={6} sm={2.5}>
                  <TextField
                    size='small'
                    fullWidth
                    type='number'
                    label='Weight'
                    value={newSet.weight}
                    onChange={e => setNewSet(prev => ({ ...prev, weight: e.target.value }))}
                  />
                </Grid>
                <Grid item xs={6} sm={2.5}>
                  <TextField
                    size='small'
                    fullWidth
                    type='number'
                    label='Reps'
                    value={newSet.reps}
                    onChange={e => setNewSet(prev => ({ ...prev, reps: e.target.value }))}
                  />
                </Grid>
                <Grid item xs={6} sm={2.5}>
                  <TextField
                    size='small'
                    fullWidth
                    type='number'
                    label='Rest'
                    value={newSet.rest}
                    onChange={e => setNewSet(prev => ({ ...prev, rest: e.target.value }))}
                  />
                </Grid>
                <Grid item xs={6} sm={2.5}>
                  <TextField
                    size='small'
                    fullWidth
                    type='number'
                    label='Tempo'
                    value={newSet.tempo}
                    onChange={e => setNewSet(prev => ({ ...prev, tempo: e.target.value }))}
                  />
                </Grid>
                <Grid item xs={12} sm={2}>
                  <LoadingButton
                    type='submit'
                    variant='contained'
                    fullWidth
                    startIcon={<AddRoundedIcon />}
                    loading={addSetMutation.status === 'pending'}
                  >
                    Add Set
                  </LoadingButton>
                </Grid>
              </Grid>
            </Box>
          </Box>
        </Collapse>
      </CardContent>

      <Dialog open={showDetailModal} onClose={() => setShowDetailModal(false)} maxWidth='md' fullWidth>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 700 }}>
          {exercise.Exercise?.name}
          <IconButton size='small' onClick={() => setShowDetailModal(false)}>
            <CloseRoundedIcon fontSize='small' />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <ExerciseDetail exercise={exercise.Exercise} />
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button variant='contained' onClick={() => setShowDetailModal(false)}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Card>
  )
}

const WorkoutDetail = props => {
  const id = props.param
  const router = useRouter()
  const { data: workout, isLoading, error } = useGetWorkout(id)
  const addExerciseMutation = useAddExerciseToWorkout()
  const deleteExerciseMutation = useDeleteExerciseFromWorkout()
  const deleteSetMutation = useDeleteSet()

  const [searchInput, setSearchInput] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [openSearchDialog, setOpenSearchDialog] = useState(false)
  const [exerciseToDelete, setExerciseToDelete] = useState(null)
  const [setToDelete, setSetToDelete] = useState(null)

  const { data: searchResults = [], refetch: refetchExercises, isLoading: exerciseSearchLoading } = useSearchExercises(searchQuery || '')

  const debouncedSearch = useCallback(
    debounce(value => {
      setSearchQuery(value)
      if (value.trim()) refetchExercises(value)
    }, 350),
    [refetchExercises]
  )

  const handleSearchChange = value => {
    setSearchInput(value)
    debouncedSearch(value)
  }

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    )
  }

  if (error) {
    return <Alert severity='error'>Failed to load workout: {error.message}</Alert>
  }

  const exercises = workout?.Workout_Exercise || []

  return (
    <Box>
      <PageHeader
        title={workout?.title || 'Workout'}
        subtitle={workout?.description}
        onBack={() => router.push('/workout')}
        badge={<Chip size='small' color='primary' variant='outlined' label={`${exercises.length} exercises`} />}
        actions={
          <Button
            variant='contained'
            startIcon={<AddRoundedIcon />}
            onClick={() => setOpenSearchDialog(true)}
          >
            Add Exercise
          </Button>
        }
      />

      {exercises.length === 0 ? (
        <EmptyState
          icon={<FitnessCenterRoundedIcon fontSize='large' />}
          title='No exercises in this workout yet'
          description='Search the exercise library and add movements, sets, and rest intervals.'
          actionLabel='Add First Exercise'
          onAction={() => setOpenSearchDialog(true)}
        />
      ) : (
        <Stack spacing={2.5}>
          {exercises.map(exercise => (
            <WorkoutExerciseCard
              key={exercise.id}
              exercise={exercise}
              workoutId={id}
              onRequestDeleteExercise={ex => setExerciseToDelete(ex)}
              onRequestDeleteSet={payload => setSetToDelete(payload)}
            />
          ))}
        </Stack>
      )}

      {/* Exercise Picker Dialog */}
      <Dialog open={openSearchDialog} onClose={() => setOpenSearchDialog(false)} maxWidth='sm' fullWidth>
        <DialogTitle sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontWeight: 700 }}>
          Add Exercise
          <IconButton size='small' onClick={() => setOpenSearchDialog(false)}>
            <CloseRoundedIcon fontSize='small' />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          <TextField
            autoFocus
            fullWidth
            size='small'
            placeholder="Search by exercise name (e.g. 'Bench Press', 'Squat')..."
            value={searchInput}
            onChange={e => handleSearchChange(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position='start'>
                  <SearchRoundedIcon fontSize='small' color='action' />
                </InputAdornment>
              )
            }}
            sx={{ mb: 2 }}
          />

          {exerciseSearchLoading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
              <CircularProgress size={28} />
            </Box>
          ) : searchResults.length === 0 ? (
            <Typography variant='body2' color='text.secondary' sx={{ py: 4, textAlign: 'center' }}>
              {searchInput.trim() ? 'No exercises found. Try another keyword.' : 'Start typing to search the exercise library.'}
            </Typography>
          ) : (
            <List disablePadding sx={{ maxHeight: 360, overflow: 'auto' }}>
              {searchResults.map(exercise => (
                <ListItem
                  key={exercise.id}
                  divider
                  sx={{ gap: 1.5 }}
                  secondaryAction={
                    <Button
                      size='small'
                      variant='contained'
                      onClick={() => {
                        addExerciseMutation.mutate({ workout_id: id, exercise_id: exercise.id })
                        setOpenSearchDialog(false)
                      }}
                    >
                      Add
                    </Button>
                  }
                >
                  <ExerciseMotionPreview
                    exercise={exercise}
                    width={46}
                    height={46}
                    compact
                    borderRadius={1.5}
                  />
                  <ListItemText
                    primary={exercise.name}
                    secondary={[exercise.equipment, ...(exercise.primaryMuscles || [])].filter(Boolean).join(' • ')}
                  />
                </ListItem>
              ))}
            </List>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setOpenSearchDialog(false)} color='inherit'>
            Close
          </Button>
        </DialogActions>
      </Dialog>

      <ConfirmDialog
        open={Boolean(exerciseToDelete)}
        onClose={() => setExerciseToDelete(null)}
        onConfirm={() => {
          if (!exerciseToDelete) return
          deleteExerciseMutation.mutate(
            { workout_id: id, workout_exercise_id: exerciseToDelete.id },
            { onSuccess: () => setExerciseToDelete(null) }
          )
        }}
        title='Remove Exercise'
        description={`Remove "${exerciseToDelete?.Exercise?.name}" and its sets from this workout?`}
        confirmLabel='Remove'
        loading={deleteExerciseMutation.isLoading}
      />

      <ConfirmDialog
        open={Boolean(setToDelete)}
        onClose={() => setSetToDelete(null)}
        onConfirm={() => {
          if (!setToDelete) return
          deleteSetMutation.mutate(
            { workout_id: setToDelete.workoutId, workout_set_id: setToDelete.setId },
            { onSuccess: () => setSetToDelete(null) }
          )
        }}
        title='Delete Set'
        description='Are you sure you want to delete this set?'
        confirmLabel='Delete'
        loading={deleteSetMutation.isLoading}
      />
    </Box>
  )
}

export default WorkoutDetail
