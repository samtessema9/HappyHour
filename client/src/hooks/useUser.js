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
  const { data: user = null, isPending } = useQuery({ queryKey: ['user'], queryFn: fetchUser, staleTime: Infinity })

  const setUser = (newUser) => queryClient.setQueryData(['user'], newUser)

  return {
    user,
    isPending,
    setUser,
    signIn: ({ user: newUser, token }) => {
      localStorage.setItem('token', token)
      setUser(newUser)
    },
    signOut: () => {
      localStorage.removeItem('token')
      setUser(null)
      queryClient.removeQueries({ queryKey: ['favorites'] })
    },
  }
}
