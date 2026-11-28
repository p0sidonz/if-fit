import React, { useMemo, useState } from 'react'
import { useRouter } from 'next/router'
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Tooltip,
  Typography,
  alpha,
  useTheme
} from '@mui/material'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import AssignmentRoundedIcon from '@mui/icons-material/AssignmentRounded'
import ProgramCard from './components/ProgramCard'
import AssignDialog from './AssignDialog'
import PageHeader from '../components/PageHeader'
import SearchToolbar from '../components/SearchToolbar'
import ConfirmDialog from '../components/ConfirmDialog'
import EmptyState from '../components/EmptyState'
import FormModal from '../components/FormModal'
import usePackagesEvents from '../user/hooks/usePackagesEvents'
import {
  addNewProgram,
  assignUserToProgram,
  getAllUserAndTrainerList,
  getAssignedUserList,
  unassignUserFromProgram,
  useDeleteProgram,
  useGetProgramList,
  useSyncProgram,
  useUpdateProgram
} from './hooks/useProgram'

const EMPTY_PROGRAM = {
  title: '',
  description: '',
  type: 'beginner'
}

const PROGRAM_PRESETS = [
  {
    label: 'Hypertrophy',
    title: '8-Week Hypertrophy Builder',
    description: 'Progressive overload split focused on muscle growth.',
    type: 'intermediate'
  },
  {
    label: 'Beginner Foundation',
    title: '4-Week Beginner Foundation',
    description: 'Full-body movement mastery for new clients.',
    type: 'beginner'
  },
  {
    label: 'Strength Peak',
    title: '6-Week Strength Block',
    description: 'Heavy compound focus with structured deloads.',
    type: 'advanced'
  }
]

const ProgramList = () => {
  const theme = useTheme()
  const { isPackageExpired } = usePackagesEvents()
  const router = useRouter()
  const { data: programs = [], isLoading, error } = useGetProgramList()
  const { data: users = [] } = getAllUserAndTrainerList()
  const createProgram = addNewProgram()
  const updateProgram = useUpdateProgram()
  const deleteProgram = useDeleteProgram()
  const assignUser = assignUserToProgram()
  const unassignUser = unassignUserFromProgram()
  const syncProgram = useSyncProgram()

  const [searchQuery, setSearchQuery] = useState('')
  const [levelFilter, setLevelFilter] = useState('all')
  const [dialogMode, setDialogMode] = useState(null) // 'create' | 'edit' | null
  const [formState, setFormState] = useState(EMPTY_PROGRAM)
  const [currentProgram, setCurrentProgram] = useState(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [openAssignDialog, setOpenAssignDialog] = useState(false)
  const [selectedProgramId, setSelectedProgramId] = useState(null)

  const { data: assignedUsers = [] } = getAssignedUserList(selectedProgramId)

  const filteredPrograms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return (programs || []).filter(program => {
      const matchesSearch =
        !q ||
        (program.title || '').toLowerCase().includes(q) ||
        (program.description || '').toLowerCase().includes(q)
      const matchesLevel = levelFilter === 'all' || (program.type || 'beginner').toLowerCase() === levelFilter
      return matchesSearch && matchesLevel
    })
  }, [programs, searchQuery, levelFilter])

  const openCreate = () => {
    setCurrentProgram(null)
    setFormState(EMPTY_PROGRAM)
    setDialogMode('create')
  }

  const openEdit = program => {
    setCurrentProgram(program)
    setFormState({
      title: program.title || '',
      description: program.description || '',
      type: program.type || 'beginner'
    })
    setDialogMode('edit')
  }

  const handleSave = () => {
    if (dialogMode === 'edit' && currentProgram) {
      updateProgram.mutate(
        {
          program_id: currentProgram.id,
          title: formState.title,
          description: formState.description,
          type: formState.type
        },
        { onSuccess: () => setDialogMode(null) }
      )
    } else {
      createProgram.mutate(formState, {
        onSuccess: () => {
          setDialogMode(null)
          setFormState(EMPTY_PROGRAM)
        }
      })
    }
  }

  const handleConfirmDelete = () => {
    if (!currentProgram) return
    deleteProgram.mutate(currentProgram.id, {
      onSuccess: () => {
        setDeleteDialogOpen(false)
        setCurrentProgram(null)
      }
    })
  }

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    )
  }

  if (error) {
    return <Alert severity='error'>Failed to load programs: {error.message}</Alert>
  }

  return (
    <Box>
      <PageHeader
        title='Training Programs'
        subtitle='Structure multi-week workout schedules and assign them to your clients.'
        actions={
          <Tooltip title={isPackageExpired ? 'Package expired. Please renew to add new programs.' : ''}>
            <span>
              <Button
                variant='contained'
                startIcon={<AddRoundedIcon />}
                onClick={openCreate}
                disabled={isPackageExpired}
              >
                New Program
              </Button>
            </span>
          </Tooltip>
        }
      />

      <SearchToolbar
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder='Search training programs...'
        totalCount={filteredPrograms.length}
        countLabel={filteredPrograms.length === 1 ? 'program' : 'programs'}
        filters={
          <FormControl size='small' sx={{ minWidth: 150 }}>
            <InputLabel>Difficulty</InputLabel>
            <Select label='Difficulty' value={levelFilter} onChange={e => setLevelFilter(e.target.value)}>
              <MenuItem value='all'>All Levels</MenuItem>
              <MenuItem value='beginner'>Beginner</MenuItem>
              <MenuItem value='intermediate'>Intermediate</MenuItem>
              <MenuItem value='advanced'>Advanced</MenuItem>
            </Select>
          </FormControl>
        }
      />

      {filteredPrograms.length === 0 ? (
        <EmptyState
          icon={<AssignmentRoundedIcon fontSize='large' />}
          title={programs.length === 0 ? 'No training programs yet' : 'No matching programs'}
          description={
            programs.length === 0
              ? 'Create a structured multi-week program and map workouts to each day.'
              : 'Try adjusting your search or difficulty filter.'
          }
          actionLabel={programs.length === 0 && !isPackageExpired ? 'Create First Program' : undefined}
          onAction={programs.length === 0 && !isPackageExpired ? openCreate : undefined}
        />
      ) : (
        <Grid container spacing={3}>
          {filteredPrograms.map(program => (
            <Grid item xs={12} sm={6} lg={4} key={program.id}>
              <ProgramCard
                program={program}
                onEdit={openEdit}
                onDelete={p => {
                  setCurrentProgram(p)
                  setDeleteDialogOpen(true)
                }}
                handleNavigation={id => router.push(`/program/${id}`)}
                onAssignClick={id => {
                  setSelectedProgramId(id)
                  setOpenAssignDialog(true)
                }}
                disabled={isPackageExpired}
              />
            </Grid>
          ))}
        </Grid>
      )}

      <FormModal
        open={Boolean(dialogMode)}
        onClose={() => setDialogMode(null)}
        onSubmit={handleSave}
        loading={createProgram.isLoading || updateProgram.isLoading}
        submitDisabled={!formState.title?.trim()}
        submitLabel={dialogMode === 'edit' ? 'Save Changes' : 'Create Program'}
        title={dialogMode === 'edit' ? 'Edit Program' : 'New Training Program'}
        subtitle={
          dialogMode === 'edit'
            ? 'Update program title, description, and level'
            : 'Define your program overview — then schedule weeks & workouts'
        }
        icon={<AssignmentRoundedIcon fontSize='small' />}
      >
        <Stack spacing={2.5}>
          {dialogMode === 'create' && (
            <Box>
              <Typography variant='caption' color='text.secondary' fontWeight={600} display='block' mb={1}>
                QUICK TEMPLATES
              </Typography>
              <Stack direction='row' spacing={1} flexWrap='wrap' useFlexGap>
                {PROGRAM_PRESETS.map(preset => (
                  <Chip
                    key={preset.label}
                    label={preset.label}
                    size='small'
                    variant='outlined'
                    color='primary'
                    clickable
                    onClick={() =>
                      setFormState({ title: preset.title, description: preset.description, type: preset.type })
                    }
                  />
                ))}
              </Stack>
            </Box>
          )}

          <TextField
            autoFocus
            label='Program Name'
            placeholder='e.g., 8-Week Hypertrophy'
            fullWidth
            value={formState.title}
            onChange={e => setFormState(prev => ({ ...prev, title: e.target.value }))}
          />
          <TextField
            label='Description'
            placeholder='Goals, equipment needed, and target audience...'
            fullWidth
            multiline
            rows={3}
            value={formState.description}
            onChange={e => setFormState(prev => ({ ...prev, description: e.target.value }))}
          />

          <Box>
            <Typography variant='caption' color='text.secondary' fontWeight={600} display='block' mb={1}>
              DIFFICULTY LEVEL
            </Typography>
            <Grid container spacing={1.25}>
              {[
                { value: 'beginner', label: 'Beginner', color: theme.palette.success.main },
                { value: 'intermediate', label: 'Intermediate', color: theme.palette.warning.main },
                { value: 'advanced', label: 'Advanced', color: theme.palette.error.main }
              ].map(level => {
                const active = (formState.type || 'beginner') === level.value
                return (
                  <Grid item xs={4} key={level.value}>
                    <Paper
                      variant='outlined'
                      onClick={() => setFormState(prev => ({ ...prev, type: level.value }))}
                      sx={{
                        p: 1.25,
                        textAlign: 'center',
                        borderRadius: 2,
                        cursor: 'pointer',
                        borderWidth: active ? 2 : 1,
                        borderColor: active ? level.color : 'divider',
                        bgcolor: active ? alpha(level.color, 0.08) : 'background.paper',
                        transition: 'all 0.15s ease'
                      }}
                    >
                      <Typography variant='body2' fontWeight={active ? 700 : 500}>
                        {level.label}
                      </Typography>
                    </Paper>
                  </Grid>
                )
              })}
            </Grid>
          </Box>
        </Stack>
      </FormModal>

      <ConfirmDialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleConfirmDelete}
        title='Delete Program'
        description={`Are you sure you want to delete "${currentProgram?.title}"?`}
        confirmLabel='Delete'
        loading={deleteProgram.isLoading}
      />

      <AssignDialog
        name='Program'
        programId={selectedProgramId}
        open={openAssignDialog}
        onAssign={(program_id, assignedId) => assignUser.mutate({ program_id, assignedId })}
        onUnassign={assignedId => unassignUser.mutate(assignedId)}
        isLoading={assignUser.isLoading || unassignUser.isLoading}
        onClose={() => setOpenAssignDialog(false)}
        users={users}
        assignedUsers={assignedUsers}
        useSync={(id, sync) => syncProgram.mutate({ id, sync })}
        disabled={isPackageExpired}
      />
    </Box>
  )
}

export default ProgramList
