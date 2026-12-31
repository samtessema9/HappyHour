// The one place the client talks to the server.
export const api = async (path, { method = 'GET', body } = {}) => {
  const token = localStorage.getItem('token')
  const isForm = body instanceof FormData

  const response = await fetch(`/api${path}`, {
    method,
    headers: {
      ...(token && { Authorization: `Bearer ${token}` }),
      ...(body && !isForm && { 'Content-Type': 'application/json' }),
    },
    body: isForm ? body : body && JSON.stringify(body),
  })

  const data = response.status === 204 ? null : await response.json().catch(() => null)
  if (!response.ok) {
    throw Object.assign(new Error(data?.error || 'Something went wrong. Please try again.'), { status: response.status })
  }
  return data
}
