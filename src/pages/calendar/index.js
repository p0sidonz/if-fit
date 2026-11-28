import { useMemo, useState } from 'react'
import { Alert, Box, CircularProgress, useMediaQuery } from '@mui/material'
import AddEventSidebar from '../../modules/calendar/AddEventSidebar'
import SidebarLeft from '../../modules/calendar/SidebarLeft'
import Calendar from '../../modules/calendar/Calendar'
import {
  useAddEvent,
  useDeleteEvent,
  useGetEvents,
  useUpdateEvent
} from 'src/modules/calendar/hooks/useCalendar'
import { useSettings } from 'src/@core/hooks/useSettings'
import CalendarWrapper from 'src/@core/styles/libs/fullcalendar'

const calendarsColor = {
  Personal: 'error',
  Event: 'primary',
  ETC: 'info',
  Workout: 'success'
}

const ALL_CALENDARS = Object.keys(calendarsColor)

const AppCalendar = () => {
  const [leftSidebarOpen, setLeftSidebarOpen] = useState(false)
  const [addEventSidebarOpen, setAddEventSidebarOpen] = useState(false)
  const [selectedEvent, setSelectedEvent] = useState(null)
  const [selectedDate, setSelectedDate] = useState(null)
  const [selectedCalendars, setSelectedCalendars] = useState(ALL_CALENDARS)

  const { settings } = useSettings()
  const { data: events = [], isLoading, isError, error } = useGetEvents(selectedCalendars)
  const updateEventMutation = useUpdateEvent()
  const addEventMutation = useAddEvent()
  const deleteEventMutation = useDeleteEvent()

  const leftSidebarWidth = 260
  const addEventSidebarWidth = 400
  const { skin, direction } = settings
  const mdAbove = useMediaQuery(theme => theme.breakpoints.up('md'))

  const handleLeftSidebarToggle = () => setLeftSidebarOpen(prev => !prev)

  const handleAddEventSidebarToggle = () => {
    setAddEventSidebarOpen(prev => {
      if (prev) {
        setSelectedEvent(null)
        setSelectedDate(null)
      }
      return !prev
    })
  }

  const handleSelectCalendar = calendarId => {
    setSelectedCalendars(prev =>
      prev.includes(calendarId) ? prev.filter(id => id !== calendarId) : [...prev, calendarId]
    )
  }

  const handleAllCalendars = checked => {
    setSelectedCalendars(checked ? ALL_CALENDARS : [])
  }

  const formattedEvents = useMemo(() => {
    return (events || [])
      .filter(event => selectedCalendars.includes(event.props))
      .map(event =>
        event.props === 'Workout'
          ? { ...event, title: event.Workout?.title || 'Rest Day' }
          : event
      )
  }, [events, selectedCalendars])

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    )
  }

  if (isError) {
    return <Alert severity='error'>Failed to load calendar events: {error?.message || 'Unknown error'}</Alert>
  }

  return (
    <CalendarWrapper
      className='app-calendar'
      sx={{
        boxShadow: skin === 'bordered' ? 0 : 6,
        ...(skin === 'bordered' && { border: theme => `1px solid ${theme.palette.divider}` })
      }}
    >
      <SidebarLeft
        handleSelectCalendar={handleSelectCalendar}
        handleAllCalendars={handleAllCalendars}
        selectedCalendars={selectedCalendars}
        mdAbove={mdAbove}
        calendarsColor={calendarsColor}
        leftSidebarOpen={leftSidebarOpen}
        leftSidebarWidth={leftSidebarWidth}
        handleSelectEvent={setSelectedEvent}
        handleLeftSidebarToggle={handleLeftSidebarToggle}
        handleAddEventSidebarToggle={handleAddEventSidebarToggle}
      />
      <Box
        sx={{
          px: 5,
          pt: 3.75,
          flexGrow: 1,
          borderRadius: 1,
          boxShadow: 'none',
          backgroundColor: 'background.paper',
          ...(mdAbove ? { borderTopLeftRadius: 0, borderBottomLeftRadius: 0 } : {})
        }}
      >
        <Calendar
          events={formattedEvents}
          direction={direction}
          updateEvent={updateEventMutation.mutate}
          calendarsColor={calendarsColor}
          handleSelectEvent={setSelectedEvent}
          onDateSelect={setSelectedDate}
          handleLeftSidebarToggle={handleLeftSidebarToggle}
          handleAddEventSidebarToggle={handleAddEventSidebarToggle}
        />
      </Box>
      <AddEventSidebar
        setSelectedEvent={setSelectedEvent}
        selectedEvent={selectedEvent}
        defaultDate={selectedDate}
        addEvent={addEventMutation.mutateAsync}
        updateEvent={updateEventMutation.mutateAsync}
        deleteEvent={deleteEventMutation.mutateAsync}
        isSaving={addEventMutation.isLoading || updateEventMutation.isLoading}
        isDeleting={deleteEventMutation.isLoading}
        drawerWidth={addEventSidebarWidth}
        handleSelectEvent={setSelectedEvent}
        addEventSidebarOpen={addEventSidebarOpen}
        handleAddEventSidebarToggle={handleAddEventSidebarToggle}
      />
    </CalendarWrapper>
  )
}

export default AppCalendar
