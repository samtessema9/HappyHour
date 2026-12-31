import { useSearchParams } from 'react-router-dom'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { api } from '../api'
import { parseTime } from '../utils/happyHours'

const DEFAULTS = { q: '', place: 'Seattle', within: '10', when: 'now', day: '', time: '', deal: '', view: 'list' }
const ONE_MINUTE = 60_000

const getPosition = () =>
  new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('Location is not available'))
    navigator.geolocation.getCurrentPosition(({ coords }) => resolve(`${coords.latitude},${coords.longitude}`), reject, {
      timeout: 10_000,
    })
  })

const toQuery = ({ q, place, within, when, day, time, deal }, position) => {
  const query = new URLSearchParams()
  const add = (name, value) => value !== '' && query.set(name, value)

  add('q', q)
  add('deal', deal)
  if (place === 'near') {
    add('near', position)
    add('within', within)
  } else if (place !== 'all') {
    add('city', place)
  }
  if (when === 'now' || when === 'today') add('when', when)
  if (when === 'pick') {
    add('day', day)
    if (time) add('time', parseTime(time))
  }
  return query
}

// The search lives in the page address, so it can be shared and the back button works.
export const useVenueSearch = () => {
  const [params, setParams] = useSearchParams()
  const filters = Object.fromEntries(
    Object.entries(DEFAULTS).map(([name, fallback]) => [name, params.get(name) ?? fallback])
  )
  const isNear = filters.place === 'near'
  const choseWhen = params.has('when')

  const position = useQuery({
    queryKey: ['position'],
    queryFn: getPosition,
    enabled: isNear,
    retry: false,
    staleTime: 5 * ONE_MINUTE,
  })

  const search = async () => {
    const find = (chosen) => api(`/venues?${toQuery(chosen, position.data)}`)

    const venues = await find(filters)
    if (venues.length || choseWhen) return { venues }
    // Nothing on at this moment and nobody asked for "now", so show what is coming up instead.
    return { venues: await find({ ...filters, when: 'any' }), isLaterOnly: true }
  }

  const results = useQuery({
    queryKey: ['venues', toQuery(filters, position.data).toString(), choseWhen],
    queryFn: search,
    enabled: !isNear || position.isSuccess,
    placeholderData: keepPreviousData,
    refetchInterval: ONE_MINUTE,
  })

  const setFilters = (changes, options) =>
    setParams((current) => {
      const next = new URLSearchParams(current)
      for (const [name, value] of Object.entries(changes)) {
        // "when" is kept even at its default, because choosing "On now" means only on now.
        if (value === DEFAULTS[name] && name !== 'when') next.delete(name)
        else next.set(name, value)
      }
      return next
    }, options)

  return { filters, setFilters, clearFilters: () => setParams({}), position, results }
}
