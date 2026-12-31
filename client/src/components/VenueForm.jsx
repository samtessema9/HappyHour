import { useState } from 'react'
import Button from '@mui/material/Button'
import Link from '@mui/material/Link'
import TextField from '@mui/material/TextField'
import Typography from '@mui/material/Typography'
import AddIcon from '@mui/icons-material/Add'
import { toMinuteRange, toTimeInput } from '../utils/happyHours'
import FormPage from './FormPage'
import HappyHourFields from './HappyHourFields'

const NEW_HAPPY_HOUR = { days: [1, 2, 3, 4, 5], startText: '15:00', endText: '18:00', deals: [] }

const toFields = ({ days, start, end, deals }) => ({
  days,
  startText: toTimeInput(start),
  endText: toTimeInput(end),
  deals,
})

const fromFields = ({ days, startText, endText, deals }) => ({ days, deals, ...toMinuteRange(startText, endText) })

// Used to add a venue, and by admins to edit one.
const VenueForm = ({ venue = {}, title, submitLabel, mutation, footer }) => {
  const [happyHours, setHappyHours] = useState(venue.happyHours?.map(toFields) ?? [NEW_HAPPY_HOUR])
  const replace = (index, happyHour) => setHappyHours(happyHours.map((old, i) => (i === index ? happyHour : old)))

  return (
    <FormPage
      title={title}
      submitLabel={submitLabel}
      mutation={mutation}
      onSubmit={(details) => mutation.mutate({ ...details, happyHours: happyHours.map(fromFields) })}
      footer={footer}
    >
      <TextField
        required
        name="name"
        label="Venue name"
        defaultValue={venue.name}
        slotProps={{ htmlInput: { maxLength: 100 } }}
      />
      <TextField
        required
        name="address"
        label="Address"
        placeholder="607 N 35th St, Seattle, WA"
        defaultValue={venue.address}
        slotProps={{ htmlInput: { maxLength: 200 } }}
        helperText={
          <>
            Street, city and state. Looked up with{' '}
            <Link href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">
              OpenStreetMap
            </Link>
            .
          </>
        }
      />

      <Typography variant="h3" component="h2">
        Happy hours
      </Typography>
      {happyHours.map((happyHour, index) => (
        <HappyHourFields
          key={index}
          happyHour={happyHour}
          onChange={(changed) => replace(index, changed)}
          onRemove={happyHours.length > 1 ? () => setHappyHours(happyHours.filter((_, i) => i !== index)) : undefined}
        />
      ))}
      <Button startIcon={<AddIcon />} onClick={() => setHappyHours([...happyHours, NEW_HAPPY_HOUR])}>
        Add different hours
      </Button>

      <Typography variant="h3" component="h2">
        Optional
      </Typography>
      <TextField name="website" type="url" label="Website" placeholder="https://" defaultValue={venue.website} />
      <TextField name="menuUrl" label="Menu link" placeholder="https://" defaultValue={venue.menuUrl} />
      <TextField name="img" type="url" label="Photo link" placeholder="https://" defaultValue={venue.img} />
      <TextField name="phone" type="tel" label="Phone" defaultValue={venue.phone} />
    </FormPage>
  )
}

export default VenueForm
