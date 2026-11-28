import React, { useMemo, useState } from 'react'
import { Box, Button, Chip, Grid, Stack, TextField, Tooltip, Typography } from '@mui/material'
import AddRoundedIcon from '@mui/icons-material/AddRounded'
import DynamicFormRoundedIcon from '@mui/icons-material/DynamicFormRounded'
import PersonAddAlt1RoundedIcon from '@mui/icons-material/PersonAddAlt1Rounded'
import QuestionAnswerRoundedIcon from '@mui/icons-material/QuestionAnswerRounded'
import useNavigateTo from '../components/useRouterPush'
import PageHeader from '../components/PageHeader'
import SearchToolbar from '../components/SearchToolbar'
import EntityCard from '../components/EntityCard'
import ConfirmDialog from '../components/ConfirmDialog'
import EmptyState from '../components/EmptyState'
import FormModal from '../components/FormModal'
import AssignDialog from './AssignDialog'
import ResponseDialouge from './componemts/ResponseDialouge'
import usePackagesEvents from '../user/hooks/usePackagesEvents'
import {
  assignUserToForms,
  getAllUserAndTrainerList,
  getAssignedFormList,
  unassignUserFromForms,
  useCreateForm,
  useDeleteForm,
  useFetchForms,
  useUpdateForm
} from './hooks/useDynamicForms'

const FORM_TEMPLATES = [
  'Client Onboarding Intake',
  'Weekly Check-In Survey',
  'PAR-Q Health Screening',
  'Nutrition & Lifestyle Questionnaire'
]

const DynamicFormsList = () => {
  const { isPackageExpired } = usePackagesEvents()
  const navigateTo = useNavigateTo()
  const { data: forms = [] } = useFetchForms()
  const createForm = useCreateForm()
  const updateForm = useUpdateForm()
  const deleteForm = useDeleteForm()
  const assignUser = assignUserToForms()
  const unassignUser = unassignUserFromForms()

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedForm, setSelectedForm] = useState(null)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [modalMode, setModalMode] = useState(null) // 'create' | 'rename' | null
  const [formName, setFormName] = useState('')

  const [selectedProgram, setSelectedProgram] = useState(null)
  const [openAssignDialog, setOpenAssignDialog] = useState(false)
  const [showResponseDialog, setShowResponseDialog] = useState(false)

  const { data: users = [] } = getAllUserAndTrainerList()
  const { data: assignedUsers = [] } = getAssignedFormList(selectedProgram?.id)

  const filteredForms = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) return forms || []
    return (forms || []).filter(form => (form.form_name || '').toLowerCase().includes(q))
  }, [forms, searchQuery])

  const openCreateModal = () => {
    setSelectedForm(null)
    setFormName('')
    setModalMode('create')
  }

  const openRenameModal = form => {
    setSelectedForm(form)
    setFormName(form.form_name || '')
    setModalMode('rename')
  }

  const handleSaveForm = () => {
    if (modalMode === 'rename' && selectedForm) {
      updateForm.mutate(
        { id: selectedForm.id, form_name: formName },
        {
          onSuccess: () => {
            setModalMode(null)
            setFormName('')
            setSelectedForm(null)
          }
        }
      )
    } else {
      createForm.mutate(
        { form_name: formName },
        {
          onSuccess: () => {
            setModalMode(null)
            setFormName('')
          }
        }
      )
    }
  }

  const handleDelete = () => {
    if (!selectedForm) return
    deleteForm.mutate(selectedForm.id, {
      onSuccess: () => {
        setDeleteDialogOpen(false)
        setSelectedForm(null)
      }
    })
  }

  return (
    <Box>
      <PageHeader
        title='Client Forms'
        subtitle='Create onboarding questionnaires and check-in forms, assign them to clients, and review responses.'
        actions={
          <Tooltip title={isPackageExpired ? 'Package expired. Please renew to add new forms.' : ''}>
            <span>
              <Button
                variant='contained'
                startIcon={<AddRoundedIcon />}
                onClick={openCreateModal}
                disabled={isPackageExpired}
              >
                New Form
              </Button>
            </span>
          </Tooltip>
        }
      />

      <SearchToolbar
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder='Search forms by name...'
        totalCount={filteredForms.length}
        countLabel={filteredForms.length === 1 ? 'form' : 'forms'}
      />

      {filteredForms.length === 0 ? (
        <EmptyState
          icon={<DynamicFormRoundedIcon fontSize='large' />}
          title={forms.length === 0 ? 'No forms created yet' : 'No matching forms'}
          description={
            forms.length === 0
              ? 'Create intake or weekly check-in forms to collect structured updates from your clients.'
              : 'Try a different search keyword.'
          }
          actionLabel={forms.length === 0 && !isPackageExpired ? 'Create First Form' : undefined}
          onAction={forms.length === 0 && !isPackageExpired ? openCreateModal : undefined}
        />
      ) : (
        <Grid container spacing={3}>
          {filteredForms.map(form => {
            const fieldCount = Array.isArray(form.form_data) ? form.form_data.length : 0
            return (
              <Grid item xs={12} sm={6} lg={4} key={form.id}>
                <EntityCard
                  title={form.form_name}
                  description={`${fieldCount} ${fieldCount === 1 ? 'question' : 'questions'} configured in this form.`}
                  icon={<DynamicFormRoundedIcon fontSize='small' />}
                  accentColor='info.main'
                  updatedAt={form.updated_at}
                  onClick={() => navigateTo(`forms/${form.id}`)}
                  menuItems={[
                    { label: 'Edit Questions', onClick: () => navigateTo(`forms/${form.id}`) },
                    { label: 'Rename', onClick: () => openRenameModal(form) },
                    {
                      label: 'Delete',
                      onClick: () => {
                        setSelectedForm(form)
                        setDeleteDialogOpen(true)
                      },
                      color: 'error.main'
                    }
                  ]}
                  actions={
                    <>
                      <Button
                        size='small'
                        variant='outlined'
                        startIcon={<QuestionAnswerRoundedIcon fontSize='small' />}
                        onClick={() => {
                          setSelectedProgram(form)
                          setShowResponseDialog(true)
                        }}
                        sx={{ flex: 1 }}
                      >
                        Responses
                      </Button>
                      <Tooltip title={isPackageExpired ? 'Package expired. Please renew to assign form.' : ''}>
                        <span style={{ flex: 1, display: 'flex' }}>
                          <Button
                            fullWidth
                            size='small'
                            variant='contained'
                            disabled={isPackageExpired}
                            startIcon={<PersonAddAlt1RoundedIcon fontSize='small' />}
                            onClick={() => {
                              setSelectedProgram(form)
                              setOpenAssignDialog(true)
                            }}
                          >
                            Assign
                          </Button>
                        </span>
                      </Tooltip>
                    </>
                  }
                />
              </Grid>
            )
          })}
        </Grid>
      )}

      <FormModal
        open={Boolean(modalMode)}
        onClose={() => setModalMode(null)}
        onSubmit={handleSaveForm}
        loading={createForm.isLoading || updateForm.isLoading}
        submitDisabled={!formName.trim()}
        submitLabel={modalMode === 'rename' ? 'Save Name' : 'Create Form'}
        title={modalMode === 'rename' ? 'Rename Form' : 'New Client Form'}
        subtitle={
          modalMode === 'rename'
            ? 'Update the display name for this form'
            : 'Give your form a name — then add questions in the builder'
        }
        icon={<DynamicFormRoundedIcon fontSize='small' />}
      >
        <Stack spacing={2.5}>
          {modalMode === 'create' && (
            <Box>
              <Typography variant='caption' color='text.secondary' fontWeight={600} display='block' mb={1}>
                QUICK TEMPLATES
              </Typography>
              <Stack direction='row' spacing={1} flexWrap='wrap' useFlexGap>
                {FORM_TEMPLATES.map(label => (
                  <Chip
                    key={label}
                    label={label}
                    size='small'
                    variant={formName === label ? 'filled' : 'outlined'}
                    color='primary'
                    clickable
                    onClick={() => setFormName(label)}
                  />
                ))}
              </Stack>
            </Box>
          )}

          <TextField
            autoFocus
            label='Form Name'
            placeholder='e.g., Client Onboarding Intake'
            fullWidth
            value={formName}
            onChange={e => setFormName(e.target.value)}
          />
        </Stack>
      </FormModal>

      <ConfirmDialog
        open={deleteDialogOpen}
        onClose={() => setDeleteDialogOpen(false)}
        onConfirm={handleDelete}
        title='Delete Form'
        description={`Are you sure you want to delete "${selectedForm?.form_name}"?`}
        confirmLabel='Delete'
        loading={deleteForm.isLoading}
      />

      {selectedProgram?.id && (
        <AssignDialog
          name='Form'
          isLoading={assignUser.status === 'pending' || unassignUser.status === 'pending'}
          programId={selectedProgram.id}
          open={openAssignDialog}
          onAssign={(program_id, assignedId) => assignUser.mutate({ program_id, assignedId })}
          onUnassign={assignedId => unassignUser.mutate(assignedId)}
          onClose={() => setOpenAssignDialog(false)}
          users={users}
          assignedUsers={assignedUsers}
        />
      )}

      {selectedProgram?.id && (
        <ResponseDialouge
          name='Form'
          formConfig={selectedProgram.form_data}
          formId={selectedProgram.id}
          open={showResponseDialog}
          onClose={() => setShowResponseDialog(false)}
          users={users}
        />
      )}
    </Box>
  )
}

export default DynamicFormsList
