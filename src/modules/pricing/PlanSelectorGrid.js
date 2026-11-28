import React from 'react'
import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Chip,
  Divider,
  Grid,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Stack,
  Typography
} from '@mui/material'
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded'
import RemoveCircleOutlineRoundedIcon from '@mui/icons-material/RemoveCircleOutlineRounded'
import StarRoundedIcon from '@mui/icons-material/StarRounded'

export const isIndianTimeZone = () => {
  if (typeof window === 'undefined') return false
  return new Date().getTimezoneOffset() === -330
}

const formatBenefitLabel = (key, value) => {
  const label = key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())
  if (key === 'clients') {
    return Number(value) > 50 ? 'Unlimited Clients' : `Up to ${value} Clients`
  }
  if (typeof value === 'boolean') {
    return label
  }
  return `${label}: ${value}`
}

const PlanSelectorGrid = ({
  plans = [],
  selectedPlan,
  onSelectPlan,
  isTrialAvailable = false,
  hasTrialAccess = false
}) => {
  const isIndia = isIndianTimeZone()
  const currencySymbol = isIndia ? '₹' : '$'

  return (
    <Box sx={{ width: '100%' }}>
      <Box sx={{ textAlign: 'center', mb: 4 }}>
        <Typography variant='h4' fontWeight={700} gutterBottom>
          Simple, Transparent Plans
        </Typography>
        <Typography variant='body1' color='text.secondary' sx={{ maxWidth: 560, mx: 'auto' }}>
          Start free with a 1-month trainer trial or unlock unlimited coaching tools as your client roster grows.
        </Typography>
      </Box>

      <Grid container spacing={3} alignItems='stretch'>
        {plans.map(plan => {
          const isSelected = selectedPlan?.id === plan.id || selectedPlan?.title === plan.title
          const isTrial = plan.title === 'Trial'
          const trialDisabled = isTrial && (isTrialAvailable || hasTrialAccess)
          const isFree = !plan.isYearlyPlan && Number(plan.monthly_price) === 0

          const activePrice = plan.isYearlyPlan
            ? isIndia && plan.lowIncomeCountryPrice
              ? plan.lowIncomeCountryPrice
              : plan.yearlyPrice
            : isIndia && plan.lowIncomeCountryPrice
            ? plan.lowIncomeCountryPrice
            : plan.monthly_price

          const originalPrice =
            isIndia && plan.lowIncomeCountryPrice
              ? plan.original_lowIncomeCountryPrice
              : plan.original_price

          const benefits = Object.entries(plan.planBenefits || {})

          return (
            <Grid item xs={12} md={4} key={plan.id || plan.title}>
              <Card
                variant='outlined'
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  position: 'relative',
                  borderRadius: 3,
                  borderWidth: isSelected || plan.popular ? 2 : 1,
                  borderColor: isSelected
                    ? 'primary.main'
                    : plan.popular
                    ? 'primary.light'
                    : 'divider',
                  opacity: trialDisabled ? 0.72 : 1,
                  transition: 'transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease',
                  boxShadow: plan.popular ? '0 10px 30px rgba(99, 102, 241, 0.12)' : 'none',
                  '&:hover': trialDisabled
                    ? {}
                    : {
                        transform: 'translateY(-3px)',
                        boxShadow: '0 12px 28px rgba(15, 23, 42, 0.08)'
                      }
                }}
              >
                <CardContent sx={{ p: 3, flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                  <Stack direction='row' justifyContent='space-between' alignItems='center' mb={1.5} minHeight={28}>
                    <Typography variant='h5' fontWeight={700}>
                      {plan.title}
                    </Typography>
                    {plan.popular && (
                      <Chip
                        size='small'
                        color='primary'
                        icon={<StarRoundedIcon fontSize='small' />}
                        label='Popular'
                      />
                    )}
                    {isTrial && !plan.popular && (
                      <Chip size='small' variant='outlined' label='1 Month Free' />
                    )}
                  </Stack>

                  <Typography variant='body2' color='text.secondary' sx={{ minHeight: 40, mb: 2 }}>
                    {plan.subtitle}
                  </Typography>

                  <Box sx={{ my: 1.5 }}>
                    <Stack direction='row' alignItems='baseline' spacing={1}>
                      {originalPrice && (
                        <Typography
                          variant='h6'
                          color='text.disabled'
                          sx={{ textDecoration: 'line-through', fontWeight: 500 }}
                        >
                          {currencySymbol}
                          {originalPrice}
                        </Typography>
                      )}
                      <Typography variant='h3' fontWeight={800} color='text.primary'>
                        {isFree ? 'Free' : `${currencySymbol}${activePrice}`}
                      </Typography>
                      {!isFree && (
                        <Typography variant='body2' color='text.secondary'>
                          /{plan.isYearlyPlan ? 'year' : 'month'}
                        </Typography>
                      )}
                    </Stack>
                  </Box>

                  <Divider sx={{ my: 2 }} />

                  <List dense disablePadding sx={{ flexGrow: 1 }}>
                    {benefits.map(([key, value]) => {
                      const enabled = typeof value === 'boolean' ? value : true
                      return (
                        <ListItem key={key} disableGutters sx={{ py: 0.6 }}>
                          <ListItemIcon sx={{ minWidth: 32 }}>
                            {enabled ? (
                              <CheckCircleRoundedIcon fontSize='small' color='success' />
                            ) : (
                              <RemoveCircleOutlineRoundedIcon fontSize='small' color='disabled' />
                            )}
                          </ListItemIcon>
                          <ListItemText
                            primary={formatBenefitLabel(key, value)}
                            primaryTypographyProps={{
                              variant: 'body2',
                              color: enabled ? 'text.primary' : 'text.disabled',
                              fontWeight: enabled ? 500 : 400
                            }}
                          />
                        </ListItem>
                      )
                    })}
                  </List>

                  {isTrial && isTrialAvailable && !hasTrialAccess && (
                    <Typography variant='caption' color='error' sx={{ mt: 1.5 }}>
                      You have already availed the trial plan.
                    </Typography>
                  )}
                </CardContent>

                <CardActions sx={{ p: 3, pt: 0 }}>
                  <Button
                    fullWidth
                    size='large'
                    variant={isSelected ? 'contained' : plan.popular ? 'contained' : 'outlined'}
                    color='primary'
                    disabled={trialDisabled}
                    onClick={() => onSelectPlan(plan)}
                  >
                    {trialDisabled
                      ? 'Already Availed'
                      : isSelected
                      ? 'Selected Plan'
                      : isFree
                      ? 'Start Free Trial'
                      : 'Choose Plan'}
                  </Button>
                </CardActions>
              </Card>
            </Grid>
          )
        })}
      </Grid>
    </Box>
  )
}

export default PlanSelectorGrid

