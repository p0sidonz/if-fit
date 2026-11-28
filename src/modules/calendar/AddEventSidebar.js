import { forwardRef, useCallback, useEffect, useState } from 'react'
import Box from '@mui/material/Box'
import Button from '@mui/material/Button'
import Drawer from '@mui/material/Drawer'
import FormControl from '@mui/material/FormControl'
import FormControlLabel from '@mui/material/FormControlLabel'
import FormHelperText from '@mui/material/FormHelperText'
import IconButton from '@mui/material/IconButton'
import InputLabel from '@mui/material/InputLabel'
import MenuItem from '@mui/material/MenuItem'
import Select from '@mui/material/Select'
import Stack from '@mui/material/Stack'
import Switch from '@mui/material/Switch'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import LoadingButton from '@mui/lab/LoadingButton'
import DatePicker from 'react-datepicker'
import { Controller, useForm } from 'react-hook-form'
import Icon from 'src/@core/components/icon'
import DatePickerWrapper from 'src/@core/styles/libs/react-datepicker'
import { getAllUserAndTrainerList } from 'src/modules/diet/hooks/useDiet'
import ConfirmDialog from 'src/modules/components/ConfirmDialog'

const getDefaultState = (initialDate = null) => {
  const start = initialDate ? new Date(initialDate) : new Date()
  const end = initialDate ? new Date(initialDate) : new Date()
  return {
    url: '',
    title: '',
    guests: [],
    allDay: true,
    description: '',
    calendar: 'Event',
    startDate: start,
    endDate: end
  }
}

const PickersComponent = forwardRef(({ ...props }, ref) => (
  <TextField
    inputRef={ref}
    fullWidth
    size='small'
    {...props}
    label={props.label || ''}
    error={props.error}
  />
))

const AddEventSidebar = ({
  selectedEvent,
  defaultDate,
  drawerWidth,
  addEvent,
  updateEvent,
  deleteEvent,
  isSaving = false,
  isDeleting = false,
  handleSelectEvent,
  addEventSidebarOpen,
  handleAddEventSidebarToggle
}) => {
  const [userData, setUserData] = useState(null)
  const [values, setValues] = useState(() => getDefaultState(defaultDate))
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setUserData(JSON.parse(localStorage.getItem('userData') || 'null'))
    }
  }, [])

  const isTrainer = userData ? userData.role !== 'user' : false
  const { data: users = [] } = getAllUserAndTrainerList(isTrainer)

  const {
    control,
    setValue,
    clearErrors,
    handleSubmit,
    formState: { errors }
  } = useForm({ defaultValues: { title: '' } })

  const handleSidebarClose = useCallback(() => {
    setValues(getDefaultState())
    clearErrors()
    handleSelectEvent(null)
    handleAddEventSidebarToggle()
  }, [clearErrors, handleSelectEvent, handleAddEventSidebarToggle])

  const resetToStoredValues = useCallback(() => {
    if (!selectedEvent) return
    const ext = selectedEvent.extendedProps || {}
    const guests = (ext.UserCalendar || []).map(guest => guest.userId).filter(Boolean)

    setValue('title', selectedEvent.title || '')
    setValues({
      url: selectedEvent.url || '',
      title: selectedEvent.title || '',
      allDay: Boolean(selectedEvent.allDay),
      guests,
      description: ext.description || '',
      calendar: ext.props || 'Event',
      startDate: selectedEvent.start ? new Date(selectedEvent.start) : new Date(),
      endDate: selectedEvent.end
        ? new Date(selectedEvent.end)
        : selectedEvent.start
        ? new Date(selectedEvent.start)
        : new Date()
    })
  }, [selectedEvent, setValue])

  const resetToEmptyValues = useCallback(() => {
    setValue('title', '')
    setValues(getDefaultState(defaultDate))
  }, [setValue, defaultDate])

  useEffect(() => {
    if (addEventSidebarOpen) {
      if (selectedEvent) {
        resetToStoredValues()
      } else {
        resetToEmptyValues()
      }
    }
  }, [addEventSidebarOpen, selectedEvent, resetToStoredValues, resetToEmptyValues])

  const onSubmit = async data => {
    const payload = {
      url: values.url || undefined,
      title: data.title.trim(),
      start: values.startDate.toISOString(),
      end: values.endDate.toISOString(),
      allDay: Boolean(values.allDay),
      guests: isTrainer ? values.guests : undefined,
      props: values.calendar,
      description: values.description?.trim() || undefined
    }

    try {
      if (selectedEvent?.id) {
        await updateEvent({ id: Number(selectedEvent.id), ...payload })
      } else {
        await addEvent(payload)
      }
      handleSidebarClose()
    } catch {
      // Toast handled by React Query mutation
    }
  }

  const handleConfirmDelete = async () => {
    if (!selectedEvent?.id) return
    try {
      await deleteEvent(Number(selectedEvent.id))
      setConfirmDeleteOpen(false)
      handleSidebarClose()
    } catch {
      // Toast handled by React Query mutation
    }
  }

  return (
    <>
      <Drawer
        anchor='right'
        open={addEventSidebarOpen}
        onClose={handleSidebarClose}
        ModalProps={{ keepMounted: true }}
        sx={{ '& .MuiDrawer-paper': { width: ['100%', drawerWidth] } }}
      >
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            px: 3,
            py: 2,
            borderBottom: '1px solid',
            borderColor: 'divider',
            bgcolor: 'background.default'
          }}
        >
          <Typography variant='h6' fontWeight={700}>
            {selectedEvent ? 'Update Event' : 'Add Event'}
          </Typography>
          <Stack direction='row' spacing={1} alignItems='center'>
            {selectedEvent && (
              <IconButton
                size='small'
                color='error'
                onClick={() => setConfirmDeleteOpen(true)}
                aria-label='delete event'
              >
                <Icon icon='mdi:delete-outline' fontSize={20} />
              </IconButton>
            )}
            <IconButton size='small' onClick={handleSidebarClose} aria-label='close drawer'>
              <Icon icon='mdi:close' fontSize={20} />
            </IconButton>
          </Stack>
        </Box>

        <Box sx={{ p: 3, overflowY: 'auto' }}>
          <DatePickerWrapper>
            <form onSubmit={handleSubmit(onSubmit)} autoComplete='off'>
              <Stack spacing={2.5}>
                <FormControl fullWidth>
                  <Controller
                    name='title'
                    control={control}
                    rules={{ required: 'Title is required' }}
                    render={({ field: { value, onChange } }) => (
                      <TextField
                        size='small'
                        label='Event Title'
                        value={value}
                        onChange={onChange}
                        error={Boolean(errors.title)}
                      />
                    )}
                  />
                  {errors.title && (
                    <FormHelperText sx={{ color: 'error.main' }}>{errors.title.message}</FormHelperText>
                  )}
                </FormControl>

                <FormControl fullWidth size='small'>
                  <InputLabel id='event-calendar'>Category</InputLabel>
                  <Select
                    label='Category'
                    value={values.calendar}
                    labelId='event-calendar'
                    onChange={e => setValues(prev => ({ ...prev, calendar: e.target.value }))}
                  >
                    <MenuItem value='Personal'>Personal</MenuItem>
                    <MenuItem value='Event'>Event</MenuItem>
                    <MenuItem value='ETC'>ETC</MenuItem>
                  </Select>
                </FormControl>

                <DatePicker
                  selectsStart
                  id='event-start-date'
                  endDate={values.endDate}
                  selected={values.startDate}
                  startDate={values.startDate}
                  showTimeSelect={!values.allDay}
                  dateFormat={!values.allDay ? 'yyyy-MM-dd HH:mm' : 'yyyy-MM-dd'}
                  customInput={<PickersComponent label='Start Date' />}
                  onChange={date => {
                    if (!date) return
                    const nextStart = new Date(date)
                    setValues(prev => ({
                      ...prev,
                      startDate: nextStart,
                      endDate: nextStart > prev.endDate ? nextStart : prev.endDate
                    }))
                  }}
                />

                <DatePicker
                  selectsEnd
                  id='event-end-date'
                  endDate={values.endDate}
                  selected={values.endDate}
                  minDate={values.startDate}
                  startDate={values.startDate}
                  showTimeSelect={!values.allDay}
                  dateFormat={!values.allDay ? 'yyyy-MM-dd HH:mm' : 'yyyy-MM-dd'}
                  customInput={<PickersComponent label='End Date' />}
                  onChange={date => date && setValues(prev => ({ ...prev, endDate: new Date(date) }))}
                />

                <FormControlLabel
                  label='All Day'
                  control={
                    <Switch
                      checked={values.allDay}
                      onChange={e => setValues(prev => ({ ...prev, allDay: e.target.checked }))}
                    />
                  }
                />

                <TextField
                  fullWidth
                  size='small'
                  type='url'
                  label='Meeting / Event URL'
                  placeholder='https://...'
                  value={values.url}
                  onChange={e => setValues(prev => ({ ...prev, url: e.target.value }))}
                />

                {isTrainer && (
                  <FormControl fullWidth size='small'>
                    <InputLabel id='event-guests'>Invite Clients</InputLabel>
                    <Select
                      multiple
                      label='Invite Clients'
                      value={values.guests}
                      labelId='event-guests'
                      onChange={e => setValues(prev => ({ ...prev, guests: e.target.value }))}
                    >
                      {users.map(relation => {
                        const guestUser = relation?.userInfo
                        if (!guestUser) return null
                        return (
                          <MenuItem key={guestUser.id} value={guestUser.id}>
                            {`${guestUser.first_name || ''} ${guestUser.last_name || ''}`.trim() || guestUser.email}
                          </MenuItem>
                        )
                      })}
                    </Select>
                  </FormControl>
                )}

                <TextField
                  rows={3}
                  multiline
                  fullWidth
                  size='small'
                  label='Description'
                  value={values.description}
                  onChange={e => setValues(prev => ({ ...prev, description: e.target.value }))}
                />

                <Stack direction='row' spacing={1.5} pt={1}>
                  <LoadingButton loading={isSaving} type='submit' variant='contained' fullWidth>
                    {selectedEvent ? 'Save Changes' : 'Add Event'}
                  </LoadingButton>
                  <Button
                    variant='outlined'
                    color='secondary'
                    onClick={selectedEvent ? resetToStoredValues : resetToEmptyValues}
                  >
                    Reset
                  </Button>
                </Stack>
              </Stack>
            </form>
          </DatePickerWrapper>
        </Box>
      </Drawer>

      <ConfirmDialog
        open={confirmDeleteOpen}
        onClose={() => setConfirmDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
        title='Delete Event'
        description={`Are you sure you want to delete "${selectedEvent?.title || 'this event'}"?`}
        confirmLabel='Delete'
        loading={isDeleting}
      />
    </>
  )
}

export default AddEventSidebar
