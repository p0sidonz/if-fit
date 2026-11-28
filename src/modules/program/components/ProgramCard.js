import React from 'react'
import { Button, Chip, Tooltip } from '@mui/material'
import CalendarTodayRoundedIcon from '@mui/icons-material/CalendarTodayRounded'
import DirectionsRunRoundedIcon from '@mui/icons-material/DirectionsRunRounded'
import PersonAddAlt1RoundedIcon from '@mui/icons-material/PersonAddAlt1Rounded'
import ClipboardListIcon from '@mui/icons-material/AssignmentRounded'
import EntityCard from 'src/modules/components/EntityCard'

const LEVEL_COLORS = {
  beginner: 'success',
  intermediate: 'warning',
  advanced: 'error'
}

const ProgramCard = ({ disabled, program, onEdit, onDelete, handleNavigation, onAssignClick }) => {
  const totalWeeks = program.Program_Week?.length || 0
  const totalWorkouts =
    program.Program_Week?.reduce(
      (acc, week) => acc + (week.Program_Days?.filter(day => day.workout_id !== null).length || 0),
      0
    ) || 0

  const level = (program.type || 'beginner').toLowerCase()

  return (
    <EntityCard
      title={program.title}
      description={program.description}
      icon={<ClipboardListIcon fontSize='small' />}
      accentColor='primary.main'
      updatedAt={program.updated_at}
      onClick={() => handleNavigation(program.id)}
      menuItems={[
        { label: 'Edit Schedule', onClick: () => handleNavigation(program.id) },
        { label: 'Edit Details', onClick: () => onEdit(program) },
        { label: 'Delete', onClick: () => onDelete(program), color: 'error.main' }
      ]}
      metrics={[
        {
          label: 'Duration',
          value: `${totalWeeks} ${totalWeeks === 1 ? 'Week' : 'Weeks'}`,
          color: 'primary.main',
          icon: <CalendarTodayRoundedIcon fontSize='small' />
        },
        {
          label: 'Workouts',
          value: totalWorkouts,
          color: 'success.main',
          icon: <DirectionsRunRoundedIcon fontSize='small' />
        }
      ]}
      badge={
        <Chip
          label={level.charAt(0).toUpperCase() + level.slice(1)}
          color={LEVEL_COLORS[level] || 'primary'}
          size='small'
          variant='outlined'
        />
      }
      actions={
        <>
          <Button size='small' variant='outlined' onClick={() => handleNavigation(program.id)} sx={{ flex: 1 }}>
            Schedule
          </Button>
          <Tooltip title={disabled ? 'Package expired. Please renew to assign program.' : ''}>
            <span style={{ flex: 1, display: 'flex' }}>
              <Button
                fullWidth
                size='small'
                variant='contained'
                disabled={disabled}
                startIcon={<PersonAddAlt1RoundedIcon fontSize='small' />}
                onClick={() => onAssignClick(program.id)}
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

export default ProgramCard
