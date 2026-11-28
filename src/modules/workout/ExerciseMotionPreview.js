import React, { useEffect, useMemo, useState } from 'react'
import { Box, Chip, IconButton, Tooltip, Typography } from '@mui/material'
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded'
import PauseRoundedIcon from '@mui/icons-material/PauseRounded'
import FitnessCenterRoundedIcon from '@mui/icons-material/FitnessCenterRounded'

export const resolveExerciseMediaUrl = rawPath => {
  if (!rawPath) return null
  const s = String(rawPath).trim()
  if (!s) return null
  if (s.startsWith('http://') || s.startsWith('https://')) return s
  const clean = s.startsWith('/') ? s.substring(1) : s
  return `https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/${clean}`
}

export const extractExerciseMediaUrls = exercise => {
  const rawImages = exercise?.images
  if (!Array.isArray(rawImages)) return []
  return rawImages.map(resolveExerciseMediaUrl).filter(Boolean)
}

const ExerciseMotionPreview = ({
  exercise,
  height = 240,
  width = '100%',
  compact = false,
  borderRadius = 2,
  onClick
}) => {
  const urls = useMemo(() => extractExerciseMediaUrls(exercise), [exercise])
  const [frameIndex, setFrameIndex] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [hasError, setHasError] = useState(false)

  useEffect(() => {
    setFrameIndex(0)
    setHasError(false)
  }, [exercise?.id])

  useEffect(() => {
    if (!playing || urls.length <= 1) return
    const timer = setInterval(() => {
      setFrameIndex(prev => (prev + 1) % urls.length)
    }, 950)
    return () => clearInterval(timer)
  }, [playing, urls.length])

  if (urls.length === 0 || hasError) {
    return (
      <Box
        onClick={onClick}
        sx={{
          width,
          height,
          borderRadius,
          bgcolor: 'action.hover',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
          cursor: onClick ? 'pointer' : 'default'
        }}
      >
        <FitnessCenterRoundedIcon color='primary' sx={{ fontSize: compact ? 22 : 40 }} />
      </Box>
    )
  }

  const currentUrl = urls[frameIndex % urls.length]

  return (
    <Box
      onClick={onClick}
      sx={{
        position: 'relative',
        width,
        height,
        borderRadius,
        overflow: 'hidden',
        bgcolor: 'action.hover',
        flexShrink: 0,
        border: '1px solid',
        borderColor: 'divider',
        cursor: onClick ? 'pointer' : 'default'
      }}
    >
      <Box
        component='img'
        src={currentUrl}
        alt={exercise?.name || 'Exercise demonstration'}
        onError={() => setHasError(true)}
        sx={{
          width: '100%',
          height: '100%',
          objectFit: compact ? 'cover' : 'contain',
          display: 'block',
          bgcolor: compact ? 'transparent' : 'background.paper'
        }}
      />

      {compact && urls.length > 1 && (
        <Box
          sx={{
            position: 'absolute',
            right: 3,
            bottom: 3,
            width: 16,
            height: 16,
            borderRadius: '50%',
            bgcolor: 'rgba(42, 58, 48, 0.85)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
        >
          <PlayArrowRoundedIcon sx={{ color: '#fff', fontSize: 12 }} />
        </Box>
      )}

      {!compact && urls.length > 1 && (
        <Box
          sx={{
            position: 'absolute',
            left: 12,
            right: 12,
            bottom: 12,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            pointerEvents: 'none'
          }}
        >
          <Chip
            size='small'
            label={frameIndex === 0 ? 'Start Pose' : 'Contracted Pose'}
            sx={{
              bgcolor: 'rgba(42, 58, 48, 0.86)',
              color: '#F4F3ED',
              fontWeight: 700,
              fontSize: '0.72rem'
            }}
          />
          <Tooltip title={playing ? 'Pause motion' : 'Play motion'}>
            <IconButton
              size='small'
              onClick={e => {
                e.stopPropagation()
                setPlaying(p => !p)
              }}
              sx={{
                pointerEvents: 'auto',
                bgcolor: 'rgba(42, 58, 48, 0.86)',
                color: '#F4F3ED',
                '&:hover': { bgcolor: 'rgba(42, 58, 48, 1)' }
              }}
            >
              {playing ? <PauseRoundedIcon fontSize='small' /> : <PlayArrowRoundedIcon fontSize='small' />}
            </IconButton>
          </Tooltip>
        </Box>
      )}

      {!compact && urls.length === 1 && (
        <Typography
          variant='caption'
          sx={{
            position: 'absolute',
            left: 12,
            bottom: 10,
            px: 1,
            py: 0.25,
            borderRadius: 1,
            bgcolor: 'rgba(42, 58, 48, 0.8)',
            color: '#F4F3ED',
            fontWeight: 600
          }}
        >
          Form Reference
        </Typography>
      )}
    </Box>
  )
}

export default ExerciseMotionPreview

