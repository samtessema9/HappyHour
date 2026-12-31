import { Link } from 'react-router-dom'
import Button from '@mui/material/Button'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

// An empty page, an error or a missing page, with one thing to do next.
const Message = ({ title, children, action, to, onAction }) => (
  <Stack spacing={1.5} sx={{ alignItems: 'center', textAlign: 'center', py: 8 }}>
    <Typography variant="h2" component="h1">
      {title}
    </Typography>
    {children && <Typography color="text.secondary">{children}</Typography>}
    {action && (
      <Button variant="contained" {...(to ? { component: Link, to } : { onClick: onAction })}>
        {action}
      </Button>
    )}
  </Stack>
)

export default Message
