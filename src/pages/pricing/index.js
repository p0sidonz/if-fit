import React, { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  CircularProgress,
  Divider,
  FormControlLabel,
  Grid,
  Link,
  Paper,
  Stack,
  Step,
  StepLabel,
  Stepper,
  Tab,
  Tabs,
  TextField,
  Typography
} from '@mui/material'
import DoneRoundedIcon from '@mui/icons-material/DoneRounded'
import BlankLayout from 'src/@core/layouts/BlankLayout'
import { useAuth } from 'src/hooks/useAuth'
import { useGetUpgradePackages, useHandleTrailSubscription } from 'src/modules/user/hooks/usePackages'
import { useCreateOrderTrainerPublicWithToken } from 'src/modules/payments/razorpay/useRazorPay'
import useRazorpay from 'react-razorpay'
import BillingAddressCardPublic from './BillingCardPublic'
import PlanSelectorGrid, { isIndianTimeZone } from 'src/modules/pricing/PlanSelectorGrid'

const STEPS = ['Select Plan', 'Account & Billing', 'Payment', 'Confirmation']

const isZeroPricePlan = plan =>
  plan?.title === 'Trial' &&
  (Number(plan?.monthly_price) === 0 || Number(plan?.yearlyPrice) === 0)

const CheckoutStepper = ({ userData, customToken, hasTrialAccess }) => {
  const auth = useAuth()
  const searchParams = useSearchParams()
  const pkgIdFromUrl = searchParams.get('packageId')
  const handleTrailSubscription = useHandleTrailSubscription()
  const [Razorpay] = useRazorpay()
  const { data: pricingPlans, isFetched } = useGetUpgradePackages()

  const [activeStep, setActiveStep] = useState(0)
  const [selectedPlan, setSelectedPlan] = useState(null)
  const [isExistingUser, setIsExistingUser] = useState(false)
  const [isModalDismissed, setIsModalDismissed] = useState(false)
  const [isPreviousButtonDisabled, setIsPreviousButtonDisabled] = useState(false)
  const [orderResponse, setOrderResponse] = useState(null)
  const [billingData, setBillingData] = useState({
    companyName: '',
    billingEmail: '',
    billingPhone: '',
    billingCountry: '',
    billingAddressLine1: '',
    billingState: '',
    billingZip: ''
  })
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    acceptTos: false
  })
  const [errors, setErrors] = useState({})
  const [isLoading, setIsLoading] = useState(false)
  const [authError, setAuthError] = useState('')
  const [authenticatedUser, setAuthenticatedUser] = useState(null)
  const [token, setToken] = useState(null)

  useEffect(() => {
    const storedToken = typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null
    const storedUserRaw = typeof window !== 'undefined' ? localStorage.getItem('userData') : null
    const storedUser = storedUserRaw ? JSON.parse(storedUserRaw) : null

    const resolvedToken = customToken || storedToken || null
    const resolvedUser = userData || auth?.user || storedUser || null

    if (resolvedToken) setToken(resolvedToken)
    if (resolvedUser) setAuthenticatedUser(resolvedUser)
  }, [customToken, userData, auth?.user])

  const isAuthenticated = Boolean(token && authenticatedUser)

  useEffect(() => {
    if (pkgIdFromUrl && pricingPlans?.result) {
      const selectedPackage = pricingPlans.result.find(plan => plan.id === parseInt(pkgIdFromUrl, 10))
      if (selectedPackage) {
        setSelectedPlan(selectedPackage)
        setActiveStep(1)
      }
    }
  }, [pkgIdFromUrl, pricingPlans])

  const createOrderTrainerPublicWithToken = useCreateOrderTrainerPublicWithToken(token)

  if (!isFetched) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
        <CircularProgress />
      </Box>
    )
  }

  const plans = pricingPlans?.result || []
  const sortedPlans = [...plans].sort((a, b) => (a.order ?? 99) - (b.order ?? 99))

  const handlePurchase = async () => {
    if (!selectedPlan) return

    if (isZeroPricePlan(selectedPlan)) {
      try {
        setIsLoading(true)
        const trialOrderId = `trial_${Date.now()}`
        const browserInfo = {
          userAgent: navigator.userAgent,
          language: navigator.language,
          platform: navigator.platform,
          screenResolution: `${window.screen.width}x${window.screen.height}`,
          timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
          referrer: document.referrer || 'direct',
          timestamp: new Date().toISOString()
        }

        const result = await handleTrailSubscription.mutateAsync({
          data: {
            order_id: trialOrderId,
            package_id: selectedPlan.id,
            browser_info: browserInfo,
            ip_address: window.location.hostname,
            page_url: window.location.href,
            user_email: authenticatedUser?.email,
            user_id: authenticatedUser?.id
          },
          token
        })

        if (result?.ok) {
          setOrderResponse({
            orderId: trialOrderId,
            paymentId: 'trial',
            signature: 'trial'
          })
          setActiveStep(3)
          return
        }
        setActiveStep(0)
      } catch (error) {
        setActiveStep(0)
        console.error('Error creating trial subscription:', error)
      } finally {
        setIsLoading(false)
      }
      return
    }

    try {
      const isIndia = isIndianTimeZone()
      const finalAmount = selectedPlan.isYearlyPlan
        ? isIndia && selectedPlan.lowIncomeCountryPrice
          ? parseInt(selectedPlan.lowIncomeCountryPrice, 10)
          : parseInt(selectedPlan.yearlyPrice, 10)
        : isIndia && selectedPlan.lowIncomeCountryPrice
        ? parseInt(selectedPlan.lowIncomeCountryPrice, 10)
        : parseInt(selectedPlan.monthly_price, 10)

      const order = await createOrderTrainerPublicWithToken.mutateAsync({
        packageId: selectedPlan.id,
        amount: finalAmount,
        currency: isIndia ? 'INR' : selectedPlan.currency || 'USD'
      })

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY,
        amount: order.amount * 100,
        currency: isIndia ? 'INR' : selectedPlan.currency || 'USD',
        name: selectedPlan.title,
        description: `Purchase of ${selectedPlan.title}`,
        order_id: order.id,
        notes: {
          isUpgradePlan: true,
          userId: authenticatedUser?.id,
          packageId: selectedPlan.id
        },
        prefill: {
          name: billingData.companyName,
          email: billingData.billingEmail,
          contact: billingData.billingPhone
        },
        theme: { color: '#666CFF' },
        modal: {
          ondismiss: () => setIsModalDismissed(true),
          escape: true,
          confirm_close: true
        },
        handler: response => {
          setOrderResponse({
            orderId: response.razorpay_order_id,
            paymentId: response.razorpay_payment_id,
            signature: response.razorpay_signature
          })
          setActiveStep(3)
        }
      }

      const rzp = new Razorpay(options)
      rzp && rzp.open()
      setActiveStep(2)
      setIsPreviousButtonDisabled(true)
    } catch (error) {
      console.error('Error creating order:', error)
    }
  }

  const handleNextStep = async () => {
    if (isZeroPricePlan(selectedPlan)) {
      await handlePurchase()
    } else {
      setActiveStep(prev => prev + 1)
    }
  }

  const validateForm = () => {
    const newErrors = {}
    if (!formData.email) newErrors.email = 'Email is required'
    else if (!/\S+@\S+\.\S+/.test(formData.email)) newErrors.email = 'Invalid email address'

    if (!formData.password) newErrors.password = 'Password is required'
    else if (formData.password.length < 6) newErrors.password = 'Password must be at least 6 characters'

    if (!isExistingUser) {
      if (!formData.firstName) newErrors.firstName = 'First name is required'
      if (!formData.lastName) newErrors.lastName = 'Last name is required'
      if (!formData.username) newErrors.username = 'Username is required'
      if (!formData.confirmPassword) newErrors.confirmPassword = 'Please confirm your password'
      else if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = 'Passwords do not match'
      if (!formData.acceptTos) newErrors.acceptTos = 'You must accept the Terms of Service'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleAuthSubmit = async e => {
    e.preventDefault()
    if (!validateForm()) return

    setIsLoading(true)
    setAuthError('')

    try {
      const result = isExistingUser
        ? await auth.handleLoginMinimal({ email: formData.email, password: formData.password })
        : await auth.handleRegisterMinimal({
            firstName: formData.firstName,
            lastName: formData.lastName,
            username: formData.username,
            email: formData.email,
            password: formData.password
          })

      if (!result?.success) {
        throw new Error(result?.error || 'Authentication failed')
      }

      setAuthenticatedUser(result.user)
      setToken(result.token)
    } catch (error) {
      setAuthError(error.message || 'Authentication failed. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  const handleInputChange = e => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  return (
    <Box sx={{ py: { xs: 2, md: 4 }, px: { xs: 1, sm: 2 }, maxWidth: 1180, mx: 'auto' }}>
      <Paper variant='outlined' sx={{ p: { xs: 2.5, sm: 4 }, borderRadius: 3 }}>
        <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: 4 }}>
          {STEPS.map(label => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {activeStep > 0 && activeStep < 3 && selectedPlan && (
          <Paper
            variant='outlined'
            sx={{
              p: 2,
              mb: 3,
              borderRadius: 2,
              bgcolor: 'action.hover',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: 1.5
            }}
          >
            <Stack direction='row' spacing={1.5} alignItems='center'>
              <Chip label='Selected Plan' size='small' color='primary' />
              <Typography variant='subtitle1' fontWeight={700}>
                {selectedPlan.title}
              </Typography>
              <Typography variant='body2' color='text.secondary'>
                {selectedPlan.subtitle}
              </Typography>
            </Stack>
            {activeStep === 1 && (
              <Button size='small' variant='text' onClick={() => setActiveStep(0)}>
                Change Plan
              </Button>
            )}
          </Paper>
        )}

        {activeStep === 0 && (
          <PlanSelectorGrid
            plans={sortedPlans}
            selectedPlan={selectedPlan}
            onSelectPlan={plan => {
              setSelectedPlan(plan)
              setActiveStep(1)
            }}
            hasTrialAccess={hasTrialAccess}
          />
        )}

        {activeStep === 1 && (
          <Box sx={{ maxWidth: 540, mx: 'auto' }}>
            {isAuthenticated ? (
              <Box>
                <Alert severity='success' variant='outlined' sx={{ mb: 3 }}>
                  Signed in as{' '}
                  <strong>
                    {authenticatedUser.first_name} {authenticatedUser.last_name}
                  </strong>{' '}
                  ({authenticatedUser.email}). Confirm your billing details below to continue.
                </Alert>
                <BillingAddressCardPublic
                  token={token}
                  callback={handleNextStep}
                  setBillingDataLocal={setBillingData}
                  handlePurchase={handlePurchase}
                />
              </Box>
            ) : (
              <Card variant='outlined' sx={{ borderRadius: 2.5 }}>
                <CardContent sx={{ p: 3 }}>
                  <Typography variant='h5' fontWeight={700} align='center' gutterBottom>
                    {isExistingUser ? 'Sign In to Continue' : 'Create Your Account'}
                  </Typography>
                  <Typography variant='body2' align='center' color='text.secondary' sx={{ mb: 3 }}>
                    {isExistingUser ? 'Use your existing iFetch.fit credentials' : 'Sign up to activate your selected plan'}
                  </Typography>

                  <Tabs
                    value={isExistingUser ? 0 : 1}
                    onChange={(_, v) => setIsExistingUser(v === 0)}
                    variant='fullWidth'
                    sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}
                  >
                    <Tab label='Sign In' />
                    <Tab label='Sign Up' />
                  </Tabs>

                  <Box component='form' noValidate onSubmit={handleAuthSubmit}>
                    <Grid container spacing={2}>
                      {!isExistingUser && (
                        <>
                          <Grid item xs={12} sm={6}>
                            <TextField
                              required
                              fullWidth
                              size='small'
                              label='First Name'
                              name='firstName'
                              value={formData.firstName}
                              onChange={handleInputChange}
                              error={!!errors.firstName}
                              helperText={errors.firstName}
                            />
                          </Grid>
                          <Grid item xs={12} sm={6}>
                            <TextField
                              required
                              fullWidth
                              size='small'
                              label='Last Name'
                              name='lastName'
                              value={formData.lastName}
                              onChange={handleInputChange}
                              error={!!errors.lastName}
                              helperText={errors.lastName}
                            />
                          </Grid>
                          <Grid item xs={12}>
                            <TextField
                              required
                              fullWidth
                              size='small'
                              label='Username'
                              name='username'
                              value={formData.username}
                              onChange={handleInputChange}
                              error={!!errors.username}
                              helperText={errors.username}
                            />
                          </Grid>
                        </>
                      )}

                      <Grid item xs={12}>
                        <TextField
                          required
                          fullWidth
                          size='small'
                          label='Email Address'
                          name='email'
                          type='email'
                          value={formData.email}
                          onChange={handleInputChange}
                          error={!!errors.email}
                          helperText={errors.email}
                        />
                      </Grid>

                      <Grid item xs={12}>
                        <TextField
                          required
                          fullWidth
                          size='small'
                          label='Password'
                          name='password'
                          type='password'
                          value={formData.password}
                          onChange={handleInputChange}
                          error={!!errors.password}
                          helperText={errors.password}
                        />
                      </Grid>

                      {!isExistingUser && (
                        <>
                          <Grid item xs={12}>
                            <TextField
                              required
                              fullWidth
                              size='small'
                              label='Confirm Password'
                              name='confirmPassword'
                              type='password'
                              value={formData.confirmPassword}
                              onChange={handleInputChange}
                              error={!!errors.confirmPassword}
                              helperText={errors.confirmPassword}
                            />
                          </Grid>
                          <Grid item xs={12}>
                            <FormControlLabel
                              control={
                                <Checkbox
                                  checked={formData.acceptTos}
                                  onChange={e => setFormData(prev => ({ ...prev, acceptTos: e.target.checked }))}
                                />
                              }
                              label={
                                <Typography variant='body2' color='text.secondary'>
                                  I agree to the{' '}
                                  <Link href='/terms'>Terms of Service</Link> and{' '}
                                  <Link href='/privacy'>Privacy Policy</Link>
                                </Typography>
                              }
                            />
                            {errors.acceptTos && (
                              <Typography variant='caption' color='error' display='block'>
                                {errors.acceptTos}
                              </Typography>
                            )}
                          </Grid>
                        </>
                      )}
                    </Grid>

                    {authError && (
                      <Alert severity='error' sx={{ mt: 2 }}>
                        {authError}
                      </Alert>
                    )}

                    <Button
                      type='submit'
                      fullWidth
                      variant='contained'
                      size='large'
                      disabled={isLoading}
                      sx={{ mt: 3 }}
                    >
                      {isLoading ? 'Processing...' : isExistingUser ? 'Sign In & Continue' : 'Create Account'}
                    </Button>
                  </Box>
                </CardContent>
              </Card>
            )}
          </Box>
        )}

        {activeStep === 2 && (
          <Box sx={{ maxWidth: 460, mx: 'auto', py: 3 }}>
            {isModalDismissed ? (
              <Alert
                severity='error'
                action={
                  <Button
                    color='inherit'
                    size='small'
                    onClick={() => {
                      setIsModalDismissed(false)
                      handlePurchase()
                    }}
                  >
                    Retry
                  </Button>
                }
              >
                Payment window was closed. Click Retry to open Razorpay again.
              </Alert>
            ) : (
              <Alert severity='info'>
                Payment window is open. Complete the Razorpay checkout to activate your plan.
              </Alert>
            )}
          </Box>
        )}

        {activeStep === 3 && orderResponse?.orderId && (
          <Box sx={{ maxWidth: 520, mx: 'auto', textAlign: 'center', py: 3 }}>
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                bgcolor: 'success.main',
                width: 64,
                height: 64,
                borderRadius: '50%',
                mx: 'auto',
                mb: 2
              }}
            >
              <DoneRoundedIcon sx={{ color: '#fff', fontSize: 32 }} />
            </Box>
            <Typography variant='h5' fontWeight={700} gutterBottom>
              Subscription Activated!
            </Typography>
            <Typography variant='body2' color='text.secondary' sx={{ mb: 2 }}>
              Order ID: <strong>{orderResponse.orderId}</strong>
            </Typography>
            <Alert severity='success' variant='outlined' sx={{ textAlign: 'left', mb: 3 }}>
              Your plan is active (usually instantly). If your trainer tools don&apos;t appear immediately, log out and log back in to refresh your session.
            </Alert>
            <Button
              variant='contained'
              onClick={() => {
                setIsModalDismissed(true)
                setActiveStep(0)
                setOrderResponse(null)
                setSelectedPlan(null)
                window.location.href = '/home'
              }}
            >
              Go to Dashboard
            </Button>
          </Box>
        )}

        {!isPreviousButtonDisabled && activeStep > 0 && activeStep < 2 && (
          <Divider sx={{ mt: 4, mb: 2 }} />
        )}
        {!isPreviousButtonDisabled && activeStep > 0 && activeStep < 2 && (
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button onClick={() => setActiveStep(prev => prev - 1)} color='inherit'>
              Back
            </Button>
          </Box>
        )}
      </Paper>
    </Box>
  )
}

CheckoutStepper.getLayout = page => <BlankLayout>{page}</BlankLayout>
CheckoutStepper.guestGuard = true

export default CheckoutStepper
