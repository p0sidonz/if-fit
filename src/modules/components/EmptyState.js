import React from 'react'
import { Box, Button, Paper, Typography } from '@mui/material'

const EmptyState = ({ icon, title, description, actionLabel, onAction }) => {
  return (
    <Paper
      variant='outlined'
      sx={{
        p: { xs: 4, sm: 6 },
        textAlign: 'center',
        borderRadius: 3,
        borderStyle: 'dashed',
        bgcolor: 'background.paper'
      }}
    >
      {icon && (
        <Box
          sx={{
            width: 56,
            height: 56,
            mx: 'auto',
            mb: 2,
            borderRadius: '50%',
            bgcolor: 'action.hover',
            color: 'primary.main',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          {icon}
        </Box>
      )}
      <Typography variant='h6' fontWeight={700} gutterBottom>
        {title}
      </Typography>
      {description && (
        <Typography variant='body2' color='text.secondary' sx={{ maxWidth: 420, mx: 'auto', mb: actionLabel ? 3 : 0 }}>
          {description}
        </Typography>
      )}
      {actionLabel && onAction && (
        <Button variant='contained' onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </Paper>
  )
}

export default EmptyState

