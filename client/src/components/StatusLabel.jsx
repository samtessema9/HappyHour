import Box from '@mui/material/Box'
import { formatStatus } from '../utils/happyHours'

const StatusLabel = ({ status, sx }) => {
  const label = formatStatus(status)
  if (!label) return null

  const color = status.state === 'now' ? 'success' : 'warning'
  return (
    <Box
      component="span"
      sx={{
        px: 1.25,
        py: 0.5,
        borderRadius: 5,
        typography: 'body2',
        fontWeight: 600,
        bgcolor: `${color}.light`,
        color: `${color}.main`,
        ...sx,
      }}
    >
      {label}
    </Box>
  )
}

export default StatusLabel
