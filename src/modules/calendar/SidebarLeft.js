import Button from '@mui/material/Button'
import Checkbox from '@mui/material/Checkbox'
import Divider from '@mui/material/Divider'
import Drawer from '@mui/material/Drawer'
import FormControlLabel from '@mui/material/FormControlLabel'
import Typography from '@mui/material/Typography'
import AddRoundedIcon from '@mui/icons-material/AddRounded'

const SidebarLeft = ({
  selectedCalendars = [],
  mdAbove,
  calendarsColor,
  leftSidebarOpen,
  leftSidebarWidth,
  handleSelectEvent,
  handleSelectCalendar,
  handleAllCalendars,
  handleLeftSidebarToggle,
  handleAddEventSidebarToggle
}) => {
  const colorsArr = calendarsColor ? Object.entries(calendarsColor) : []
  if (!colorsArr.length) return null

  const allSelected = selectedCalendars.length === colorsArr.length

  const handleNewEvent = () => {
    handleSelectEvent(null)
    handleAddEventSidebarToggle()
  }

  return (
    <Drawer
      open={leftSidebarOpen}
      onClose={handleLeftSidebarToggle}
      variant={mdAbove ? 'permanent' : 'temporary'}
      ModalProps={{
        disablePortal: true,
        disableAutoFocus: true,
        disableScrollLock: true,
        keepMounted: true
      }}
      sx={{
        zIndex: 2,
        display: 'block',
        position: mdAbove ? 'static' : 'absolute',
        '& .MuiDrawer-paper': {
          borderRadius: 1,
          boxShadow: 'none',
          width: leftSidebarWidth,
          borderTopRightRadius: 0,
          alignItems: 'flex-start',
          borderBottomRightRadius: 0,
          p: theme => theme.spacing(4),
          zIndex: mdAbove ? 2 : 'drawer',
          position: mdAbove ? 'static' : 'absolute'
        },
        '& .MuiBackdrop-root': {
          borderRadius: 1,
          position: 'absolute'
        }
      }}
    >
      <Button fullWidth variant='contained' startIcon={<AddRoundedIcon />} onClick={handleNewEvent}>
        Add Event
      </Button>

      <Divider sx={{ width: '100%', my: 3 }} />

      <Typography variant='caption' color='text.secondary' fontWeight={700} sx={{ mb: 1.5, letterSpacing: '0.06em' }}>
        CALENDARS
      </Typography>

      <FormControlLabel
        label='View All'
        sx={{ mb: 0.5 }}
        control={
          <Checkbox
            color='secondary'
            checked={allSelected}
            onChange={e => handleAllCalendars?.(e.target.checked)}
          />
        }
      />

      {colorsArr.map(([key, value]) => (
        <FormControlLabel
          key={key}
          label={key}
          sx={{ mb: 0.5 }}
          control={
            <Checkbox
              color={value}
              checked={selectedCalendars.includes(key)}
              onChange={() => handleSelectCalendar(key)}
            />
          }
        />
      ))}
    </Drawer>
  )
}

export default SidebarLeft
