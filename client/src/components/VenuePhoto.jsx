import { useState } from 'react'
import Box from '@mui/material/Box'
import DrinkIcon from '@mui/icons-material/LocalBar'

// The venue's photo, or a plain tile when there is none or it fails to load.
const VenuePhoto = ({ src, sx }) => {
  const [failed, setFailed] = useState(false)

  if (!src || failed) {
    return (
      <Box sx={{ display: 'grid', placeItems: 'center', bgcolor: 'divider', color: 'text.secondary', ...sx }}>
        <DrinkIcon fontSize="large" />
      </Box>
    )
  }
  return (
    <Box
      component="img"
      src={src}
      alt=""
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      sx={{ display: 'block', objectFit: 'cover', ...sx }}
    />
  )
}

export default VenuePhoto
