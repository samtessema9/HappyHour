import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

// A narrow page with one form. onSubmit receives the field values by name.
const FormPage = ({ title, submitLabel, mutation, onSubmit, children, footer }) => (
  <Stack spacing={3} sx={{ maxWidth: 420, mx: 'auto', py: { sm: 4 } }}>
    <title>{`${title} | HappyHour`}</title>
    <Typography variant="h1">{title}</Typography>
    <Stack
      component="form"
      spacing={2}
      onSubmit={(event) => {
        event.preventDefault()
        onSubmit(Object.fromEntries(new FormData(event.currentTarget)))
      }}
    >
      {children}
      {mutation.isError && <Alert severity="error">{mutation.error.message}</Alert>}
      <Button type="submit" variant="contained" size="large" loading={mutation.isPending}>
        {submitLabel}
      </Button>
    </Stack>
    {footer}
  </Stack>
)

export default FormPage
