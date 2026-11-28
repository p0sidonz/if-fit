import React, { useState } from 'react'
import {
  Alert,
  Box,
  Button,
  Chip,
  Collapse,
  FormControl,
  Grid,
  InputAdornment,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Typography,
  alpha,
  useTheme
} from '@mui/material'
import RestaurantMenuRoundedIcon from '@mui/icons-material/RestaurantMenuRounded'
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded'
import ExpandLessRoundedIcon from '@mui/icons-material/ExpandLessRounded'
import SpaRoundedIcon from '@mui/icons-material/SpaRounded'
import SetMealRoundedIcon from '@mui/icons-material/SetMealRounded'
import FormModal from 'src/modules/components/FormModal'

const DIET_PRESETS = [
  {
    label: 'Fat Loss (1800 kcal)',
    title: 'Lean Fat Loss Plan',
    description: 'High-protein calorie deficit plan designed for steady fat loss.',
    macro_type: 'gram',
    target_calories: 1800,
    target_protein: 150,
    target_carbs: 165,
    target_fat: 60,
    target_fibre: 30
  },
  {
    label: 'Muscle Gain (2800 kcal)',
    title: 'Lean Bulk Plan',
    description: 'Balanced calorie surplus with high protein and complex carbs.',
    macro_type: 'gram',
    target_calories: 2800,
    target_protein: 190,
    target_carbs: 340,
    target_fat: 75,
    target_fibre: 35
  },
  {
    label: 'Maintenance (2200 kcal)',
    title: 'Balanced Maintenance',
    description: 'Sustainable everyday nutrition plan for energy and recovery.',
    macro_type: 'gram',
    target_calories: 2200,
    target_protein: 150,
    target_carbs: 240,
    target_fat: 70,
    target_fibre: 30
  }
]

const DietFormDialog = ({ open, onClose, mode = 'create', formState, setFormState, onSubmit, loading = false }) => {
  const theme = useTheme()
  const [showTargets, setShowTargets] = useState(mode === 'edit')

  const calculateCalories = (protein, carbs, fat) =>
    (Number(protein) || 0) * 4 + (Number(carbs) || 0) * 4 + (Number(fat) || 0) * 9

  const macroWarning = (() => {
    if (formState.macro_type === 'percentage') {
      const total =
        (Number(formState.target_protein) || 0) +
        (Number(formState.target_carbs) || 0) +
        (Number(formState.target_fat) || 0)
      if (total > 100) return `Total macro percentage is ${total}% (exceeds 100%).`
    } else if (formState.macro_type === 'gram' && Number(formState.target_calories) > 0) {
      const calculated = calculateCalories(formState.target_protein, formState.target_carbs, formState.target_fat)
      const target = Number(formState.target_calories)
      if (calculated !== target) {
        return calculated > target
          ? `Macro calories (${calculated}) exceed target by ${calculated - target} kcal.`
          : `Macro calories (${calculated}) are ${target - calculated} kcal below target.`
      }
    }
    return null
  })()

  const handleField = field => e => {
    setFormState(prev => ({ ...prev, [field]: e.target.value }))
  }

  const applyPreset = preset => {
    setFormState(prev => ({
      ...prev,
      title: preset.title,
      description: preset.description,
      macro_type: preset.macro_type,
      target_calories: preset.target_calories,
      target_protein: preset.target_protein,
      target_carbs: preset.target_carbs,
      target_fat: preset.target_fat,
      target_fibre: preset.target_fibre
    }))
    setShowTargets(true)
  }

  return (
    <FormModal
      open={open}
      onClose={onClose}
      onSubmit={onSubmit}
      loading={loading}
      submitDisabled={!formState.title?.trim()}
      submitLabel={mode === 'edit' ? 'Save Changes' : 'Create Diet Plan'}
      title={mode === 'edit' ? 'Edit Diet Plan' : 'New Diet Plan'}
      subtitle={
        mode === 'edit'
          ? 'Update plan details and daily macro targets'
          : 'Set up a diet template — you can add meals right after'
      }
      icon={<RestaurantMenuRoundedIcon fontSize='small' />}
    >
      <Stack spacing={2.5}>
        {mode === 'create' && (
          <Box>
            <Typography variant='caption' color='text.secondary' fontWeight={600} display='block' mb={1}>
              QUICK TEMPLATES
            </Typography>
            <Stack direction='row' spacing={1} flexWrap='wrap' useFlexGap>
              {DIET_PRESETS.map(preset => (
                <Chip
                  key={preset.label}
                  label={preset.label}
                  size='small'
                  variant='outlined'
                  color='primary'
                  clickable
                  onClick={() => applyPreset(preset)}
                />
              ))}
            </Stack>
          </Box>
        )}

        <TextField
          autoFocus
          label='Diet Name'
          placeholder='e.g., Lean Fat Loss 1800'
          fullWidth
          value={formState.title || ''}
          onChange={handleField('title')}
        />

        <TextField
          label='Description'
          placeholder='Short summary for you and your client...'
          fullWidth
          multiline
          rows={2}
          value={formState.description || ''}
          onChange={handleField('description')}
        />

        {/* Visual Diet Preference Selector */}
        <Box>
          <Typography variant='caption' color='text.secondary' fontWeight={600} display='block' mb={1}>
            DIET PREFERENCE
          </Typography>
          <Grid container spacing={1.5}>
            {[
              { value: 'veg', label: 'Vegetarian', icon: <SpaRoundedIcon fontSize='small' />, color: theme.palette.success.main },
              { value: 'non-veg', label: 'Non-Vegetarian', icon: <SetMealRoundedIcon fontSize='small' />, color: theme.palette.error.main }
            ].map(option => {
              const active = (formState.type || 'veg') === option.value
              return (
                <Grid item xs={6} key={option.value}>
                  <Paper
                    variant='outlined'
                    onClick={() => setFormState(prev => ({ ...prev, type: option.value }))}
                    sx={{
                      p: 1.5,
                      borderRadius: 2,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1.25,
                      borderWidth: active ? 2 : 1,
                      borderColor: active ? option.color : 'divider',
                      bgcolor: active ? alpha(option.color, 0.08) : 'background.paper',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <Box sx={{ color: option.color, display: 'flex' }}>{option.icon}</Box>
                    <Typography variant='body2' fontWeight={active ? 700 : 500}>
                      {option.label}
                    </Typography>
                  </Paper>
                </Grid>
              )
            })}
          </Grid>
        </Box>

        <FormControl fullWidth size='small'>
          <InputLabel>Macro Tracking Unit</InputLabel>
          <Select label='Macro Tracking Unit' value={formState.macro_type || ''} onChange={handleField('macro_type')}>
            <MenuItem value=''>
              <em>No strict macro unit</em>
            </MenuItem>
            <MenuItem value='gram'>Grams (g)</MenuItem>
            <MenuItem value='percentage'>Percentage (%)</MenuItem>
          </Select>
        </FormControl>

        <Box>
          <Button
            size='small'
            variant='text'
            onClick={() => setShowTargets(v => !v)}
            endIcon={showTargets ? <ExpandLessRoundedIcon /> : <ExpandMoreRoundedIcon />}
          >
            {showTargets ? 'Hide Daily Macro Targets' : 'Set Daily Macro Targets (Optional)'}
          </Button>

          <Collapse in={showTargets}>
            <Grid container spacing={1.5} sx={{ mt: 0.5 }}>
              <Grid item xs={12} sm={6}>
                <TextField
                  size='small'
                  label='Target Calories'
                  type='number'
                  fullWidth
                  value={formState.target_calories ?? ''}
                  onChange={handleField('target_calories')}
                  InputProps={{ endAdornment: <InputAdornment position='end'>kcal</InputAdornment> }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  size='small'
                  label='Target Protein'
                  type='number'
                  fullWidth
                  value={formState.target_protein ?? ''}
                  onChange={handleField('target_protein')}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position='end'>{formState.macro_type === 'percentage' ? '%' : 'g'}</InputAdornment>
                    )
                  }}
                />
              </Grid>
              <Grid item xs={4}>
                <TextField
                  size='small'
                  label='Carbs'
                  type='number'
                  fullWidth
                  value={formState.target_carbs ?? ''}
                  onChange={handleField('target_carbs')}
                />
              </Grid>
              <Grid item xs={4}>
                <TextField
                  size='small'
                  label='Fat'
                  type='number'
                  fullWidth
                  value={formState.target_fat ?? ''}
                  onChange={handleField('target_fat')}
                />
              </Grid>
              <Grid item xs={4}>
                <TextField
                  size='small'
                  label='Fibre'
                  type='number'
                  fullWidth
                  value={formState.target_fibre ?? ''}
                  onChange={handleField('target_fibre')}
                />
              </Grid>
            </Grid>
          </Collapse>
        </Box>

        {macroWarning && (
          <Alert severity='info' variant='outlined'>
            {macroWarning}
          </Alert>
        )}
      </Stack>
    </FormModal>
  )
}

export default DietFormDialog
