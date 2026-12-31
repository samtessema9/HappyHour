import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useUser } from '../hooks/useUser'
import Message from './Message'

// Sends signed-out visitors to sign in, then back to the page they wanted.
const RequireUser = ({ admin = false }) => {
  const { user, isPending } = useUser()
  const location = useLocation()

  if (isPending) return null
  if (!user) return <Navigate to="/signIn" replace state={{ from: location }} />
  if (admin && !user.isAdmin) return <Message title="This page is for admins" action="See all happy hours" to="/" />
  return <Outlet />
}

export default RequireUser
