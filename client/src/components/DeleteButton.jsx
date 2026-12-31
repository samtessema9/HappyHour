import { useState } from 'react'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'

// A delete button that asks first. The children explain what will be lost.
const DeleteButton = ({ label, question, mutation, children }) => {
  const [isOpen, setIsOpen] = useState(false)
  const open = () => {
    mutation.reset()
    setIsOpen(true)
  }
  const close = () => setIsOpen(false)

  return (
    <>
      <Button color="error" onClick={open} sx={{ alignSelf: 'start' }}>
        {label}
      </Button>
      <Dialog open={isOpen} onClose={close}>
        <DialogTitle>{question}</DialogTitle>
        <DialogContent>
          {children}
          {mutation.isError && <Alert severity="error">{mutation.error.message}</Alert>}
        </DialogContent>
        <DialogActions>
          <Button onClick={close}>Cancel</Button>
          <Button color="error" variant="contained" loading={mutation.isPending} onClick={() => mutation.mutate()}>
            {label}
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

export default DeleteButton
