const userNavigation = () => {
  return [
    {
      sectionTitle: 'Overview'
    },
    {
      title: 'Dashboard',
      path: '/home',
      icon: 'mdi:view-dashboard-outline'
    },
    {
      title: 'Calendar',
      path: '/calendar',
      icon: 'mdi:calendar-outline'
    },
    {
      title: 'Chat',
      path: '/chat',
      icon: 'mdi:chat-outline'
    },
    {
      sectionTitle: 'Fitness & Tools'
    },
    {
      title: 'Exercises',
      path: '/excercises',
      icon: 'mdi:arm-flex-outline'
    },
    {
      title: 'Logs & Stats',
      path: '/logs-stats',
      icon: 'mdi:chart-line'
    },
    {
      title: 'Tools',
      path: '/tools',
      icon: 'mdi:calculator-variant-outline'
    },
    {
      title: 'Become a Trainer',
      path: '/pricing',
      icon: 'mdi:crown-outline'
    }
  ]
}

export default userNavigation
