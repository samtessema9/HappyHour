import { createTheme } from '@mui/material/styles'

const headings = { fontFamily: '"Bricolage Grotesque", sans-serif', fontWeight: 700, letterSpacing: '-0.02em' }

export const theme = createTheme({
  palette: {
    primary: { main: '#5b1a44' },
    // "On now" and other good news.
    success: { main: '#1d7a4c', light: '#e3f4ea' },
    warning: { main: '#8a5300', light: '#fdf0d9' },
    background: { default: '#faf9fb', paper: '#ffffff' },
    text: { primary: '#241a22', secondary: '#6a5f68' },
    divider: '#e9e4e8',
  },
  shape: { borderRadius: 12 },
  typography: {
    fontFamily: '"Figtree", system-ui, sans-serif',
    h1: { ...headings, fontSize: 'clamp(1.75rem, 5vw, 2.5rem)', lineHeight: 1.1 },
    h2: { ...headings, fontSize: '1.375rem', lineHeight: 1.2 },
    h3: { ...headings, fontSize: '1.125rem', lineHeight: 1.25 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  components: {
    MuiCssBaseline: { styleOverrides: { 'h1, h2, h3, p': { overflowWrap: 'anywhere' } } },
    MuiButtonBase: {
      styleOverrides: { root: { '&.Mui-focusVisible': { outline: '2px solid currentColor', outlineOffset: 2 } } },
    },
    MuiButton: { defaultProps: { disableElevation: true } },
    MuiOutlinedInput: { styleOverrides: { root: { backgroundColor: '#ffffff' } } },
    MuiTextField: { defaultProps: { fullWidth: true } },
  },
})
