import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useUser } from '../hooks/useUser'

// Sends signed-out visitors to sign in, then back to the page they wanted.
const RequireUser = () => {
  const { user, isPending } = useUser()
  const location = useLocation()

  if (isPending) return null
  return user ? <Outlet /> : <Navigate to="/signIn" replace state={{ from: location }} />
}

export default RequireUser
