const navigation = () => {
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
      sectionTitle: 'Coaching Studio'
    },
    {
      title: 'Programs',
      path: '/program',
      icon: 'mdi:clipboard-list-outline'
    },
    {
      title: 'Workouts',
      path: '/workout',
      icon: 'mdi:dumbbell'
    },
    {
      title: 'Diets',
      path: '/diet',
      icon: 'mdi:food-apple-outline'
    },
    {
      title: 'Exercises',
      path: '/excercises',
      icon: 'mdi:arm-flex-outline'
    },
    {
      title: 'Forms',
      path: '/forms',
      icon: 'mdi:form-select'
    },
    {
      title: 'Packages',
      path: '/packages',
      icon: 'mdi:package-variant-closed'
    },
    {
      sectionTitle: 'Tracking & Account'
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
      title: 'Upgrade Plan',
      path: '/pricing',
      icon: 'mdi:crown-outline'
    }
  ]
}

export default navigation
