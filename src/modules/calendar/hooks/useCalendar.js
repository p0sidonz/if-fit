import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import axios from '../../../utils/axios'

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || error?.message || fallback

export const serializeCalendarEvent = event => {
  if (!event) return {}
  const ext = event.extendedProps || {}

  return {
    id: Number(event.id),
    title: event.title ?? ext.title,
    start: event.start ? new Date(event.start).toISOString() : undefined,
    end: event.end ? new Date(event.end).toISOString() : undefined,
    allDay: Boolean(event.allDay),
    url: event.url || ext.url || undefined,
    props: ext.props || 'Event',
    description: ext.description || undefined
  }
}

export const useGetEvents = (selectedCalendars = []) => {
  const calendarsParam = Array.isArray(selectedCalendars) && selectedCalendars.length > 0
    ? selectedCalendars.join(',')
    : undefined

  return useQuery({
    queryKey: ['events', calendarsParam || 'all'],
    queryFn: async () => {
      const response = await axios.get('calender', {
        params: calendarsParam ? { calendars: calendarsParam } : undefined
      })
      return Array.isArray(response.data) ? response.data : []
    },
    retry: 1,
    staleTime: 2 * 60 * 1000
  })
}

export const useAddEvent = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async eventData => {
      const response = await axios.post('calender', eventData)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] })
      toast.success('Event added')
    },
    onError: error => {
      toast.error(getErrorMessage(error, 'Failed to add event'))
    }
  })
}

export const useUpdateEvent = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async eventData => {
      const { id, ...payload } = eventData
      const response = await axios.patch(`calender/${id}`, payload)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] })
      toast.success('Event updated')
    },
    onError: error => {
      toast.error(getErrorMessage(error, 'Failed to update event'))
    }
  })
}

export const useDeleteEvent = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async eventId => {
      const response = await axios.delete(`calender/${eventId}`)
      return response.data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['events'] })
      toast.success('Event deleted')
    },
    onError: error => {
      toast.error(getErrorMessage(error, 'Failed to delete event'))
    }
  })
}
