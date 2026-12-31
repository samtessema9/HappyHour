import Alert from '@mui/material/Alert'
import Box from '@mui/material/Box'
import Link from '@mui/material/Link'
import Stack from '@mui/material/Stack'
import Typography from '@mui/material/Typography'

// What an imported venue's own website said, for the admin checking it.
const VenueSource = ({ source: { url, quotes, note } }) => (
  <Stack spacing={1}>
    {note && <Alert severity="warning">{note}</Alert>}
    <Box component="blockquote" sx={{ m: 0, pl: 1.5, borderLeft: 3, borderColor: 'divider' }}>
      {quotes.map((quote) => (
        <Typography key={quote} variant="body2" color="text.secondary">
          {quote}
        </Typography>
      ))}
    </Box>
    <Link href={url} target="_blank" rel="noreferrer" variant="body2" sx={{ alignSelf: 'start' }}>
      Check their website
    </Link>
  </Stack>
)

export default VenueSource
