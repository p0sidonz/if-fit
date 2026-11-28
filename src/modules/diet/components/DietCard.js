import React from 'react'
import { useRouter } from 'next/router'
import { Button, Chip, Tooltip } from '@mui/material'
import RestaurantMenuRoundedIcon from '@mui/icons-material/RestaurantMenuRounded'
import LocalFireDepartmentRoundedIcon from '@mui/icons-material/LocalFireDepartmentRounded'
import FitnessCenterRoundedIcon from '@mui/icons-material/FitnessCenterRounded'
import BakeryDiningRoundedIcon from '@mui/icons-material/BakeryDiningRounded'
import WaterDropRoundedIcon from '@mui/icons-material/WaterDropRounded'
import PersonAddAlt1RoundedIcon from '@mui/icons-material/PersonAddAlt1Rounded'
import EntityCard from 'src/modules/components/EntityCard'

const DietCard = ({ diet, onEdit, onDelete, onAssignClick, disabled }) => {
  const router = useRouter()

  const handleNavigate = () => {
    router.push(`/diet/${diet.id}`)
  }

  return (
    <EntityCard
      title={diet.title}
      description={diet.description}
      icon={<RestaurantMenuRoundedIcon fontSize='small' />}
      accentColor={diet.type === 'veg' ? 'success.main' : 'warning.main'}
      updatedAt={diet.updated_at}
      onClick={handleNavigate}
      menuItems={[
        { label: 'Open Meal Plan', onClick: handleNavigate },
        { label: 'Edit Details', onClick: () => onEdit(diet) },
        { label: 'Delete', onClick: () => onDelete(diet), color: 'error.main' }
      ]}
      metrics={[
        {
          label: 'Calories',
          value: `${diet.target_calories || 0} kcal`,
          color: 'error.main',
          icon: <LocalFireDepartmentRoundedIcon fontSize='small' />
        },
        {
          label: 'Protein',
          value: `${diet.target_protein || 0}g`,
          color: 'success.main',
          icon: <FitnessCenterRoundedIcon fontSize='small' />
        },
        {
          label: 'Carbs',
          value: `${diet.target_carbs || 0}g`,
          color: 'primary.main',
          icon: <BakeryDiningRoundedIcon fontSize='small' />
        },
        {
          label: 'Fat',
          value: `${diet.target_fat || 0}g`,
          color: 'info.main',
          icon: <WaterDropRoundedIcon fontSize='small' />
        }
      ]}
      badge={
        <Chip
          label={diet.type === 'veg' ? 'Vegetarian' : 'Non-Vegetarian'}
          color={diet.type === 'veg' ? 'success' : 'error'}
          size='small'
          variant='outlined'
        />
      }
      actions={
        <>
          <Button size='small' variant='outlined' onClick={handleNavigate} sx={{ flex: 1 }}>
            Edit Meals
          </Button>
          <Tooltip title={disabled ? 'Package expired. Please renew to assign diet.' : ''}>
            <span style={{ flex: 1, display: 'flex' }}>
              <Button
                fullWidth
                size='small'
                variant='contained'
                disabled={disabled}
                startIcon={<PersonAddAlt1RoundedIcon fontSize='small' />}
                onClick={() => onAssignClick(diet.id)}
              >
                Assign
              </Button>
            </span>
          </Tooltip>
        </>
      }
    />
  )
}

export default DietCard
