import React, { useState } from 'react'
import { Alert, Box, Button, CircularProgress, Stack } from '@mui/material'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import LocalOfferRoundedIcon from '@mui/icons-material/LocalOfferRounded'
import TrainerPackageCard from './TrainerPackageCard'
import PackagesDialog from './PackagesDialouge'
import { useTrainerPackages } from '../hooks/usePackages'
import PageHeader from 'src/modules/components/PageHeader'
import EmptyState from 'src/modules/components/EmptyState'

const TrainerPackageList = () => {
  const { data: packages = [], isLoading } = useTrainerPackages()
  const [open, setOpen] = useState(false)
  const [trainerPackage, setTrainerPackage] = useState(null)

  const handleOpenDialog = (pkg = null) => {
    setTrainerPackage(pkg)
    setOpen(true)
  }

  const handleClose = () => {
    setOpen(false)
    setTrainerPackage(null)
  }

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    )
  }

  return (
    <Box>
      <PageHeader
        title='Coaching Packages'
        subtitle='Create training packages that clients can discover and purchase from your public profile.'
        actions={
          <Button variant='contained' startIcon={<AddRoundedIcon />} onClick={() => handleOpenDialog()}>
            New Package
          </Button>
        }
      />

      {packages.length === 0 ? (
        <EmptyState
          icon={<LocalOfferRoundedIcon fontSize='large' />}
          title='No coaching packages yet'
          description='Create your first coaching package with pricing, duration, and included sessions.'
          actionLabel='Create First Package'
          onAction={() => handleOpenDialog()}
        />
      ) : (
        <Stack spacing={2.5}>
          {packages.map(pkg => (
            <TrainerPackageCard
              key={pkg.id}
              trainerPackage={pkg}
              handleOpenDialog={() => handleOpenDialog(pkg)}
            />
          ))}
        </Stack>
      )}

      <Alert severity='info' variant='outlined' sx={{ mt: 3 }}>
        Only packages marked as <strong>Active</strong> are shown on your public trainer profile.
      </Alert>

      <PackagesDialog handleClose={handleClose} open={open} trainerPackage={trainerPackage} />
    </Box>
  )
}

export default TrainerPackageList
