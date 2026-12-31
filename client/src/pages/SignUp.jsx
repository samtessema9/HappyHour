import { Link as RouterLink, Navigate, useLocation } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import Link from '@mui/material/Link'
import TextField from '@mui/material/TextField'
import { api } from '../api'
import FormPage from '../components/FormPage'
import { useUser } from '../hooks/useUser'

const SignUp = () => {
  const { user, signIn } = useUser()
  const { state } = useLocation()
  const mutation = useMutation({
    mutationFn: (body) => api('/users/register', { method: 'POST', body }),
    onSuccess: signIn,
  })

  if (user) return <Navigate to={state?.from ?? '/'} replace />

  return (
    <FormPage
      title="Create an account"
      submitLabel="Create account"
      mutation={mutation}
      onSubmit={mutation.mutate}
      footer={
        <Link component={RouterLink} to="/signIn" state={state}>
          Already have an account? Sign in
        </Link>
      }
    >
      <TextField required name="name" label="Name" autoComplete="name" autoFocus />
      <TextField required name="userName" label="Username" autoComplete="username" />
      <TextField
        required
        name="password"
        label="Password"
        type="password"
        autoComplete="new-password"
        helperText="At least 6 characters"
        slotProps={{ htmlInput: { minLength: 6 } }}
      />
    </FormPage>
  )
}

export default SignUp
