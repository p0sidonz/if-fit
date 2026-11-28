import React, { useMemo, useState } from 'react'
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  FormControl,
  Grid,
  InputLabel,
  MenuItem,
  Select,
  TextField,
  Tooltip
} from '@mui/material'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import RestaurantMenuRoundedIcon from '@mui/icons-material/RestaurantMenuRounded'
import DietCard from './components/DietCard'
import DietFormDialog from './components/DietFormDialog'
import AssignDialog from '../program/AssignDialog'
import PageHeader from '../components/PageHeader'
import SearchToolbar from '../components/SearchToolbar'
import ConfirmDialog from '../components/ConfirmDialog'
import EmptyState from '../components/EmptyState'
import usePackagesEvents from '../user/hooks/usePackagesEvents'
import {
  assignUserToDiet,
  getAllUserAndTrainerList,
  getAssignedUserList,
  unassignUserFromDiet,
  useCreatNewDiet,
  useDeleteDiet,
  useGetDietList,
  useSyncDiet,
  useUpdateDiet
} from './hooks/useDiet'

const EMPTY_DIET = {
  title: '',
  description: '',
  type: 'veg',
  is_macro_set: false,
  macro_type: '',
  target_calories: '',
  target_protein: '',
  target_carbs: '',
  target_fat: '',
  target_fibre: ''
}

const DietList = () => {
  const { isPackageExpired } = usePackagesEvents()
  const { data: diets = [], isLoading, error } = useGetDietList()
  const { data: users = [] } = getAllUserAndTrainerList()
  const createDiet = useCreatNewDiet()
  const updateDiet = useUpdateDiet()
  const deleteDiet = useDeleteDiet()
  const assignUser = assignUserToDiet()
  const unassignUser = unassignUserFromDiet()
  const syncDiet = useSyncDiet()

  const [searchQuery, setSearchQuery] = useState('')
  const [typeFilter, setTypeFilter] = useState('all')
  const [calorieFilterType, setCalorieFilterType] = useState('')
  const [calorieFilterValue, setCalorieFilterValue] = useState('')

  const [dialogMode, setDialogMode] = useState(null) // 'create' | 'edit' | null
  const [formState, setFormState] = useState(EMPTY_DIET)
  const [currentDiet, setCurrentDiet] = useState(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [selectedDietId, setSelectedDietId] = useState(null)
  const [openAssignDialog, setOpenAssignDialog] = useState(false)

  const { data: assignedUsers = [] } = getAssignedUserList(selectedDietId)

  const filteredDiets = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const calThreshold = parseInt(calorieFilterValue, 10)

    return (diets || []).filter(diet => {
      const matchesSearch =
        !q ||
        (diet.title || '').toLowerCase().includes(q) ||
        (diet.description || '').toLowerCase().includes(q)

      const matchesType = typeFilter === 'all' || diet.type === typeFilter

      const targetCal = Number(diet.target_calories || 0)
      const matchesCalories =
        !calorieFilterType ||
        Number.isNaN(calThreshold) ||
        (calorieFilterType === 'greater' && targetCal >= calThreshold) ||
        (calorieFilterType === 'less' && targetCal <= calThreshold)

      return matchesSearch && matchesType && matchesCalories
    })
  }, [diets, searchQuery, typeFilter, calorieFilterType, calorieFilterValue])

  const openCreateDialog = () => {
    setCurrentDiet(null)
    setFormState(EMPTY_DIET)
    setDialogMode('create')
  }

  const openEditDialog = diet => {
    setCurrentDiet(diet)
    setFormState({
      ...EMPTY_DIET,
      ...diet,
      target_calories: diet.target_calories ?? '',
      target_protein: diet.target_protein ?? '',
      target_carbs: diet.target_carbs ?? '',
      target_fat: diet.target_fat ?? '',
      target_fibre: diet.target_fibre ?? ''
    })
    setDialogMode('edit')
  }

  const handleSaveDiet = () => {
    const payload = {
      ...formState,
      target_calories: parseInt(formState.target_calories, 10) || 0,
      target_protein: parseInt(formState.target_protein, 10) || 0,
      target_carbs: parseInt(formState.target_carbs, 10) || 0,
      target_fat: parseInt(formState.target_fat, 10) || 0,
      target_fibre: parseInt(formState.target_fibre, 10) || 0
    }

    if (dialogMode === 'edit' && currentDiet) {
      updateDiet.mutate(
        { ...payload, diet_id: currentDiet.id },
        { onSuccess: () => setDialogMode(null) }
      )
    } else {
      createDiet.mutate(payload, {
        onSuccess: () => {
          setDialogMode(null)
          setFormState(EMPTY_DIET)
        }
      })
    }
  }

  const handleConfirmDelete = () => {
    if (!currentDiet) return
    deleteDiet.mutate(currentDiet.id, {
      onSuccess: () => {
        setDeleteDialogOpen(false)
        setCurrentDiet(null)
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
    return <Alert severity='error'>Failed to load diets: {error.message}</Alert>
  }

  return (
    <Box>
      <PageHeader
        title='Diet Plans'
        subtitle='Create reusable meal plans, set macro targets, and assign them to clients.'
        actions={
          <Tooltip title={isPackageExpired ? 'Package expired. Renew to add new diets.' : ''}>
            <span>
              <Button
                variant='contained'
                startIcon={<AddRoundedIcon />}
                onClick={openCreateDialog}
                disabled={isPackageExpired}
              >
                New Diet Plan
              </Button>
            </span>
          </Tooltip>
        }
      />

      <SearchToolbar
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder='Search diet plans by name or description...'
        totalCount={filteredDiets.length}
        countLabel={filteredDiets.length === 1 ? 'plan' : 'plans'}
        filters={
          <>
            <FormControl size='small' sx={{ minWidth: 130 }}>
              <InputLabel>Diet Type</InputLabel>
              <Select label='Diet Type' value={typeFilter} onChange={e => setTypeFilter(e.target.value)}>
                <MenuItem value='all'>All Types</MenuItem>
                <MenuItem value='veg'>Veg</MenuItem>
                <MenuItem value='non-veg'>Non-Veg</MenuItem>
              </Select>
            </FormControl>

            <FormControl size='small' sx={{ minWidth: 140 }}>
              <InputLabel>Calories</InputLabel>
              <Select
                label='Calories'
                value={calorieFilterType}
                onChange={e => setCalorieFilterType(e.target.value)}
              >
                <MenuItem value=''>Any</MenuItem>
                <MenuItem value='greater'>Min kcal</MenuItem>
                <MenuItem value='less'>Max kcal</MenuItem>
              </Select>
            </FormControl>

            {calorieFilterType && (
              <TextField
                size='small'
                type='number'
                label='kcal'
                value={calorieFilterValue}
                onChange={e => setCalorieFilterValue(e.target.value)}
                sx={{ width: 110 }}
              />
            )}
          </>
        }
      />

      {filteredDiets.length === 0 ? (
        <EmptyState
          icon={<RestaurantMenuRoundedIcon fontSize='large' />}
          title={diets.length === 0 ? 'No diet plans yet' : 'No matching diet plans'}
          description={
            diets.length === 0
              ? 'Create your first diet plan with meals, servings, and macro targets to assign to clients.'
              : 'Try adjusting your search query or calorie filters.'
          }
          actionLabel={diets.length === 0 && !isPackageExpired ? 'Create First Diet Plan' : undefined}
          onAction={diets.length === 0 && !isPackageExpired ? openCreateDialog : undefined}
        />
      ) : (
        <Grid container spacing={3}>
          {filteredDiets.map(diet => (
            <Grid item xs={12} sm={6} lg={4} key={diet.id}>
              <DietCard
                diet={diet}
                onEdit={openEditDialog}
                onDelete={d => {
                  setCurrentDiet(d)
                  setDeleteDialogOpen(true)
                }}
                onAssignClick={id => {
                  setSelectedDietId(id)
                  setOpenAssignDialog(true)
                }}
                disabled={isPackageExpired}
              />
            </Grid>
          ))}
        </Grid>
      )}

      <DietFormDialog
        open={Boolean(dialogMode)}
        onClose={() => setDialogMode(null)}
        mode={dialogMode || 'create'}
        formState={formState}
        setFormState={setFormState}
        onSubmit={handleSaveDiet}
        loading={createDiet.isLoading || updateDiet.isLoading}
      />

      <ConfirmDialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleConfirmDelete}
        title='Delete Diet Plan'
        description={`Are you sure you want to delete "${currentDiet?.title}"? All meals in this diet will be removed.`}
        confirmLabel='Delete'
        loading={deleteDiet.isLoading}
      />

      <AssignDialog
        name='Diet'
        programId={selectedDietId}
        isLoading={assignUser.status === 'pending' || unassignUser.status === 'pending'}
        open={openAssignDialog}
        onAssign={(diet_id, assignedId) => assignUser.mutate({ diet_id, assignedId })}
        onUnassign={assignedId => unassignUser.mutate(assignedId)}
        onClose={() => setOpenAssignDialog(false)}
        users={users}
        assignedUsers={assignedUsers}
        useSync={(id, sync) => syncDiet.mutate({ id, sync })}
        disabled={isPackageExpired}
      />
    </Box>
  )
}

export default DietList
