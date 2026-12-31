import Button from '@mui/material/Button'
import IconButton from '@mui/material/IconButton'
import MenuItem from '@mui/material/MenuItem'
import Paper from '@mui/material/Paper'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import ToggleButton from '@mui/material/ToggleButton'
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup'
import Typography from '@mui/material/Typography'
import AddIcon from '@mui/icons-material/Add'
import CloseIcon from '@mui/icons-material/Close'
import { DAY_NAMES, DEAL_LABELS } from '../utils/happyHours'

const MONDAY_FIRST = [1, 2, 3, 4, 5, 6, 0]
const NEW_DEAL = { type: 'beer', text: '' }

const DealFields = ({ deal, onChange, onRemove }) => (
  <Stack direction="row" spacing={0.5} sx={{ alignItems: 'center' }}>
    <TextField
      select
      size="small"
      value={deal.type}
      onChange={(event) => onChange({ ...deal, type: event.target.value })}
      slotProps={{ htmlInput: { 'aria-label': 'Deal type' } }}
      sx={{ width: 116, flexShrink: 0 }}
    >
      {Object.entries(DEAL_LABELS).map(([type, label]) => (
        <MenuItem key={type} value={type}>
          {label}
        </MenuItem>
      ))}
    </TextField>
    <TextField
      required
      size="small"
      placeholder="$5 drafts"
      value={deal.text}
      onChange={(event) => onChange({ ...deal, text: event.target.value })}
      slotProps={{ htmlInput: { maxLength: 80, 'aria-label': 'Deal' } }}
    />
    <IconButton aria-label="Remove deal" onClick={onRemove}>
      <CloseIcon />
    </IconButton>
  </Stack>
)

// One happy hour being edited. Times are held as "17:30" text until the form is submitted.
const HappyHourFields = ({ happyHour, onChange, onRemove }) => {
  const { days, startText, endText, deals } = happyHour
  const change = (changes) => onChange({ ...happyHour, ...changes })
  const changeDeal = (index, deal) => change({ deals: deals.map((old, i) => (i === index ? deal : old)) })

  return (
    <Paper variant="outlined" sx={{ p: 2 }}>
      <Stack spacing={2}>
        <div>
          <ToggleButtonGroup
            fullWidth
            size="small"
            color="primary"
            aria-label="Days"
            value={days}
            onChange={(event, newDays) => change({ days: newDays })}
          >
            {MONDAY_FIRST.map((day) => (
              <ToggleButton key={day} value={day} sx={{ px: 0 }}>
                {DAY_NAMES[day]}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
          {days.length === 0 && (
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              Leave the days empty if you&apos;re not sure.
            </Typography>
          )}
        </div>
        <Stack direction="row" spacing={1.5}>
          {[
            ['Starts', 'startText', startText],
            ['Ends', 'endText', endText],
          ].map(([label, field, value]) => (
            <TextField
              key={field}
              required
              type="time"
              label={label}
              value={value}
              onChange={(event) => change({ [field]: event.target.value })}
              slotProps={{ inputLabel: { shrink: true } }}
            />
          ))}
        </Stack>
        {deals.map((deal, index) => (
          <DealFields
            key={index}
            deal={deal}
            onChange={(newDeal) => changeDeal(index, newDeal)}
            onRemove={() => change({ deals: deals.filter((_, i) => i !== index) })}
          />
        ))}
        <Stack direction="row" sx={{ justifyContent: 'space-between' }}>
          <Button size="small" startIcon={<AddIcon />} onClick={() => change({ deals: [...deals, NEW_DEAL] })}>
            Add a deal
          </Button>
          {onRemove && (
            <Button size="small" color="error" onClick={onRemove}>
              Remove these hours
            </Button>
          )}
        </Stack>
      </Stack>
    </Paper>
  )
}

export default HappyHourFields
