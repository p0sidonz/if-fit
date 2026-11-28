import React from 'react'
import { Box, Button, IconButton, Stack, Typography } from '@mui/material'
import ArrowBackRoundedIcon from '@mui/icons-material/ArrowBackRounded'

const PageHeader = ({ title, subtitle, backHref, onBack, actions, badge }) => {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: { xs: 'column', sm: 'row' },
        alignItems: { xs: 'flex-start', sm: 'center' },
        justifyContent: 'space-between',
        gap: 2,
        mb: 4
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5 }}>
        {(onBack || backHref) && (
          <IconButton
            onClick={onBack}
            href={backHref}
            size='small'
            sx={{
              mt: 0.5,
              border: '1px solid',
              borderColor: 'divider',
              bgcolor: 'background.paper'
            }}
          >
            <ArrowBackRoundedIcon fontSize='small' />
          </IconButton>
        )}
        <Box>
          <Stack direction='row' spacing={1.5} alignItems='center' flexWrap='wrap'>
            <Typography variant='h4' fontWeight={700} sx={{ letterSpacing: '-0.02em' }}>
              {title}
            </Typography>
            {badge}
          </Stack>
          {subtitle && (
            <Typography variant='body2' color='text.secondary' sx={{ mt: 0.5 }}>
              {subtitle}
            </Typography>
          )}
        </Box>
      </Box>

      {actions && (
        <Stack direction='row' spacing={1.5} alignItems='center' flexWrap='wrap' sx={{ width: { xs: '100%', sm: 'auto' } }}>
          {actions}
        </Stack>
      )}
    </Box>
  )
}

export default PageHeader

