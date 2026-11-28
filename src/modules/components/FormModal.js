import React from 'react'
import {
  Avatar,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  Typography,
  alpha,
  useTheme
} from '@mui/material'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import LoadingButton from '@mui/lab/LoadingButton'

const FormModal = ({
  open,
  onClose,
  onSubmit,
  title,
  subtitle,
  icon,
  headerExtra,
  submitLabel = 'Save',
  submitDisabled = false,
  loading = false,
  maxWidth = 'sm',
  children
}) => {
  const theme = useTheme()

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth={maxWidth}
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 3,
          overflow: 'hidden',
          boxShadow: '0 24px 48px rgba(15, 23, 42, 0.16)'
        }
      }}
    >
      <DialogTitle
        sx={{
          px: 3,
          py: 2.25,
          background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.08)} 0%, ${alpha(
            theme.palette.primary.light,
            0.02
          )} 100%)`,
          borderBottom: '1px solid',
          borderColor: 'divider'
        }}
      >
        <Stack direction='row' spacing={2} alignItems='center' justifyContent='space-between'>
          <Stack direction='row' spacing={1.75} alignItems='center' sx={{ minWidth: 0 }}>
            {icon && (
              <Avatar
                variant='rounded'
                sx={{
                  width: 42,
                  height: 42,
                  bgcolor: 'primary.main',
                  color: '#fff',
                  borderRadius: 2,
                  boxShadow: `0 6px 14px ${alpha(theme.palette.primary.main, 0.28)}`,
                  flexShrink: 0
                }}
              >
                {icon}
              </Avatar>
            )}
            <Box sx={{ minWidth: 0 }}>
              <Typography variant='h6' fontWeight={700} noWrap>
                {title}
              </Typography>
              {subtitle && (
                <Typography variant='caption' color='text.secondary' display='block'>
                  {subtitle}
                </Typography>
              )}
            </Box>
          </Stack>

          <Stack direction='row' spacing={1} alignItems='center' flexShrink={0}>
            {headerExtra}
            <IconButton
              onClick={onClose}
              size='small'
              aria-label='close modal'
              sx={{
                bgcolor: 'background.paper',
                border: '1px solid',
                borderColor: 'divider',
                '&:hover': { bgcolor: 'action.hover' }
              }}
            >
              <CloseRoundedIcon fontSize='small' />
            </IconButton>
          </Stack>
        </Stack>
      </DialogTitle>

      <DialogContent sx={{ p: 3 }}>{children}</DialogContent>

      <DialogActions
        sx={{
          px: 3,
          py: 2,
          borderTop: '1px solid',
          borderColor: 'divider',
          bgcolor: alpha(theme.palette.action.hover, 0.4),
          gap: 1
        }}
      >
        <Button onClick={onClose} color='inherit' disabled={loading}>
          Cancel
        </Button>
        <LoadingButton
          onClick={onSubmit}
          variant='contained'
          loading={loading}
          disabled={submitDisabled}
          sx={{ px: 3 }}
        >
          {submitLabel}
        </LoadingButton>
      </DialogActions>
    </Dialog>
  )
}

export default FormModal

