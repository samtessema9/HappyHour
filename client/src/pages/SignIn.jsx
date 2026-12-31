import { Link as RouterLink, Navigate, useLocation } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import Link from '@mui/material/Link'
import TextField from '@mui/material/TextField'
import { api } from '../api'
import FormPage from '../components/FormPage'
import { useUser } from '../hooks/useUser'

const SignIn = () => {
  const { user, signIn } = useUser()
  const { state } = useLocation()
  const mutation = useMutation({
    mutationFn: (body) => api('/users/login', { method: 'POST', body }),
    onSuccess: signIn,
  })

  if (user) return <Navigate to={state?.from ?? '/'} replace />

  return (
    <FormPage
      title="Sign in"
      submitLabel="Sign in"
      mutation={mutation}
      onSubmit={mutation.mutate}
      footer={
        <Link component={RouterLink} to="/signUp" state={state}>
          New here? Create an account
        </Link>
      }
    >
      <TextField required name="userName" label="Username" autoComplete="username" autoFocus />
      <TextField required name="password" label="Password" type="password" autoComplete="current-password" />
    </FormPage>
  )
}

export default SignIn
