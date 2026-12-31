import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import Alert from '@mui/material/Alert'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogTitle from '@mui/material/DialogTitle'
import TextField from '@mui/material/TextField'
import { api } from '../api'
import FormPage from '../components/FormPage'
import { useUser } from '../hooks/useUser'

const DeleteAccount = ({ onDeleted }) => {
  const [isOpen, setIsOpen] = useState(false)
  const mutation = useMutation({
    mutationFn: () => api('/users/me', { method: 'DELETE' }),
    onSuccess: onDeleted,
  })

  return (
    <>
      <Button color="error" onClick={() => { mutation.reset(); setIsOpen(true) }} sx={{ alignSelf: 'start' }}>
        Delete account
      </Button>
      <Dialog open={isOpen} onClose={() => setIsOpen(false)}>
        <DialogTitle>Delete your account?</DialogTitle>
        <DialogContent>
          Your account and favorites will be removed. This can&apos;t be undone.
          {mutation.isError && <Alert severity="error">{mutation.error.message}</Alert>}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setIsOpen(false)}>Keep account</Button>
          <Button color="error" variant="contained" loading={mutation.isPending} onClick={() => mutation.mutate()}>
            Delete account
          </Button>
        </DialogActions>
      </Dialog>
    </>
  )
}

const Account = () => {
  const { user, setUser, signOut } = useUser()
  const mutation = useMutation({
    mutationFn: (body) => api('/users/me', { method: 'PATCH', body }),
    onSuccess: setUser,
  })

  return (
    <FormPage
      title="Account"
      submitLabel="Save"
      mutation={mutation}
      onSubmit={mutation.mutate}
      footer={<DeleteAccount onDeleted={signOut} />}
    >
      <TextField required name="name" label="Name" autoComplete="name" defaultValue={user.name} />
      <TextField required name="userName" label="Username" autoComplete="username" defaultValue={user.userName} />
      {mutation.isSuccess && <Alert severity="success">Saved</Alert>}
    </FormPage>
  )
}

export default Account
