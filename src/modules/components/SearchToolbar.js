import React from 'react'
import { Box, Chip, InputAdornment, Paper, Stack, TextField } from '@mui/material'
import SearchRoundedIcon from '@mui/icons-material/SearchRounded'

const SearchToolbar = ({
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search...',
  filters,
  totalCount,
  countLabel = 'items'
}) => {
  return (
    <Paper
      variant='outlined'
      sx={{
        p: 2,
        mb: 3,
        borderRadius: 2,
        bgcolor: 'background.paper'
      }}
    >
      <Stack
        direction={{ xs: 'column', md: 'row' }}
        spacing={2}
        alignItems={{ xs: 'stretch', md: 'center' }}
        justifyContent='space-between'
      >
        <TextField
          size='small'
          fullWidth
          placeholder={searchPlaceholder}
          value={searchValue}
          onChange={e => onSearchChange(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position='start'>
                <SearchRoundedIcon fontSize='small' color='action' />
              </InputAdornment>
            )
          }}
          sx={{ maxWidth: { md: 420 } }}
        />

        <Stack direction='row' spacing={1.5} alignItems='center' flexWrap='wrap' useFlexGap>
          {filters}
          {typeof totalCount === 'number' && (
            <Chip
              size='small'
              label={`${totalCount} ${countLabel}`}
              variant='outlined'
              sx={{ fontWeight: 600 }}
            />
          )}
        </Stack>
      </Stack>
    </Paper>
  )
}

export default SearchToolbar

