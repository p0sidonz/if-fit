import React, { useEffect, useState } from 'react'
import { Chip, FormControlLabel, Switch, Tooltip } from '@mui/material'
import LocalOfferRoundedIcon from '@mui/icons-material/LocalOfferRounded'
import TrainerPackageForm from './TrainerPackageForm'
import FormModal from 'src/modules/components/FormModal'
import { useCreateTrainerPackage, useUpdateTrainerPackage } from '../hooks/usePackages'

const INITIAL_PACKAGE = {
  title: '',
  description: '',
  validity: 30,
  amount: '',
  is_free: false,
  currency: 'INR',
  category: 'Fitness',
  session_count: '',
  features: '',
  discount: 0,
  rating: 0,
  reviews: '',
  image: '',
  is_active: true
}

const PackagesDialog = ({ open, handleClose, trainerPackage }) => {
  const [formData, setFormData] = useState(INITIAL_PACKAGE)
  const createPackage = useCreateTrainerPackage()
  const updatePackage = useUpdateTrainerPackage()

  useEffect(() => {
    if (trainerPackage) {
      setFormData({ ...INITIAL_PACKAGE, ...trainerPackage })
    } else {
      setFormData(INITIAL_PACKAGE)
    }
  }, [trainerPackage, open])

  const handleSubmit = () => {
    if (trainerPackage?.id) {
      updatePackage.mutate({ newData: formData, id: trainerPackage.id })
    } else {
      createPackage.mutate(formData)
    }
    handleClose()
  }

  return (
    <FormModal
      open={open}
      onClose={handleClose}
      onSubmit={handleSubmit}
      loading={createPackage.isLoading || updatePackage.isLoading}
      submitDisabled={!formData.title?.trim()}
      submitLabel={formData.id ? 'Save Changes' : 'Create Package'}
      title={formData.id ? 'Edit Coaching Package' : 'New Coaching Package'}
      subtitle='Configure pricing, validity, and features for your clients'
      icon={<LocalOfferRoundedIcon fontSize='small' />}
      maxWidth='md'
      headerExtra={
        <Tooltip title='Active packages appear on your public profile'>
          <FormControlLabel
            sx={{ mr: 0.5 }}
            control={
              <Switch
                size='small'
                color='success'
                checked={Boolean(formData.is_active)}
                onChange={e => setFormData(prev => ({ ...prev, is_active: e.target.checked }))}
              />
            }
            label={
              <Chip
                size='small'
                label={formData.is_active ? 'Active' : 'Draft'}
                color={formData.is_active ? 'success' : 'default'}
                variant='outlined'
              />
            }
            labelPlacement='start'
          />
        </Tooltip>
      }
    >
      <TrainerPackageForm formData={formData} setFormData={setFormData} />
    </FormModal>
  )
}

export default PackagesDialog
