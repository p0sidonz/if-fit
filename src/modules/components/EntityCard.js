import React, { useState } from 'react'
import {
  Avatar,
  Box,
  Card,
  CardActions,
  CardContent,
  Chip,
  Divider,
  IconButton,
  Menu,
  MenuItem,
  Stack,
  Typography
} from '@mui/material'
import MoreVertRoundedIcon from '@mui/icons-material/MoreVertRounded'
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded'

const EntityCard = ({
  title,
  description,
  icon,
  accentColor = 'primary.main',
  badge,
  metrics = [],
  updatedAt,
  onClick,
  menuItems = [],
  actions
}) => {
  const [anchorEl, setAnchorEl] = useState(null)

  const handleMenuOpen = e => {
    e.stopPropagation()
    setAnchorEl(e.currentTarget)
  }

  const handleMenuClose = e => {
    if (e) e.stopPropagation()
    setAnchorEl(null)
  }

  return (
    <Card
      variant='outlined'
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        borderRadius: 2.5,
        transition: 'border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease',
        '&:hover': {
          borderColor: 'primary.main',
          boxShadow: '0 8px 24px rgba(15, 23, 42, 0.08)',
          transform: 'translateY(-2px)'
        }
      }}
    >
      <CardContent
        onClick={onClick}
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          cursor: onClick ? 'pointer' : 'default',
          p: 2.5
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1.5, mb: 1.5 }}>
          {icon && (
            <Avatar
              variant='rounded'
              sx={{
                width: 40,
                height: 40,
                bgcolor: accentColor,
                color: '#fff',
                flexShrink: 0
              }}
            >
              {icon}
            </Avatar>
          )}
          <Box sx={{ flexGrow: 1, minWidth: 0 }}>
            <Typography
              variant='h6'
              fontWeight={700}
              sx={{
                lineHeight: 1.3,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap'
              }}
            >
              {title}
            </Typography>
            {updatedAt && (
              <Stack direction='row' spacing={0.5} alignItems='center' sx={{ mt: 0.25, color: 'text.secondary' }}>
                <AccessTimeRoundedIcon sx={{ fontSize: 13 }} />
                <Typography variant='caption'>
                  {new Date(updatedAt).toLocaleDateString()}
                </Typography>
              </Stack>
            )}
          </Box>

          {menuItems.length > 0 && (
            <>
              <IconButton size='small' onClick={handleMenuOpen} aria-label='card options'>
                <MoreVertRoundedIcon fontSize='small' />
              </IconButton>
              <Menu
                anchorEl={anchorEl}
                open={Boolean(anchorEl)}
                onClose={() => handleMenuClose()}
                onClick={e => e.stopPropagation()}
              >
                {menuItems.map((item, idx) => (
                  <MenuItem
                    key={idx}
                    onClick={e => {
                      e.stopPropagation()
                      handleMenuClose()
                      item.onClick?.()
                    }}
                    sx={{ color: item.color || 'inherit' }}
                  >
                    {item.label}
                  </MenuItem>
                ))}
              </Menu>
            </>
          )}
        </Box>

        <Typography
          variant='body2'
          color='text.secondary'
          sx={{
            mb: 2,
            minHeight: 40,
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden'
          }}
        >
          {description || 'No description provided'}
        </Typography>

        {metrics.length > 0 && (
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
              gap: 1,
              mt: 'auto',
              pt: 1
            }}
          >
            {metrics.map((metric, idx) => (
              <Box
                key={idx}
                sx={{
                  px: 1.25,
                  py: 0.9,
                  borderRadius: 1.5,
                  bgcolor: 'action.hover',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  minWidth: 0
                }}
              >
                {metric.icon && (
                  <Box sx={{ color: metric.color || 'primary.main', display: 'flex', flexShrink: 0 }}>
                    {metric.icon}
                  </Box>
                )}
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant='caption' color='text.secondary' display='block' sx={{ lineHeight: 1.1 }}>
                    {metric.label}
                  </Typography>
                  <Typography
                    variant='body2'
                    fontWeight={700}
                    sx={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
                  >
                    {metric.value}
                  </Typography>
                </Box>
              </Box>
            ))}
          </Box>
        )}

        {badge && <Box sx={{ mt: 1.75 }}>{badge}</Box>}
      </CardContent>

      {actions && (
        <>
          <Divider />
          <CardActions sx={{ px: 2.5, py: 1.5, gap: 1 }} onClick={e => e.stopPropagation()}>
            {actions}
          </CardActions>
        </>
      )}
    </Card>
  )
}

export default EntityCard

