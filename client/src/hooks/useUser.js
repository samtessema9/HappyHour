import { useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../api'

const fetchUser = async () => {
  if (!localStorage.getItem('token')) return null
  try {
    return await api('/users/me')
  } catch (error) {
    if (error.status !== 401) throw error
    localStorage.removeItem('token')
    return null
  }
}

// The signed-in user, or null. This query is the only place the user is kept.
export const useUser = () => {
  const queryClient = useQueryClient()
  const { data: user = null, isPending, isError, refetch } = useQuery({ queryKey: ['user'], queryFn: fetchUser, staleTime: Infinity })

  const setUser = (newUser) => queryClient.setQueryData(['user'], newUser)

  return {
    user,
    isPending,
    isError,
    refetch,
    setUser,
    signIn: ({ user: newUser, token }) => {
      localStorage.setItem('token', token)
      setUser(newUser)
    },
    // Loading the home page afresh also clears everything kept for this user.
    signOut: () => {
      localStorage.removeItem('token')
      window.location.assign('/')
    },
  }
}
