import React from 'react'
import { Box, Chip, Grid, Paper, Stack, Typography } from '@mui/material'
import RestaurantMenuRoundedIcon from '@mui/icons-material/RestaurantMenuRounded'
import FitnessCenterRoundedIcon from '@mui/icons-material/FitnessCenterRounded'
import NoteAltOutlinedIcon from '@mui/icons-material/NoteAltOutlined'
import useNavigateTo from 'src/modules/components/useRouterPush'
import RenderFormTrainee from 'src/pages/home/RenderFormTrainee'

const SectionBox = ({ icon, title, emptyText, children }) => (
  <Paper
    variant='outlined'
    sx={{
      p: 2,
      height: '100%',
      borderRadius: 2,
      bgcolor: 'background.default'
    }}
  >
    <Stack direction='row' spacing={1} alignItems='center' mb={1.5}>
      {icon}
      <Typography variant='subtitle2' fontWeight={700}>
        {title}
      </Typography>
    </Stack>
    {children || (
      <Typography variant='body2' color='text.secondary'>
        {emptyText}
      </Typography>
    )}
  </Paper>
)

const AssignmentSummaryGrid = ({ relationship, role = 'trainer', userId }) => {
  const navigateTo = useNavigateTo()
  const diets = relationship?.Assigned_Diet || []
  const programs = relationship?.Assigned_Program || []
  const forms = relationship?.Assigned_Forms || []

  return (
    <Grid container spacing={2}>
      <Grid item xs={12} md={4}>
        <SectionBox
          icon={<RestaurantMenuRoundedIcon fontSize='small' color='primary' />}
          title='Assigned Diets'
          emptyText='No diets assigned'
        >
          {diets.length > 0 && (
            <Stack direction='row' flexWrap='wrap' gap={1}>
              {diets.map(diet => (
                <Chip
                  key={diet.id}
                  label={diet.dietInfo?.title}
                  size='small'
                  variant='outlined'
                  color='primary'
                  onClick={() =>
                    navigateTo(
                      role === 'user'
                        ? `/diet/${diet.dietInfo?.id}/${relationship.id}`
                        : `/diet/${diet.dietInfo?.id}`
                    )
                  }
                />
              ))}
            </Stack>
          )}
        </SectionBox>
      </Grid>

      <Grid item xs={12} md={4}>
        <SectionBox
          icon={<FitnessCenterRoundedIcon fontSize='small' color='primary' />}
          title='Assigned Programs'
          emptyText='No programs assigned'
        >
          {programs.length > 0 && (
            <Stack direction='row' flexWrap='wrap' gap={1}>
              {programs.map(program => (
                <Chip
                  key={program.id}
                  label={program.programInfo?.title}
                  size='small'
                  variant='outlined'
                  color='success'
                  onClick={() => navigateTo(`/program/${program.programInfo?.id}`)}
                />
              ))}
            </Stack>
          )}
        </SectionBox>
      </Grid>

      <Grid item xs={12} md={4}>
        <SectionBox
          icon={<NoteAltOutlinedIcon fontSize='small' color='primary' />}
          title='Assigned Forms'
          emptyText='No forms assigned'
        >
          {forms.length > 0 && (
            <Stack spacing={1}>
              {forms.map(form => (
                <Box key={form.id}>
                  <Chip
                    label={form.formInfo?.form_name}
                    size='small'
                    variant='outlined'
                    onClick={role === 'trainer' ? () => navigateTo(`/forms/${form.id}`) : undefined}
                  />
                  {role === 'user' && (
                    <Box sx={{ mt: 1 }}>
                      <RenderFormTrainee form={form} userId={userId} />
                    </Box>
                  )}
                </Box>
              ))}
            </Stack>
          )}
        </SectionBox>
      </Grid>
    </Grid>
  )
}

export default AssignmentSummaryGrid

