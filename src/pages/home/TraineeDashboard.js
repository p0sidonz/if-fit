import React, { useState } from 'react'
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Collapse,
  Grid,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
  useMediaQuery,
  useTheme
} from '@mui/material'
import PersonRoundedIcon from '@mui/icons-material/PersonRounded'
import RestaurantMenuRoundedIcon from '@mui/icons-material/RestaurantMenuRounded'
import FitnessCenterRoundedIcon from '@mui/icons-material/FitnessCenterRounded'
import ViewListRoundedIcon from '@mui/icons-material/ViewListRounded'
import ViewModuleRoundedIcon from '@mui/icons-material/ViewModuleRounded'
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded'
import ExpandLessRoundedIcon from '@mui/icons-material/ExpandLessRounded'
import useNavigateTo from 'src/modules/components/useRouterPush'
import { getAllTrainers } from 'src/modules/diet/hooks/useDiet'
import { GET_AVATAR_COMPRESSED_URL } from 'src/utils/utils'
import PageHeader from 'src/modules/components/PageHeader'
import EmptyState from 'src/modules/components/EmptyState'
import AssignmentSummaryGrid from 'src/modules/dashboard/AssignmentSummaryGrid'

const TrainerCard = ({ relationship, expanded, onToggleExpand }) => {
  const navigateTo = useNavigateTo()
  const trainer = relationship.trainerInfo || {}
  const sub = trainer.UserAndTrainerSubscription?.[0] || null
  const isExpired = sub && new Date(sub.end_date) < new Date()
  const initials = `${trainer.first_name?.[0] || ''}${trainer.last_name?.[0] || ''}`.toUpperCase()

  return (
    <Card variant='outlined' sx={{ height: '100%', borderRadius: 2.5 }}>
      <CardContent sx={{ p: 2.5 }}>
        <Stack direction='row' spacing={1.5} alignItems='center' mb={2}>
          <Avatar
            src={GET_AVATAR_COMPRESSED_URL(trainer?.avatar?.avatar_compressed)}
            sx={{ bgcolor: 'primary.main', color: '#fff', width: 44, height: 44, cursor: 'pointer' }}
            onClick={() => navigateTo(`/${trainer.username}/view`)}
          >
            {initials}
          </Avatar>
          <Box sx={{ minWidth: 0, flexGrow: 1 }}>
            <Typography
              variant='subtitle1'
              fontWeight={700}
              noWrap
              sx={{ cursor: 'pointer', '&:hover': { color: 'primary.main' } }}
              onClick={() => navigateTo(`/${trainer.username}/view`)}
            >
              {trainer.first_name} {trainer.last_name}
            </Typography>
            <Typography variant='caption' color='text.secondary' noWrap display='block'>
              {trainer.email}
            </Typography>
          </Box>
        </Stack>

        <Stack direction='row' spacing={1} alignItems='center' justifyContent='space-between' mb={2}>
          {sub ? (
            <>
              <Chip size='small' label={sub.packageInfo?.title || 'Subscription'} color={isExpired ? 'error' : 'primary'} variant='outlined' />
              <Typography variant='caption' color={isExpired ? 'error.main' : 'success.main'} fontWeight={600}>
                {isExpired ? 'Expired' : 'Expires'} {new Date(sub.end_date).toLocaleDateString()}
              </Typography>
            </>
          ) : (
            <Chip size='small' label='No Subscription' variant='outlined' />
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
          {expanded ? 'Hide Plans & Forms' : 'View Plans & Forms'}
        </Button>

        <Collapse in={expanded} unmountOnExit>
          <Box sx={{ mt: 2 }}>
            <AssignmentSummaryGrid relationship={relationship} role='user' userId={relationship.user_id || 14} />
          </Box>
        </Collapse>
      </CardContent>
    </Card>
  )
}

const TraineeDashboard = () => {
  const theme = useTheme()
  const isMobile = useMediaQuery(theme.breakpoints.down('md'))
  const navigateTo = useNavigateTo()
  const { data: relationships = [], isLoading } = getAllTrainers()

  const [viewMode, setViewMode] = useState(isMobile ? 'card' : 'table')
  const [expandedRows, setExpandedRows] = useState({})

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
      title: 'My Trainers',
      value: relationships.length,
      icon: <PersonRoundedIcon color='primary' />
    },
    {
      title: 'Active Diets',
      value: relationships.filter(r => r.Assigned_Diet?.length > 0).length,
      icon: <RestaurantMenuRoundedIcon color='success' />
    },
    {
      title: 'Active Programs',
      value: relationships.filter(r => r.Assigned_Program?.length > 0).length,
      icon: <FitnessCenterRoundedIcon color='info' />
    }
  ]

  return (
    <Box>
      <PageHeader
        title='Training Dashboard'
        subtitle='Access your assigned diets, workout programs, and coaching forms.'
      />

      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        {kpis.map(stat => (
          <Grid item xs={12} sm={4} key={stat.title}>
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

      <Box sx={{ mb: 2, display: 'flex', justifyContent: 'flex-end' }}>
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
      </Box>

      {relationships.length === 0 ? (
        <EmptyState
          icon={<PersonRoundedIcon fontSize='large' />}
          title='No trainers connected yet'
          description='Once you subscribe to a trainer, your assigned diets, programs, and forms will appear here.'
        />
      ) : viewMode === 'table' ? (
        <Card variant='outlined' sx={{ borderRadius: 2.5 }}>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow>
                  <TableCell>Trainer</TableCell>
                  <TableCell>Email</TableCell>
                  <TableCell>Subscription</TableCell>
                  <TableCell>Expiry</TableCell>
                  <TableCell align='center'>Diets</TableCell>
                  <TableCell align='center'>Programs</TableCell>
                  <TableCell align='right'>Details</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {relationships.map(rel => {
                  const trainer = rel.trainerInfo || {}
                  const sub = trainer.UserAndTrainerSubscription?.[0] || null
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
                            onClick={() => navigateTo(`/${trainer.username}/view`)}
                          >
                            <Avatar
                              src={GET_AVATAR_COMPRESSED_URL(trainer?.avatar?.avatar_compressed)}
                              sx={{ width: 38, height: 38, bgcolor: 'primary.main' }}
                            >
                              {trainer.first_name?.[0]}
                              {trainer.last_name?.[0]}
                            </Avatar>
                            <Typography variant='subtitle2' fontWeight={600}>
                              {trainer.first_name} {trainer.last_name}
                            </Typography>
                          </Stack>
                        </TableCell>
                        <TableCell>{trainer.email}</TableCell>
                        <TableCell>
                          {sub ? (
                            <Chip size='small' label={sub.packageInfo?.title} color='primary' variant='outlined' />
                          ) : (
                            <Chip
                              size='small'
                              label={rel.type === 'offline' ? 'Offline' : 'No Subscription'}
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
                              <AssignmentSummaryGrid relationship={rel} role='user' userId={rel.user_id || 14} />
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
          {relationships.map(rel => (
            <Grid item xs={12} sm={6} lg={4} key={rel.id}>
              <TrainerCard
                relationship={rel}
                expanded={Boolean(expandedRows[rel.id])}
                onToggleExpand={() => toggleRow(rel.id)}
              />
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  )
}

export default TraineeDashboard
