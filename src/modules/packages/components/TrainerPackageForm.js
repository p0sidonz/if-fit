import React, { useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import {
  Box,
  FormControl,
  Grid,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  TextField,
  Typography
} from '@mui/material'
import 'react-draft-wysiwyg/dist/react-draft-wysiwyg.css'
import { EditorWrapper } from 'src/@core/styles/libs/react-draft-wysiwyg'
import { EditorState, convertFromRaw, convertToRaw } from 'draft-js'

const Editor = dynamic(() => import('react-draft-wysiwyg').then(mod => mod.Editor), { ssr: false })

const CURRENCIES = [
  { value: 'INR', label: '₹ (INR)', symbol: '₹' },
  { value: 'USD', label: '$ (USD)', symbol: '$' },
  { value: 'EUR', label: '€ (EUR)', symbol: '€' }
]

const CATEGORIES = ['Fitness', 'Nutrition', 'Yoga', 'Personal Training', 'Other']

const TrainerPackageForm = ({ formData, setFormData }) => {
  const [editorState, setEditorState] = useState(EditorState.createEmpty())
  const initialLoad = useRef(true)

  useEffect(() => {
    if (initialLoad.current && formData.description) {
      try {
        const contentState = convertFromRaw(JSON.parse(formData.description))
        setEditorState(EditorState.createWithContent(contentState))
      } catch {
        setEditorState(EditorState.createEmpty())
      }
      initialLoad.current = false
    }
  }, [formData.description])

  const handleChange = e => {
    const { name, value, type } = e.target
    const parsedValue = type === 'number' ? (value === '' ? '' : Number(value)) : value
    setFormData(prev => ({ ...prev, [name]: parsedValue }))
  }

  const onEditorStateChange = newEditorState => {
    setEditorState(newEditorState)
    const contentRaw = JSON.stringify(convertToRaw(newEditorState.getCurrentContent()))
    setFormData(prev => ({ ...prev, description: contentRaw }))
  }

  const currencySymbol = CURRENCIES.find(c => c.value === formData.currency)?.symbol || '₹'

  return (
    <Stack spacing={2.5}>
      <Grid container spacing={2}>
        <Grid item xs={12} sm={8}>
          <TextField
            autoFocus
            name='title'
            label='Package Title'
            placeholder='e.g., 12-Week Transformation Coaching'
            value={formData.title}
            onChange={handleChange}
            fullWidth
            required
          />
        </Grid>
        <Grid item xs={12} sm={4}>
          <FormControl fullWidth>
            <InputLabel>Category</InputLabel>
            <Select name='category' label='Category' value={formData.category || ''} onChange={handleChange}>
              {CATEGORIES.map(category => (
                <MenuItem key={category} value={category}>
                  {category}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
      </Grid>

      <Grid container spacing={2}>
        <Grid item xs={6} sm={3}>
          <FormControl fullWidth>
            <InputLabel>Currency</InputLabel>
            <Select name='currency' label='Currency' value={formData.currency || 'INR'} onChange={handleChange}>
              {CURRENCIES.map(option => (
                <MenuItem key={option.value} value={option.value}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={6} sm={3}>
          <TextField
            name='amount'
            label='Price'
            value={formData.amount}
            onChange={handleChange}
            fullWidth
            type='number'
            required
            InputProps={{
              startAdornment: <InputAdornment position='start'>{currencySymbol}</InputAdornment>
            }}
          />
        </Grid>
        <Grid item xs={6} sm={3}>
          <TextField
            name='discount'
            label='Discount'
            value={formData.discount}
            onChange={handleChange}
            fullWidth
            type='number'
            InputProps={{
              endAdornment: <InputAdornment position='end'>%</InputAdornment>
            }}
          />
        </Grid>
        <Grid item xs={6} sm={3}>
          <TextField
            name='validity'
            label='Duration'
            value={formData.validity}
            onChange={handleChange}
            fullWidth
            type='number'
            required
            InputProps={{
              endAdornment: <InputAdornment position='end'>days</InputAdornment>
            }}
          />
        </Grid>
      </Grid>

      <Grid container spacing={2}>
        <Grid item xs={12} sm={4}>
          <TextField
            name='session_count'
            label='Included Sessions'
            value={formData.session_count}
            onChange={handleChange}
            fullWidth
            type='number'
            InputProps={{
              endAdornment: <InputAdornment position='end'>sessions</InputAdornment>
            }}
          />
        </Grid>
        <Grid item xs={12} sm={8}>
          <TextField
            name='features'
            label='Highlights (one per line)'
            value={formData.features}
            onChange={handleChange}
            fullWidth
            multiline
            rows={2}
            placeholder={'Weekly check-in\nCustom diet & workout plan\n24/7 chat support'}
          />
        </Grid>
      </Grid>

      <Box>
        <Typography variant='caption' color='text.secondary' fontWeight={600} display='block' mb={1}>
          PACKAGE DESCRIPTION
        </Typography>
        <EditorWrapper
          sx={{
            '& .rdw-editor-wrapper': {
              border: '1px solid',
              borderColor: 'divider',
              borderRadius: 2,
              overflow: 'hidden'
            },
            '& .rdw-editor-toolbar': {
              p: '0.35rem 0.75rem !important',
              borderBottom: '1px solid',
              borderColor: 'divider',
              '& .rdw-option-wrapper': {
                minWidth: '1.25rem',
                borderRadius: '4px !important'
              },
              '& .rdw-inline-wrapper, & .rdw-text-align-wrapper': {
                mb: 0
              }
            },
            '& .rdw-editor-main': {
              px: '1rem',
              minHeight: '140px'
            }
          }}
        >
          <Editor
            editorState={editorState}
            onEditorStateChange={onEditorStateChange}
            toolbar={{
              options: ['inline', 'blockType', 'list', 'textAlign', 'history'],
              inline: { inDropdown: false },
              list: { inDropdown: true },
              textAlign: { inDropdown: true }
            }}
          />
        </EditorWrapper>
      </Box>
    </Stack>
  )
}

export default TrainerPackageForm
