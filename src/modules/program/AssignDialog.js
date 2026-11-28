import React, { useMemo, useState } from 'react'
import {
  Avatar,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControlLabel,
  IconButton,
  InputAdornment,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  Stack,
  Switch,
  Tab,
  Tabs,
  TextField,
  Tooltip,
  Typography,
  alpha,
  useTheme
} from '@mui/material'
import { LoadingButton } from '@mui/lab'
import SearchRoundedIcon from '@mui/icons-material/SearchRounded'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import PersonAddAlt1RoundedIcon from '@mui/icons-material/PersonAddAlt1Rounded'
import PersonRemoveRoundedIcon from '@mui/icons-material/PersonRemoveRounded'
import { GET_AVATAR_COMPRESSED_URL } from 'src/utils/utils'

const AssignDialog = ({
  name = 'Clients',
  open,
  onClose,
  onAssign,
  onUnassign,
  users = [],
  programId,
  isLoading = false,
  assignedUsers = [],
  useSync,
  onSync
}) => {
  const [searchTerm, setSearchTerm] = useState('')
  const [tab, setTab] = useState('all')
  const theme = useTheme()

  const handleSyncToggle = onSync || useSync

  const assignedMap = useMemo(() => {
    const map = new Map()
    ;(assignedUsers || []).forEach(assignment => {
      const uid = assignment?.relationInfo?.userInfo?.id
      if (uid !== undefined) map.set(uid, assignment)
    })
    return map
  }, [assignedUsers])

  const filteredUsers = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    return (users || []).filter(relation => {
      const u = relation?.userInfo
      if (!u) return false
      const matchesQuery =
        !q ||
        `${u.first_name || ''} ${u.last_name || ''}`.toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q)
      if (!matchesQuery) return false

      const isAssigned = assignedMap.has(u.id)
      if (tab === 'assigned') return isAssigned
      if (tab === 'available') return !isAssigned
      return true
    })
  }, [users, searchTerm, tab, assignedMap])

  const assignedCount = assignedMap.size
  const totalCount = (users || []).length

  return (
    <Dialog open={open} onClose={onClose} maxWidth='sm' fullWidth>
      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid',
          borderColor: 'divider',
          py: 2
        }}
      >
        <Box>
          <Typography variant='h6' fontWeight={700}>
            Assign {name} to Clients
          </Typography>
          <Typography variant='caption' color='text.secondary'>
            {assignedCount} of {totalCount} clients assigned
          </Typography>
        </Box>
        <IconButton onClick={onClose} size='small' aria-label='close'>
          <CloseRoundedIcon fontSize='small' />
        </IconButton>
      </DialogTitle>

      <DialogContent sx={{ p: 2.5 }}>
        <TextField
          fullWidth
          size='small'
          placeholder='Search by client name or email...'
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          InputProps={{
            startAdornment: (
              <InputAdornment position='start'>
                <SearchRoundedIcon fontSize='small' color='action' />
              </InputAdornment>
            )
          }}
          sx={{ mb: 2, mt: 0.5 }}
        />

        <Tabs
          value={tab}
          onChange={(_, val) => setTab(val)}
          sx={{ mb: 2, minHeight: 36, borderBottom: '1px solid', borderColor: 'divider' }}
        >
          <Tab label={`All (${totalCount})`} value='all' sx={{ minHeight: 36, py: 0.5 }} />
          <Tab label={`Assigned (${assignedCount})`} value='assigned' sx={{ minHeight: 36, py: 0.5 }} />
          <Tab label={`Available (${Math.max(0, totalCount - assignedCount)})`} value='available' sx={{ minHeight: 36, py: 0.5 }} />
        </Tabs>

        {filteredUsers.length === 0 ? (
          <Box sx={{ py: 5, textAlign: 'center' }}>
            <Typography variant='body2' color='text.secondary'>
              {totalCount === 0 ? 'No clients connected yet.' : 'No clients match your search.'}
            </Typography>
          </Box>
        ) : (
          <List disablePadding sx={{ maxHeight: 380, overflow: 'auto' }}>
            {filteredUsers.map((relation, idx) => {
              const userInfo = relation.userInfo
              const assignedRecord = assignedMap.get(userInfo.id)
              const assigned = Boolean(assignedRecord)
              const initials = `${userInfo.first_name?.[0] || ''}${userInfo.last_name?.[0] || ''}`.toUpperCase()

              return (
                <React.Fragment key={relation.id || userInfo.id}>
                  <ListItem
                    sx={{
                      px: 1.5,
                      py: 1.25,
                      borderRadius: 2,
                      bgcolor: assigned ? alpha(theme.palette.success.main, 0.06) : 'transparent',
                      flexWrap: 'wrap',
                      gap: 1.5
                    }}
                  >
                    <ListItemAvatar sx={{ minWidth: 48 }}>
                      <Avatar
                        src={GET_AVATAR_COMPRESSED_URL(userInfo.avatar?.avatar_compressed)}
                        sx={{
                          width: 40,
                          height: 40,
                          bgcolor: assigned ? 'success.main' : 'primary.main',
                          fontSize: '0.875rem',
                          fontWeight: 700
                        }}
                      >
                        {initials}
                      </Avatar>
                    </ListItemAvatar>

                    <ListItemText
                      sx={{ minWidth: 160 }}
                      primary={
                        <Stack direction='row' spacing={1} alignItems='center'>
                          <Typography variant='subtitle2' fontWeight={700}>
                            {userInfo.first_name} {userInfo.last_name}
                          </Typography>
                          {assigned && <Chip label='Assigned' color='success' size='small' sx={{ height: 20, fontSize: '0.7rem' }} />}
                        </Stack>
                      }
                      secondary={
                        <Typography variant='caption' color='text.secondary' sx={{ wordBreak: 'break-all' }}>
                          {userInfo.email}
                        </Typography>
                      }
                    />

                    <Stack direction='row' spacing={1} alignItems='center' sx={{ ml: 'auto' }}>
                      {assigned && handleSyncToggle && (
                        <Tooltip title='Automatically push future edits to this client'>
                          <FormControlLabel
                            sx={{ mr: 0.5 }}
                            control={
                              <Switch
                                size='small'
                                disabled={isLoading}
                                checked={Boolean(assignedRecord?.shoudsync)}
                                onChange={e => handleSyncToggle(assignedRecord?.id, e.target.checked)}
                              />
                            }
                            label={<Typography variant='caption'>Auto-sync</Typography>}
                            labelPlacement='start'
                          />
                        </Tooltip>
                      )}

                      <LoadingButton
                        size='small'
                        loading={isLoading}
                        variant={assigned ? 'outlined' : 'contained'}
                        color={assigned ? 'error' : 'primary'}
                        startIcon={assigned ? <PersonRemoveRoundedIcon /> : <PersonAddAlt1RoundedIcon />}
                        onClick={() => (assigned ? onUnassign?.(assignedRecord?.id) : onAssign?.(programId, relation.id))}
                      >
                        {assigned ? 'Unassign' : 'Assign'}
                      </LoadingButton>
                    </Stack>
                  </ListItem>
                  {idx < filteredUsers.length - 1 && <Divider component='li' sx={{ my: 0.5 }} />}
                </React.Fragment>
              )
            })}
          </List>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid', borderColor: 'divider' }}>
        <Button onClick={onClose} variant='contained'>
          Done
        </Button>
      </DialogActions>
    </Dialog>
  )
}

export default AssignDialog
