import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { MutationCache, QueryClient, QueryClientProvider } from '@tanstack/react-query'
import CssBaseline from '@mui/material/CssBaseline'
import { ThemeProvider } from '@mui/material/styles'
import App from './App'
import { theme } from './theme'

const queryClient = new QueryClient({
  mutationCache: new MutationCache({
    // The session ended while the page was open.
    onError: (error) => {
      if (error.status !== 401) return
      localStorage.removeItem('token')
      queryClient.setQueryData(['user'], null)
    },
  }),
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // Retrying cannot fix a "not found" or "not allowed" answer.
      retry: (count, error) => count < 2 && !(error.status < 500),
    },
  },
})

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <BrowserRouter>
          <App />
        </BrowserRouter>
      </ThemeProvider>
    </QueryClientProvider>
  </React.StrictMode>
)
