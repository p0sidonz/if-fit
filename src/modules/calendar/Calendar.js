import { useEffect, useRef, useState } from 'react'
import FullCalendar from '@fullcalendar/react'
import listPlugin from '@fullcalendar/list'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import bootstrap5Plugin from '@fullcalendar/bootstrap5'
import interactionPlugin from '@fullcalendar/interaction'
import 'bootstrap-icons/font/bootstrap-icons.css'
import ShowWorkout from './ShowWorkout'
import { serializeCalendarEvent } from './hooks/useCalendar'

const Calendar = ({
  events,
  direction,
  calendarsColor,
  updateEvent,
  handleSelectEvent,
  handleLeftSidebarToggle,
  handleAddEventSidebarToggle,
  onDateSelect
}) => {
  const calendarRef = useRef(null)
  const [calendarApi, setCalendarApi] = useState(null)
  const [showWorkoutDialog, setShowWorkoutDialog] = useState(false)
  const [selectedWorkout, setSelectedWorkout] = useState(null)

  useEffect(() => {
    if (calendarRef.current && !calendarApi) {
      setCalendarApi(calendarRef.current.getApi())
    }
  }, [calendarApi])

  const handleDragOrResize = info => {
    const payload = serializeCalendarEvent(info.event)
    updateEvent(payload, {
      onError: () => {
        info.revert?.()
      }
    })
  }

  const calendarOptions = {
    events: events || [],
    plugins: [interactionPlugin, dayGridPlugin, timeGridPlugin, listPlugin, bootstrap5Plugin],
    initialView: 'dayGridMonth',
    headerToolbar: {
      start: 'sidebarToggle, prev, next, title',
      end: 'dayGridMonth,timeGridWeek,timeGridDay,listMonth'
    },
    views: {
      week: {
        titleFormat: { year: 'numeric', month: 'long', day: 'numeric' }
      }
    },
    editable: true,
    eventResizableFromStart: true,
    dragScroll: true,
    dayMaxEvents: 2,
    navLinks: true,
    eventClassNames({ event: calendarEvent }) {
      const colorName = calendarsColor[calendarEvent._def.extendedProps.props] || 'primary'
      return [`bg-${colorName}`]
    },
    eventClick(info) {
      const clickedEvent = info.event
      if (clickedEvent.extendedProps?.props === 'Workout') {
        info.jsEvent?.preventDefault()
        if (clickedEvent.extendedProps?.Workout?.id) {
          setSelectedWorkout(clickedEvent.extendedProps.Workout)
          setShowWorkoutDialog(true)
        }
        return
      }
      handleSelectEvent(clickedEvent)
      handleAddEventSidebarToggle()
    },
    customButtons: {
      sidebarToggle: {
        icon: 'bi bi-list',
        click() {
          handleLeftSidebarToggle()
        }
      }
    },
    dateClick(info) {
      handleSelectEvent(null)
      onDateSelect?.(info.date)
      handleAddEventSidebarToggle()
    },
    eventDrop: handleDragOrResize,
    eventResize: handleDragOrResize,
    ref: calendarRef,
    direction
  }

  return (
    <>
      <FullCalendar {...calendarOptions} />
      <ShowWorkout
        open={showWorkoutDialog}
        onClose={() => {
          setShowWorkoutDialog(false)
          setSelectedWorkout(null)
        }}
        workout_id={selectedWorkout?.id}
        workoutTitle={selectedWorkout?.title}
      />
    </>
  )
}

export default Calendar
