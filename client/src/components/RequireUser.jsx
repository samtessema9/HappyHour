import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useUser } from '../hooks/useUser'
import Message from './Message'

// Sends signed-out visitors to sign in, then back to the page they wanted.
const RequireUser = () => {
  const { user, isPending, isError, refetch } = useUser()
  const location = useLocation()

  if (isPending) return null
  if (isError) return <Message title="We couldn't check your account" action="Try again" onAction={refetch} />
  return user ? <Outlet /> : <Navigate to="/signIn" replace state={{ from: location }} />
}

export default RequireUser
