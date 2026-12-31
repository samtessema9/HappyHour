import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import TextField from '@mui/material/TextField'
import { api } from '../api'
import { useUser } from '../hooks/useUser'

const ReportButton = ({ venue }) => {
  const { user } = useUser()
  const navigate = useNavigate()
  const location = useLocation()
  const [isOpen, setIsOpen] = useState(false)
  const report = useMutation({
    mutationFn: (message) => api(`/venues/${venue._id}/reports`, { method: 'POST', body: { message } }),
    onSuccess: () => setIsOpen(false),
  })

  const open = () => {
    if (!user) return navigate('/signIn', { state: { from: location } })
    report.reset()
    setIsOpen(true)
  }

  if (report.isSuccess) return <Alert severity="success">Thanks, we&apos;ll check it.</Alert>

  return (
    <>
      <Button size="small" onClick={open}>
        Report a change
      </Button>
      <Dialog open={isOpen} onClose={() => setIsOpen(false)} fullWidth maxWidth="xs">
        <form
          onSubmit={(event) => {
            event.preventDefault()
            report.mutate(new FormData(event.currentTarget).get('message'))
          }}
        >
          <DialogTitle>What has changed?</DialogTitle>
          <DialogContent>
            <TextField
              required
              autoFocus
              multiline
              minRows={3}
              name="message"
              placeholder="Happy hour now ends at 7 PM on Fridays"
              slotProps={{ htmlInput: { maxLength: 500, 'aria-label': 'What has changed' } }}
            />
            {report.isError && <Alert severity="error">{report.error.message}</Alert>}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setIsOpen(false)}>Cancel</Button>
            <Button type="submit" variant="contained" loading={report.isPending}>
              Send
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </>
  )
}

export default ReportButton
