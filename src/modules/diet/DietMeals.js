import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { useRouter } from 'next/router'
import {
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
  Drawer,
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
  Tab,
  Tabs,
  TextField,
  Tooltip,
  Typography
} from '@mui/material'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded'
import SearchRoundedIcon from '@mui/icons-material/SearchRounded'
import EditOutlinedIcon from '@mui/icons-material/EditOutlined'
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded'
import BarChartRoundedIcon from '@mui/icons-material/BarChartRounded'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import LoadingButton from '@mui/lab/LoadingButton'
import debounce from 'lodash/debounce'
import { toast } from 'react-hot-toast'
import axios from '../../utils/axios'
import {
  useAddFoodToMeal,
  useCreateCustomFood,
  useCreateNewMeal,
  useDeleteFood,
  useDeleteMeal,
  useGetCustomFoods,
  useGetMealList,
  useSearchForFood,
  useUpdateMeal,
  useUpdateMealFood
} from './hooks/useDiet'
import EditFoodDialog from './EditFoodDialog'
import NutritionValueDisplay from './NutritionValueDisplay'
import MobileDietMeal from './MobileDietMeal'
import FoodChart from './components/FoodChart'
import FoodSummaryInfo from './components/FoodSummaryInfo'
import CustomFoodForm from './components/CustomFoodForm'
import PageHeader from '../components/PageHeader'
import ConfirmDialog from '../components/ConfirmDialog'
import EmptyState from '../components/EmptyState'
import FormModal from '../components/FormModal'
import RestaurantRoundedIcon from '@mui/icons-material/RestaurantRounded'

const getFoodMacros = food => {
  let servingValues
  if (food.is_custom) {
    servingValues = food.custom_serving
  } else if (food.serving_id?.includes('custom')) {
    servingValues = food.foodInfo?.servings?.serving?.[0]
  } else {
    servingValues = food.foodInfo?.servings?.serving?.find(
      serve => serve.serving_id === food.serving_id || serve.serving_id === JSON.stringify(food.serving_id)
    )
  }

  return {
    calories: Number(servingValues?.calories) || 0,
    protein: Number(servingValues?.protein) || 0,
    carbohydrate: Number(servingValues?.[food.is_custom ? 'carbs' : 'carbohydrate'] ?? servingValues?.carbohydrate) || 0,
    fat: Number(servingValues?.fat) || 0
  }
}

const MealCard = ({
  meal,
  onSelectForAddFood,
  onEditMeal,
  onDeleteMeal,
  handleEditFood,
  handleDeleteFoodModal
}) => {
  const [showChart, setShowChart] = useState(false)

  const totals = useMemo(() => {
    return (meal?.Diet_Meals_FoodList || []).reduce(
      (acc, food) => {
        const m = getFoodMacros(food)
        acc.calories += m.calories
        acc.protein += m.protein
        acc.carbohydrate += m.carbohydrate
        acc.fat += m.fat
        return acc
      },
      { calories: 0, protein: 0, carbohydrate: 0, fat: 0 }
    )
  }, [meal?.Diet_Meals_FoodList])

  return (
    <Card variant='outlined' sx={{ borderRadius: 2.5 }}>
      <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent='space-between'
          alignItems={{ xs: 'flex-start', sm: 'center' }}
          gap={1.5}
          mb={2}
        >
          <Box>
            <Typography variant='h6' fontWeight={700}>
              {meal.title}
            </Typography>
            {meal.description && (
              <Typography variant='body2' color='text.secondary'>
                {meal.description}
              </Typography>
            )}
          </Box>

          <Stack direction='row' spacing={1} alignItems='center' flexWrap='wrap'>
            <Tooltip title='Toggle macro chart'>
              <IconButton size='small' onClick={() => setShowChart(v => !v)} color={showChart ? 'primary' : 'default'}>
                <BarChartRoundedIcon fontSize='small' />
              </IconButton>
            </Tooltip>
            <Tooltip title='Edit meal'>
              <IconButton size='small' onClick={() => onEditMeal(meal)}>
                <EditOutlinedIcon fontSize='small' />
              </IconButton>
            </Tooltip>
            <Tooltip title='Delete meal'>
              <IconButton size='small' color='error' onClick={() => onDeleteMeal(meal)}>
                <DeleteOutlineRoundedIcon fontSize='small' />
              </IconButton>
            </Tooltip>
            <Button
              size='small'
              variant='contained'
              startIcon={<AddRoundedIcon />}
              onClick={() => onSelectForAddFood(meal)}
            >
              Add Food
            </Button>
          </Stack>
        </Stack>

        <Stack direction='row' spacing={1} flexWrap='wrap' useFlexGap sx={{ mb: 2 }}>
          <Chip size='small' color='error' variant='outlined' label={`${Math.round(totals.calories)} kcal`} />
          <Chip size='small' color='success' variant='outlined' label={`Protein: ${Math.round(totals.protein * 10) / 10}g`} />
          <Chip size='small' color='primary' variant='outlined' label={`Carbs: ${Math.round(totals.carbohydrate * 10) / 10}g`} />
          <Chip size='small' color='warning' variant='outlined' label={`Fat: ${Math.round(totals.fat * 10) / 10}g`} />
        </Stack>

        <Collapse in={showChart} unmountOnExit>
          <Box sx={{ mb: 2, p: 2, borderRadius: 2, bgcolor: 'action.hover' }}>
            <FoodChart mealData={meal.Diet_Meals_FoodList} />
          </Box>
        </Collapse>

        <MobileDietMeal
          meal={meal}
          data={meal.Diet_Meals_FoodList}
          handleEditFood={handleEditFood}
          handleDeleteFoodModal={handleDeleteFoodModal}
        />
      </CardContent>
    </Card>
  )
}

const DietMeals = props => {
  const router = useRouter()
  const [foodId, setFoodId] = useState(null)
  const [meals, setMeals] = useState([])
  const [mealModalMode, setMealModalMode] = useState(null) // 'create' | 'edit' | null
  const [mealForm, setMealForm] = useState({ title: '', description: '' })
  const [selectedMeal, setSelectedMeal] = useState(null)

  const [foodSearch, setFoodSearch] = useState('')
  const [selectedFood, setSelectedFood] = useState(null)
  const [servingData, setServingData] = useState({})
  const [selectedServing, setSelectedServing] = useState(null)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [drawerTab, setDrawerTab] = useState(0) // 0: Search | 1: My Custom | 2: Create Custom
  const [searchResults, setSearchResults] = useState([])

  const [openFoodEdit, setOpenFoodEdit] = useState(false)
  const [selectedServingForEdit, setSelectedServingForEdit] = useState(null)
  const [selectedMealDelete, setSelectedMealDelete] = useState(null)
  const [selectedFoodDelete, setSelectedFoodDelete] = useState(null)

  const [customFood, setCustomFood] = useState({
    name: '',
    protein: '',
    carbs: '',
    fat: '',
    fiber: '',
    calories: '',
    serving_description: ''
  })

  const { data: mealList, isLoading, refetch } = useGetMealList(props.param)
  const { data: customFoods = [], isLoading: isLoadingCustomFoods } = useGetCustomFoods()
  const fetchTheFood = useSearchForFood(foodSearch)

  const { mutateAsync: createNewMeal, isLoading: newMealLoading } = useCreateNewMeal()
  const { mutateAsync: updateMeals, isLoading: updateMealLoading } = useUpdateMeal()
  const { mutateAsync: deleteMeal, isLoading: deleteMealLoading } = useDeleteMeal()
  const { mutateAsync: addFoodToMeal } = useAddFoodToMeal()
  const { mutateAsync: updateMealFood } = useUpdateMealFood()
  const { mutateAsync: deleteFood, isLoading: deleteFoodLoading } = useDeleteFood()
  const createCustomFood = useCreateCustomFood()

  useEffect(() => {
    if (props.param) refetch()
  }, [props.param, refetch])

  useEffect(() => {
    if (!isLoading && mealList) {
      setMeals(mealList)
    }
  }, [mealList, isLoading])

  const dailyTotals = useMemo(() => {
    return (meals || []).reduce(
      (acc, meal) => {
        ;(meal?.Diet_Meals_FoodList || []).forEach(food => {
          const m = getFoodMacros(food)
          acc.calories += m.calories
          acc.protein += m.protein
          acc.carbs += m.carbohydrate
          acc.fat += m.fat
        })
        return acc
      },
      { calories: 0, protein: 0, carbs: 0, fat: 0 }
    )
  }, [meals])

  const handleSaveMeal = async () => {
    try {
      if (mealModalMode === 'edit' && selectedMeal) {
        await updateMeals({
          meal_id: selectedMeal.id,
          title: mealForm.title,
          description: mealForm.description
        })
      } else {
        await createNewMeal({
          ...mealForm,
          diet_id: props.param
        })
      }
      setMealModalMode(null)
      setMealForm({ title: '', description: '' })
    } catch (error) {
      console.error('Error saving meal:', error)
    }
  }

  const handleDeleteMeal = async () => {
    if (!selectedMealDelete) return
    try {
      await deleteMeal({ meal_id: selectedMealDelete.id })
      setSelectedMealDelete(null)
    } catch (error) {
      console.error('Error deleting meal:', error)
    }
  }

  const handleDeleteFoodFromMeal = async () => {
    if (!selectedFoodDelete) return
    try {
      await deleteFood(selectedFoodDelete)
      setSelectedFoodDelete(null)
    } catch (error) {
      console.error('Error deleting food:', error)
    }
  }

  const handleEditFood = (food, activeServings) => {
    setSelectedFood(food)
    setSelectedServingForEdit(activeServings)
    setOpenFoodEdit(true)
  }

  const handleSaveEditServing = async data => {
    setOpenFoodEdit(false)
    try {
      await updateMealFood({
        meal_id: selectedFood.id,
        is_custom: true,
        custom_serving: data
      })
    } catch (error) {
      console.error('Error updating food serving:', error)
    }
  }

  const fetchFood = async query => {
    try {
      const result = await fetchTheFood.refetch(query)
      setSearchResults(result?.data || [])
    } catch (error) {
      console.error('Error searching for food:', error)
    }
  }

  const debouncedFetchFood = useCallback(
    debounce(query => {
      if (query.trim().length >= 3) {
        fetchFood(query)
      } else {
        setSearchResults([])
      }
    }, 450),
    []
  )

  const handleSearchFood = value => {
    setFoodSearch(value)
    debouncedFetchFood(value)
  }

  const handleSelectFoodResult = async newFoodId => {
    setFoodId(newFoodId)
    try {
      const result = await axios.get(`misc/food-id/${newFoodId}`)
      const data = result?.data?.data || {}
      setServingData(data)
      setSelectedServing(data?.servings?.serving?.[0] || null)
    } catch (error) {
      toast.error(`${error.message} ${error.response?.data?.message || ''}`)
    }
  }

  const handleCloseDrawer = () => {
    setSelectedFood(null)
    setFoodId(null)
    setSelectedServing(null)
    setServingData({})
    setSearchResults([])
    setFoodSearch('')
    setDrawerOpen(false)
  }

  const handleChangeServing = async newServing => {
    if (!selectedMeal || !selectedServing) return
    try {
      await addFoodToMeal({
        meal_id: selectedMeal.id,
        food_id: foodId,
        serving_id: selectedServing.serving_id,
        is_custom: true,
        custom_serving: newServing
      })
      handleCloseDrawer()
    } catch (error) {
      console.error('Error adding food to meal:', error)
    }
  }

  const handleAddCustomFood = async () => {
    try {
      const customServing = {
        fat: customFood.fat || '0.00',
        sugar: '0.00',
        sodium: '0',
        protein: customFood.protein || '0.00',
        calories: customFood.calories || '0',
        serving_id: `custom-${Date.now()}`,
        cholesterol: '0',
        carbohydrate: customFood.carbs || '0.00',
        saturated_fat: '0.000',
        number_of_units: '1.000',
        metric_serving_unit: 'g',
        serving_description: customFood.serving_description || '100g serving',
        metric_serving_amount: '100.000',
        measurement_description: 'serving',
        fiber: customFood.fiber || '0.00'
      }

      const result = await createCustomFood.mutateAsync({
        name: customFood.name,
        serving: customServing
      })

      setFoodId(result.food_id)
      setServingData({
        food_id: result.food_id,
        food_name: customFood.name,
        food_description: 'Custom food',
        servings: { serving: [result.serving] }
      })
      setSelectedServing(result.serving)
      setCustomFood({
        name: '',
        protein: '',
        carbs: '',
        fat: '',
        fiber: '',
        calories: '',
        serving_description: ''
      })
    } catch (error) {
      console.error('Error creating custom food:', error)
    }
  }

  const handleAddCustomFoodToMeal = async food => {
    if (!selectedMeal) return
    try {
      await addFoodToMeal({
        meal_id: selectedMeal.id,
        food_id: food.source_id,
        custom_serving: food.servings.serving[0],
        serving_id: food.servings.serving[0].serving_id,
        is_custom: true
      })
      handleCloseDrawer()
    } catch (error) {
      console.error('Error adding custom food to meal:', error)
    }
  }

  return (
    <Box>
      <PageHeader
        title='Meal Builder'
        subtitle='Organize daily meals, search foods, and adjust serving macros.'
        onBack={() => router.push('/diet')}
        actions={
          <Button
            variant='contained'
            startIcon={<AddRoundedIcon />}
            onClick={() => {
              setSelectedMeal(null)
              setMealForm({ title: '', description: '' })
              setMealModalMode('create')
            }}
          >
            Add Meal
          </Button>
        }
      />

      {/* Quick Daily Summary Strip */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        {[
          { label: 'Meals', value: meals.length },
          { label: 'Total Calories', value: `${Math.round(dailyTotals.calories)} kcal` },
          { label: 'Total Protein', value: `${Math.round(dailyTotals.protein)}g` },
          { label: 'Carbs / Fat', value: `${Math.round(dailyTotals.carbs)}g / ${Math.round(dailyTotals.fat)}g` }
        ].map(stat => (
          <Grid item xs={6} sm={3} key={stat.label}>
            <Paper variant='outlined' sx={{ p: 2, borderRadius: 2 }}>
              <Typography variant='caption' color='text.secondary'>
                {stat.label}
              </Typography>
              <Typography variant='h6' fontWeight={700}>
                {stat.value}
              </Typography>
            </Paper>
          </Grid>
        ))}
      </Grid>

      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 8 }}>
          <CircularProgress />
        </Box>
      ) : meals.length === 0 ? (
        <EmptyState
          title='No meals in this diet plan yet'
          description='Add Breakfast, Lunch, Dinner, or Snacks and populate each meal with foods.'
          actionLabel='Add First Meal'
          onAction={() => {
            setMealForm({ title: '', description: '' })
            setMealModalMode('create')
          }}
        />
      ) : (
        <Stack spacing={2.5}>
          {meals.map(meal => (
            <MealCard
              key={meal.id}
              meal={meal}
              onSelectForAddFood={m => {
                setSelectedMeal(m)
                setDrawerTab(0)
                setDrawerOpen(true)
              }}
              onEditMeal={m => {
                setSelectedMeal(m)
                setMealForm({ title: m.title, description: m.description || '' })
                setMealModalMode('edit')
              }}
              onDeleteMeal={m => setSelectedMealDelete(m)}
              handleEditFood={handleEditFood}
              handleDeleteFoodModal={food => setSelectedFoodDelete(food)}
            />
          ))}
        </Stack>
      )}

      {meals.length > 0 && (
        <Card variant='outlined' sx={{ mt: 3, borderRadius: 2.5 }}>
          <CardContent sx={{ p: 3 }}>
            <FoodSummaryInfo mealsData={meals} />
          </CardContent>
        </Card>
      )}

      {/* Food Selector Drawer */}
      <Drawer
        anchor='right'
        open={drawerOpen}
        onClose={handleCloseDrawer}
        PaperProps={{ sx: { width: { xs: '100%', sm: 480 }, p: 3 } }}
      >
        <Stack direction='row' justifyContent='space-between' alignItems='center' mb={2}>
          <Box>
            <Typography variant='h6' fontWeight={700}>
              Add Food {selectedMeal ? `to ${selectedMeal.title}` : ''}
            </Typography>
            <Typography variant='caption' color='text.secondary'>
              Search database or pick a custom food
            </Typography>
          </Box>
          <IconButton onClick={handleCloseDrawer} size='small'>
            <CloseRoundedIcon fontSize='small' />
          </IconButton>
        </Stack>

        <Divider sx={{ mb: 2 }} />

        {foodId ? (
          <Box>
            <Button
              size='small'
              startIcon={<ArrowBackRoundedIcon />}
              onClick={() => {
                setSelectedServing(null)
                setFoodId(null)
                setSelectedFood(null)
              }}
              sx={{ mb: 2 }}
            >
              Back to Search
            </Button>

            <Typography variant='h6' fontWeight={700} gutterBottom>
              {servingData.food_name}
            </Typography>

            <FormControl fullWidth size='small' sx={{ mb: 2 }}>
              <InputLabel>Serving Size</InputLabel>
              <Select
                label='Serving Size'
                value={selectedServing?.serving_id || ''}
                onChange={e => {
                  const found = servingData?.servings?.serving?.find(s => s.serving_id === e.target.value)
                  setSelectedServing(found || null)
                }}
              >
                {servingData?.servings?.serving?.map(serving => (
                  <MenuItem key={serving.serving_id} value={serving.serving_id}>
                    {serving.serving_description}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            {selectedServing && (
              <NutritionValueDisplay
                changeServing={handleChangeServing}
                data={selectedServing}
                otherData={servingData}
                showOtherData={true}
                hideSlider={false}
                title='Add to Meal'
              />
            )}
          </Box>
        ) : (
          <>
            <Tabs value={drawerTab} onChange={(_, v) => setDrawerTab(v)} sx={{ mb: 2 }}>
              <Tab label='Search Foods' />
              <Tab label='My Custom Foods' />
              <Tab label='Create New' />
            </Tabs>

            {drawerTab === 0 && (
              <Box>
                <TextField
                  autoFocus
                  fullWidth
                  size='small'
                  placeholder='Type at least 3 characters (e.g. Chicken, Oats)...'
                  value={foodSearch}
                  onChange={e => handleSearchFood(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position='start'>
                        <SearchRoundedIcon fontSize='small' />
                      </InputAdornment>
                    )
                  }}
                />
                <List sx={{ mt: 1.5, maxHeight: '65vh', overflow: 'auto' }}>
                  {fetchTheFood.isLoading ? (
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 2 }}>
                      <CircularProgress size={20} />
                      <Typography variant='body2'>Searching foods...</Typography>
                    </Box>
                  ) : searchResults.length === 0 ? (
                    <Typography variant='body2' color='text.secondary' sx={{ p: 2, textAlign: 'center' }}>
                      {foodSearch.trim().length < 3 ? 'Enter at least 3 letters to search.' : 'No matching foods found.'}
                    </Typography>
                  ) : (
                    searchResults.map(food => (
                      <ListItem
                        button
                        key={food.food_id}
                        onClick={() => handleSelectFoodResult(food.food_id)}
                        sx={{ borderRadius: 1.5, mb: 0.5 }}
                      >
                        <ListItemText primary={food.food_name} secondary={food.food_description} />
                      </ListItem>
                    ))
                  )}
                </List>
              </Box>
            )}

            {drawerTab === 1 && (
              <List sx={{ maxHeight: '65vh', overflow: 'auto' }}>
                {isLoadingCustomFoods ? (
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 2 }}>
                    <CircularProgress size={20} />
                    <Typography variant='body2'>Loading custom foods...</Typography>
                  </Box>
                ) : !customFoods || customFoods.length === 0 ? (
                  <Typography variant='body2' color='text.secondary' sx={{ p: 2, textAlign: 'center' }}>
                    No custom foods yet. Create one in the &ldquo;Create New&rdquo; tab.
                  </Typography>
                ) : (
                  customFoods.map(food => {
                    const servingValues = food.servings?.serving?.[0] || {}
                    return (
                      <ListItem
                        key={food.id}
                        secondaryAction={
                          <Button variant='contained' size='small' onClick={() => handleAddCustomFoodToMeal(food)}>
                            Add
                          </Button>
                        }
                      >
                        <ListItemText
                          primary={food.food_name}
                          secondary={`${servingValues.calories || 0} kcal | P:${servingValues.protein || 0}g | C:${servingValues.carbohydrate || 0}g | F:${servingValues.fat || 0}g`}
                        />
                      </ListItem>
                    )
                  })
                )}
              </List>
            )}

            {drawerTab === 2 && (
              <CustomFoodForm
                customFood={customFood}
                setCustomFood={setCustomFood}
                onSubmit={handleAddCustomFood}
                isLoading={createCustomFood.isLoading}
              />
            )}
          </>
        )}
      </Drawer>

      {/* Unified Create/Edit Meal Modal */}
      <FormModal
        open={Boolean(mealModalMode)}
        onClose={() => setMealModalMode(null)}
        onSubmit={handleSaveMeal}
        loading={newMealLoading || updateMealLoading}
        submitDisabled={!mealForm.title?.trim()}
        submitLabel={mealModalMode === 'edit' ? 'Save Changes' : 'Add Meal'}
        title={mealModalMode === 'edit' ? 'Edit Meal' : 'Add Meal'}
        subtitle='Organize foods into named meal slots for this diet plan'
        icon={<RestaurantRoundedIcon fontSize='small' />}
        maxWidth='xs'
      >
        <Stack spacing={2}>
          {mealModalMode === 'create' && (
            <Box>
              <Typography variant='caption' color='text.secondary' fontWeight={600} display='block' mb={1}>
                QUICK PRESETS
              </Typography>
              <Stack direction='row' spacing={1} flexWrap='wrap' useFlexGap>
                {['Breakfast', 'Lunch', 'Snack', 'Pre-Workout', 'Dinner'].map(label => (
                  <Chip
                    key={label}
                    label={label}
                    size='small'
                    variant={mealForm.title === label ? 'filled' : 'outlined'}
                    color='primary'
                    clickable
                    onClick={() => setMealForm(prev => ({ ...prev, title: label }))}
                  />
                ))}
              </Stack>
            </Box>
          )}
          <TextField
            autoFocus
            label='Meal Title'
            placeholder='e.g., Breakfast, Post-Workout'
            value={mealForm.title}
            onChange={e => setMealForm(prev => ({ ...prev, title: e.target.value }))}
            fullWidth
          />
          <TextField
            label='Notes / Timing'
            placeholder='Optional timing or prep instructions...'
            value={mealForm.description}
            onChange={e => setMealForm(prev => ({ ...prev, description: e.target.value }))}
            fullWidth
            multiline
            rows={2}
          />
        </Stack>
      </FormModal>

      <ConfirmDialog
        open={Boolean(selectedMealDelete)}
        onClose={() => setSelectedMealDelete(null)}
        onConfirm={handleDeleteMeal}
        title='Delete Meal'
        description={`Are you sure you want to delete "${selectedMealDelete?.title}"? All foods inside this meal will also be removed.`}
        confirmLabel='Delete'
        loading={deleteMealLoading}
      />

      <ConfirmDialog
        open={Boolean(selectedFoodDelete)}
        onClose={() => setSelectedFoodDelete(null)}
        onConfirm={handleDeleteFoodFromMeal}
        title='Remove Food'
        description={`Remove "${selectedFoodDelete?.foodInfo?.food_name}" from this meal?`}
        confirmLabel='Remove'
        loading={deleteFoodLoading}
      />

      <EditFoodDialog
        openFoodEdit={openFoodEdit}
        setOpenFoodEdit={setOpenFoodEdit}
        selectedFood={selectedFood}
        selectedServing={selectedServingForEdit}
        setselectedServingdForEdit={setSelectedServingForEdit}
        handleSaveEditServing={handleSaveEditServing}
      />
    </Box>
  )
}

export default DietMeals
