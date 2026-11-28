import React, { useMemo, useState } from 'react'
import {
  Alert,
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Collapse,
  Drawer,
  FormControlLabel,
  Grid,
  IconButton,
  InputAdornment,
  Paper,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme
} from '@mui/material'
import PersonRoundedIcon from '@mui/icons-material/PersonRounded'
import RestaurantMenuRoundedIcon from '@mui/icons-material/RestaurantMenuRounded'
import FitnessCenterRoundedIcon from '@mui/icons-material/FitnessCenterRounded'
import TimerOffRoundedIcon from '@mui/icons-material/TimerOffRounded'
import ViewListRoundedIcon from '@mui/icons-material/ViewListRounded'
import ViewModuleRoundedIcon from '@mui/icons-material/ViewModuleRounded'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import CloseRoundedIcon from '@mui/icons-material/CloseRounded'
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded'
import ExpandLessRoundedIcon from '@mui/icons-material/ExpandLessRounded'
import SearchRoundedIcon from '@mui/icons-material/SearchRounded'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-hot-toast'
import axios from '../../utils/axios'
import useNavigateTo from 'src/modules/components/useRouterPush'
import { useCurrentUserPackages } from 'src/modules/user/hooks/usePackages'
import { getAllUserAndTrainerList } from 'src/modules/diet/hooks/useDiet'
import { GET_AVATAR_COMPRESSED_URL } from 'src/utils/utils'
import PageHeader from 'src/modules/components/PageHeader'
import EmptyState from 'src/modules/components/EmptyState'
import AssignmentSummaryGrid from 'src/modules/dashboard/AssignmentSummaryGrid'
import ClientAcquisitionChart from 'src/modules/dashboard/ClientAcquisitionChart'

const ClientCard = ({ relationship, expanded, onToggleExpand }) => {
  const navigateTo = useNavigateTo()
  const userInfo = relationship.userInfo || {}
  const subscription = userInfo.UserAndTrainerSubscription?.[0] || null
  const isExpired = subscription && new Date(subscription.end_date) < new Date()
  const avatarUrl = GET_AVATAR_COMPRESSED_URL(userInfo?.avatar?.avatar_compressed ?? null)
  const initials = `${userInfo.first_name?.[0] || ''}${userInfo.last_name?.[0] || ''}`.toUpperCase()

  return (
    <Card variant='outlined' sx={{ height: '100%', borderRadius: 2.5 }}>
      <CardContent sx={{ p: 2.5 }}>
        <Stack direction='row' spacing={1.5} alignItems='center' mb={2}>
          <Avatar
            src={avatarUrl}
            sx={{ bgcolor: 'primary.main', color: '#fff', width: 44, height: 44, cursor: 'pointer' }}
            onClick={() => navigateTo(`/${userInfo.username}/view`)}
          >
            {initials}
          </Avatar>
          <Box sx={{ minWidth: 0, flexGrow: 1 }}>
            <Typography
              variant='subtitle1'
              fontWeight={700}
              noWrap
              sx={{ cursor: 'pointer', '&:hover': { color: 'primary.main' } }}
              onClick={() => navigateTo(`/${userInfo.username}/view`)}
            >
              {userInfo.first_name} {userInfo.last_name}
            </Typography>
            <Typography variant='caption' color='text.secondary' noWrap display='block'>
              {userInfo.email}
            </Typography>
          </Box>
        </Stack>

        <Stack direction='row' spacing={1} alignItems='center' justifyContent='space-between' mb={2}>
          {subscription ? (
            <>
              <Chip size='small' label={subscription.packageInfo?.title || 'Active Plan'} color='primary' variant='outlined' />
              <Typography variant='caption' color={isExpired ? 'error.main' : 'success.main'} fontWeight={600}>
                {isExpired ? 'Expired' : 'Expires'} {new Date(subscription.end_date).toLocaleDateString()}
              </Typography>
            </>
          ) : (
            <Chip
              size='small'
              label={relationship.type === 'offline' ? 'Offline Client' : 'No Subscription'}
              variant='outlined'
            />
          )}
        </Stack>

        <Grid container spacing={1.5} sx={{ mb: 1.5 }}>
          <Grid item xs={6}>
            <Paper variant='outlined' sx={{ p: 1.25, textAlign: 'center', borderRadius: 1.5 }}>
              <Typography variant='caption' color='text.secondary'>
                Diets
              </Typography>
              <Typography variant='h6' fontWeight={700}>
                {relationship.Assigned_Diet?.length || 0}
              </Typography>
            </Paper>
          </Grid>
          <Grid item xs={6}>
            <Paper variant='outlined' sx={{ p: 1.25, textAlign: 'center', borderRadius: 1.5 }}>
              <Typography variant='caption' color='text.secondary'>
                Programs
              </Typography>
              <Typography variant='h6' fontWeight={700}>
                {relationship.Assigned_Program?.length || 0}
              </Typography>
            </Paper>
          </Grid>
        </Grid>

        <Button
          fullWidth
          size='small'
          variant='text'
          endIcon={expanded ? <ExpandLessRoundedIcon /> : <ExpandMoreRoundedIcon />}
          onClick={onToggleExpand}
        >
          {expanded ? 'Hide Assignments' : 'View Assignments'}
        </Button>

        <Collapse in={expanded} unmountOnExit>
          <Box sx={{ mt: 2 }}>
            <AssignmentSummaryGrid relationship={relationship} role='trainer' />
          </Box>
        </Collapse>
      </CardContent>
    </Card>
  )
}

const EMPTY_USER = {
  first_name: '',
  last_name: '',
  email: '',
  username: '',
  password: '',
  confirm_password: ''
}

const UserTrainerDashboard = () => {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))
  const navigateTo = useNavigateTo()
  const queryClient = useQueryClient()

  const { data: currentUserPackages } = useCurrentUserPackages()
  const { data: relationships = [], isLoading } = getAllUserAndTrainerList()

  const [viewMode, setViewMode] = useState(isMobile ? 'card' : 'table')
  const [searchQuery, setSearchQuery] = useState('')
  const [expandedRows, setExpandedRows] = useState({})
  const [hideExpiredClients, setHideExpiredClients] = useState(true)
  const [openDrawer, setOpenDrawer] = useState(false)
  const [newUser, setNewUser] = useState(EMPTY_USER)
  const [errors, setErrors] = useState({})

  const addOfflineClientMutation = useMutation({
    mutationFn: userData => axios.post('/userandtrainer/addofflineclient', userData),
    onSuccess: res => {
      if (!res.data?.ok) {
        setErrors(prev => ({ ...prev, general: res.data?.message }))
        return
      }
      toast.success(res.data?.message || 'Client added successfully')
      queryClient.invalidateQueries(['clients'])
      setOpenDrawer(false)
      setNewUser(EMPTY_USER)
      setErrors({})
    },
    onError: error => {
      setErrors(prev => ({
        ...prev,
        general: error.response?.data?.message || 'Failed to add client'
      }))
    }
  })

  const isTrialPackage = (() => {
    if (!currentUserPackages?.history?.length) return true
    const latestPackage = currentUserPackages.history[0]
    return (latestPackage?.packageInfo?.planBenefits?.clients ?? 0) <= 2
  })()

  const offlineClientsCount = (relationships || []).filter(rel => rel.type === 'offline').length
  const isAddButtonDisabled = isTrialPackage && offlineClientsCount >= 2

  const hasExpiredClients = useMemo(
    () =>
      (relationships || []).some(r => {
        const sub = r?.userInfo?.UserAndTrainerSubscription?.[0]
        return sub && new Date(sub.end_date) < new Date()
      }),
    [relationships]
  )

  const filteredRelationships = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return (relationships || []).filter(rel => {
      if (hideExpiredClients) {
        const sub = rel?.userInfo?.UserAndTrainerSubscription?.[0]
        if (sub && new Date(sub.end_date) < new Date()) return false
      }
      if (!q) return true
      const u = rel?.userInfo || {}
      return (
        `${u.first_name || ''} ${u.last_name || ''}`.toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q) ||
        (u.username || '').toLowerCase().includes(q)
      )
    })
  }, [relationships, hideExpiredClients, searchQuery])

  const handleSubmitOfflineClient = () => {
    if (isAddButtonDisabled) {
      setErrors({ general: 'Trial users can add up to 2 offline clients. Upgrade to add more.' })
      return
    }

    const nextErrors = {}
    if (!newUser.first_name.trim()) nextErrors.first_name = 'First name is required'
    if (!newUser.last_name.trim()) nextErrors.last_name = 'Last name is required'
    if (!newUser.username.trim()) nextErrors.username = 'Username is required'
    if (!newUser.email.trim()) nextErrors.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(newUser.email)) nextErrors.email = 'Enter a valid email'
    if (!newUser.password) nextErrors.password = 'Password is required'
    else if (newUser.password.length < 6) nextErrors.password = 'At least 6 characters required'
    if (newUser.password !== newUser.confirm_password) nextErrors.confirm_password = 'Passwords do not match'

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors)
      return
    }

    setErrors({})
    addOfflineClientMutation.mutate({
      first_name: newUser.first_name,
      last_name: newUser.last_name,
      email: newUser.email,
      password: newUser.password,
      username: newUser.username
    })
  }

  const toggleRow = id => setExpandedRows(prev => ({ ...prev, [id]: !prev[id] }))

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    )
  }

  const kpis = [
    {
      title: 'Total Clients',
      value: relationships.length,
      icon: <PersonRoundedIcon color='primary' />
    },
    {
      title: 'Active Diets',
      value: relationships.filter(r => r?.Assigned_Diet?.length > 0).length,
      icon: <RestaurantMenuRoundedIcon color='success' />
    },
    {
      title: 'Active Programs',
      value: relationships.filter(r => r?.Assigned_Program?.length > 0).length,
      icon: <FitnessCenterRoundedIcon color='info' />
    },
    {
      title: 'Expired Plans',
      value: relationships.filter(r => {
        const sub = r?.userInfo?.UserAndTrainerSubscription?.[0]
        return sub && new Date(sub.end_date) < new Date()
      }).length,
      icon: <TimerOffRoundedIcon color='error' />
    }
  ]

  return (
    <Box>
      <PageHeader
        title='Coach Dashboard'
        subtitle='Monitor client subscriptions, assigned plans, and roster growth.'
        actions={
          <Tooltip title={isAddButtonDisabled ? 'Trial accounts are limited to 2 offline clients' : ''}>
            <span>
              <Button
                variant='contained'
                startIcon={<AddRoundedIcon />}
                disabled={isAddButtonDisabled}
                onClick={() => setOpenDrawer(true)}
              >
                Add Offline Client
              </Button>
            </span>
          </Tooltip>
        }
      />

      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        {kpis.map(stat => (
          <Grid item xs={6} md={3} key={stat.title}>
            <Card variant='outlined' sx={{ borderRadius: 2.5 }}>
              <CardContent sx={{ p: 2.5 }}>
                <Stack direction='row' justifyContent='space-between' alignItems='center' mb={1}>
                  <Typography variant='body2' color='text.secondary' fontWeight={600}>
                    {stat.title}
                  </Typography>
                  {stat.icon}
                </Stack>
                <Typography variant='h4' fontWeight={800}>
                  {stat.value}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <ClientAcquisitionChart relationships={relationships} />

      {/* Client Roster Toolbar */}
      <Paper variant='outlined' sx={{ p: 2, mb: 2.5, borderRadius: 2 }}>
        <Stack
          direction={{ xs: 'column', sm: 'row' }}
          justifyContent='space-between'
          alignItems={{ xs: 'stretch', sm: 'center' }}
          gap={2}
        >
          <TextField
            size='small'
            placeholder='Search clients by name or email...'
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position='start'>
                  <SearchRoundedIcon fontSize='small' color='action' />
                </InputAdornment>
              )
            }}
            sx={{ minWidth: { sm: 280 } }}
          />

          <Stack direction='row' spacing={2} alignItems='center' justifyContent='space-between'>
            {hasExpiredClients && (
              <FormControlLabel
                control={
                  <Switch
                    size='small'
                    checked={hideExpiredClients}
                    onChange={e => setHideExpiredClients(e.target.checked)}
                  />
                }
                label={<Typography variant='body2'>Hide Expired</Typography>}
              />
            )}

            <ToggleButtonGroup
              size='small'
              value={viewMode}
              exclusive
              onChange={(_, val) => val && setViewMode(val)}
            >
              <ToggleButton value='table' aria-label='table view'>
                <ViewListRoundedIcon fontSize='small' />
              </ToggleButton>
              <ToggleButton value='card' aria-label='card view'>
                <ViewModuleRoundedIcon fontSize='small' />
              </ToggleButton>
            </ToggleButtonGroup>
          </Stack>
        </Stack>
      </Paper>

      {filteredRelationships.length === 0 ? (
        <EmptyState
          icon={<PersonRoundedIcon fontSize='large' />}
          title='No clients found'
          description={
            hideExpiredClients && hasExpiredClients
              ? 'All current clients have expired subscriptions. Toggle "Hide Expired" to view them.'
              : 'Add an offline client or share your trainer profile to onboard trainees.'
          }
          actionLabel={!isAddButtonDisabled ? 'Add Offline Client' : undefined}
          onAction={!isAddButtonDisabled ? () => setOpenDrawer(true) : undefined}
        />
      ) : viewMode === 'table' ? (
        <Card variant='outlined' sx={{ borderRadius: 2.5 }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Client</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Plan</TableCell>
                  <TableCell>Expiry</TableCell>
                  <TableCell align='center'>Diets</TableCell>
                  <TableCell align='center'>Programs</TableCell>
                  <TableCell align='right'>Details</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {filteredRelationships.map(rel => {
                  const u = rel.userInfo || {}
                  const sub = u.UserAndTrainerSubscription?.[0] || null
                  const isExpired = sub && new Date(sub.end_date) < new Date()
                  const isExpanded = Boolean(expandedRows[rel.id])

                  return (
                    <React.Fragment key={rel.id}>
                      <TableRow hover>
                        <TableCell>
                          <Stack
                            direction='row'
                            spacing={1.5}
                            alignItems='center'
                            sx={{ cursor: 'pointer' }}
                            onClick={() => navigateTo(`/${u.username}/view`)}
                          >
                            <Avatar
                              src={GET_AVATAR_COMPRESSED_URL(u?.avatar?.avatar_compressed ?? null)}
                              sx={{ width: 38, height: 38, bgcolor: 'primary.main' }}
                            >
                              {u.first_name?.[0]}
                              {u.last_name?.[0]}
                            </Avatar>
                            <Typography variant='subtitle2' fontWeight={600}>
                              {u.first_name} {u.last_name}
                            </Typography>
                          </Stack>
                        </TableCell>
                        <TableCell>{u.email}</TableCell>
                        <TableCell>
                          {sub ? (
                            <Chip size='small' label={sub.packageInfo?.title} color='primary' variant='outlined' />
                          ) : (
                            <Chip
                              size='small'
                              label={rel.type === 'offline' ? 'Offline' : 'None'}
                              variant='outlined'
                            />
                          )}
                        </TableCell>
                        <TableCell>
                          {sub ? (
                            <Typography variant='body2' color={isExpired ? 'error.main' : 'success.main'} fontWeight={600}>
                              {new Date(sub.end_date).toLocaleDateString()}
                            </Typography>
                          ) : (
                            '-'
                          )}
                        </TableCell>
                        <TableCell align='center'>{rel.Assigned_Diet?.length || 0}</TableCell>
                        <TableCell align='center'>{rel.Assigned_Program?.length || 0}</TableCell>
                        <TableCell align='right'>
                          <IconButton size='small' onClick={() => toggleRow(rel.id)}>
                            {isExpanded ? <ExpandLessRoundedIcon /> : <ExpandMoreRoundedIcon />}
                          </IconButton>
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell colSpan={7} sx={{ py: 0, borderBottom: isExpanded ? undefined : 'none' }}>
                          <Collapse in={isExpanded} timeout='auto' unmountOnExit>
                            <Box sx={{ py: 2.5 }}>
                              <AssignmentSummaryGrid relationship={rel} role='trainer' />
                            </Box>
                          </Collapse>
                        </TableCell>
                      </TableRow>
                    </React.Fragment>
                  )
                })}
              </TableBody>
            </Table>
          </TableContainer>
        </Card>
      ) : (
        <Grid container spacing={2.5}>
          {filteredRelationships.map(rel => (
            <Grid item xs={12} sm={6} lg={4} key={rel.id}>
              <ClientCard
                relationship={rel}
                expanded={Boolean(expandedRows[rel.id])}
                onToggleExpand={() => toggleRow(rel.id)}
              />
            </Grid>
          ))}
        </Grid>
      )}

      {/* Add Offline Client Drawer */}
      <Drawer
        anchor='right'
        open={openDrawer}
        onClose={() => setOpenDrawer(false)}
        PaperProps={{ sx: { width: { xs: '100%', sm: 400 }, p: 3 } }}
      >
        <Stack direction='row' justifyContent='space-between' alignItems='center' mb={2}>
          <Typography variant='h6' fontWeight={700}>
            Add Offline Client
          </Typography>
          <IconButton size='small' onClick={() => setOpenDrawer(false)}>
            <CloseRoundedIcon fontSize='small' />
          </IconButton>
        </Stack>

        <Stack spacing={2} sx={{ flexGrow: 1, overflowY: 'auto', pt: 1 }}>
          {errors.general && <Alert severity='error'>{errors.general}</Alert>}

          {[
            { name: 'first_name', label: 'First Name' },
            { name: 'last_name', label: 'Last Name' },
            { name: 'username', label: 'Username' },
            { name: 'email', label: 'Email', type: 'email' },
            { name: 'password', label: 'Password', type: 'password' },
            { name: 'confirm_password', label: 'Confirm Password', type: 'password' }
          ].map(field => (
            <TextField
              key={field.name}
              name={field.name}
              label={field.label}
              type={field.type || 'text'}
              size='small'
              fullWidth
              required
              value={newUser[field.name]}
              onChange={e => setNewUser(prev => ({ ...prev, [field.name]: e.target.value }))}
              error={Boolean(errors[field.name])}
              helperText={errors[field.name]}
            />
          ))}
        </Stack>

        <Stack direction='row' spacing={1.5} justifyContent='flex-end' sx={{ pt: 2, borderTop: '1px solid', borderColor: 'divider' }}>
          <Button onClick={() => setOpenDrawer(false)} color='inherit'>
            Cancel
          </Button>
          <Button
            variant='contained'
            onClick={handleSubmitOfflineClient}
            disabled={addOfflineClientMutation.isLoading}
          >
            {addOfflineClientMutation.isLoading ? 'Adding...' : 'Add Client'}
          </Button>
        </Stack>
      </Drawer>
    </Box>
  )
}

export default UserTrainerDashboard
