import React from 'react'
import { Button } from '@mui/material'
import FitnessCenterRoundedIcon from '@mui/icons-material/FitnessCenterRounded'
import PlaylistAddCheckRoundedIcon from '@mui/icons-material/PlaylistAddCheckRounded'
import OpenInNewRoundedIcon from '@mui/icons-material/OpenInNewRounded'
import EntityCard from 'src/modules/components/EntityCard'

const WorkoutCard = ({ workout, handleNavigation, handleDelete, handleEdit }) => {
  return (
    <EntityCard
      title={workout.title}
      description={workout.description}
      icon={<FitnessCenterRoundedIcon fontSize='small' />}
      accentColor='primary.main'
      updatedAt={workout.updated_at}
      onClick={() => handleNavigation(workout.id)}
      menuItems={[
        { label: 'Open Workout', onClick: () => handleNavigation(workout.id) },
        { label: 'Edit Details', onClick: () => handleEdit(workout) },
        { label: 'Delete', onClick: () => handleDelete(workout), color: 'error.main' }
      ]}
      metrics={[
        {
          label: 'Exercises',
          value: workout.totalExercises ?? workout.Workout_Exercise?.length ?? 0,
          color: 'primary.main',
          icon: <FitnessCenterRoundedIcon fontSize='small' />
        },
        {
          label: 'Total Sets',
          value: workout.totalSets ?? 0,
          color: 'success.main',
          icon: <PlaylistAddCheckRoundedIcon fontSize='small' />
        }
      ]}
      actions={
        <>
          <Button
            size='small'
            variant='outlined'
            onClick={() => handleEdit(workout)}
            sx={{ flex: 1 }}
          >
            Edit Info
          </Button>
          <Button
            size='small'
            variant='contained'
            endIcon={<OpenInNewRoundedIcon fontSize='small' />}
            onClick={() => handleNavigation(workout.id)}
            sx={{ flex: 1 }}
          >
            Exercises
          </Button>
        </>
      }
    />
  )
}

export default WorkoutCard
