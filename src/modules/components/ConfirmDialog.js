import React from 'react'
import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material'
import LoadingButton from '@mui/lab/LoadingButton'

const ConfirmDialog = ({
  open,
  onClose,
  onConfirm,
  title = 'Confirm Action',
  description = 'Are you sure you want to continue? This action cannot be undone.',
  confirmLabel = 'Confirm',
  confirmColor = 'error',
  loading = false
}) => {
  return (
    <Dialog open={open} onClose={onClose} maxWidth='xs' fullWidth>
      <DialogTitle sx={{ fontWeight: 700 }}>{title}</DialogTitle>
      <DialogContent>
        <DialogContentText>{description}</DialogContentText>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5 }}>
        <Button onClick={onClose} color='inherit' variant='text' disabled={loading}>
          Cancel
        </Button>
        <LoadingButton onClick={onConfirm} color={confirmColor} variant='contained' loading={loading}>
          {confirmLabel}
        </LoadingButton>
      </DialogActions>
    </Dialog>
  )
}

export default ConfirmDialog

