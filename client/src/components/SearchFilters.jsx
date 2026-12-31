import { useQuery } from '@tanstack/react-query'
import Box from '@mui/material/Box'
import Chip from '@mui/material/Chip'
import Divider from '@mui/material/Divider'
import MenuItem from '@mui/material/MenuItem'
import Stack from '@mui/material/Stack'
import TextField from '@mui/material/TextField'
import { api } from '../api'
import { DEAL_LABELS } from '../utils/happyHours'
import SearchBox from './SearchBox'

const WHEN_LABELS = { now: 'On now', today: 'Today', any: 'Any time', pick: 'Pick a time' }
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const DISTANCES = ['1', '3', '5', '10', '25']

const FilterChip = ({ label, isOn, onClick }) => (
  <Chip
    label={label}
    aria-pressed={isOn}
    color={isOn ? 'primary' : 'default'}
    variant={isOn ? 'filled' : 'outlined'}
    onClick={onClick}
    sx={{ height: 36, bgcolor: isOn ? undefined : 'background.paper' }}
  />
)

const SearchFilters = ({ filters, onChange, when }) => {
  const { data: cities = [] } = useQuery({ queryKey: ['cities'], queryFn: () => api('/venues/cities') })
  const { place } = filters
  const isCity = place !== 'near' && place !== 'all'
  const change = (event) => onChange({ [event.target.name]: event.target.value })

  return (
    <Stack spacing={1.5}>
      <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { sm: '1fr auto' } }}>
        <SearchBox value={filters.q} onSearch={(q) => onChange({ q }, { replace: true })} />
        <Stack direction="row" spacing={1.5}>
          <TextField select name="place" label="Where" value={place} onChange={change} sx={{ minWidth: { sm: 180 } }}>
            <MenuItem value="near">Near me</MenuItem>
            <MenuItem value="all">All cities</MenuItem>
            {isCity && !cities.includes(place) && <MenuItem value={place}>{place}</MenuItem>}
            {cities.map((city) => (
              <MenuItem key={city} value={city}>
                {city}
              </MenuItem>
            ))}
          </TextField>
          {place === 'near' && (
            <TextField select name="within" label="Within" value={filters.within} onChange={change} sx={{ minWidth: 110 }}>
              {DISTANCES.map((miles) => (
                <MenuItem key={miles} value={miles}>
                  {miles} mi
                </MenuItem>
              ))}
            </TextField>
          )}
        </Stack>
      </Box>

      <Stack direction="row" useFlexGap spacing={1} sx={{ flexWrap: 'wrap' }}>
        {Object.entries(WHEN_LABELS).map(([value, label]) => (
          <FilterChip key={value} label={label} isOn={when === value} onClick={() => onChange({ when: value })} />
        ))}
        <Divider orientation="vertical" flexItem sx={{ display: { xs: 'none', md: 'block' }, mx: 0.5 }} />
        {Object.entries(DEAL_LABELS).map(([value, label]) => {
          const isOn = filters.deal === value
          return <FilterChip key={value} label={label} isOn={isOn} onClick={() => onChange({ deal: isOn ? '' : value })} />
        })}
      </Stack>

      {when === 'pick' && (
        <Stack direction="row" spacing={1.5} sx={{ maxWidth: 400 }}>
          <TextField
            select
            name="day"
            label="Day"
            value={filters.day}
            onChange={change}
            slotProps={{ select: { displayEmpty: true }, inputLabel: { shrink: true } }}
          >
            <MenuItem value="">Any day</MenuItem>
            {DAYS.map((day, index) => (
              <MenuItem key={day} value={String(index)}>
                {day}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            type="time"
            name="time"
            label="Time"
            value={filters.time}
            onChange={change}
            slotProps={{ inputLabel: { shrink: true } }}
          />
        </Stack>
      )}
    </Stack>
  )
}

export default SearchFilters
