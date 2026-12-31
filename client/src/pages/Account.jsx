import { useMutation } from '@tanstack/react-query'
import Alert from '@mui/material/Alert'
import TextField from '@mui/material/TextField'
import { api } from '../api'
import DeleteButton from '../components/DeleteButton'
import FormPage from '../components/FormPage'
import { useUser } from '../hooks/useUser'

const Account = () => {
  const { user, setUser, signOut } = useUser()
  const mutation = useMutation({
    mutationFn: (body) => api('/users/me', { method: 'PATCH', body }),
    onSuccess: setUser,
  })
  const deletion = useMutation({ mutationFn: () => api('/users/me', { method: 'DELETE' }), onSuccess: signOut })

  return (
    <FormPage
      title="Account"
      submitLabel="Save"
      mutation={mutation}
      onSubmit={mutation.mutate}
      footer={
        <DeleteButton label="Delete account" question="Delete your account?" mutation={deletion}>
          Your account and favorites will be removed. This can&apos;t be undone.
        </DeleteButton>
      }
    >
      <TextField required name="name" label="Name" autoComplete="name" defaultValue={user.name} />
      <TextField required name="userName" label="Username" autoComplete="username" defaultValue={user.userName} />
      {mutation.isSuccess && <Alert severity="success">Saved</Alert>}
    </FormPage>
  )
}

export default Account
