import apartment from '../assets/property_Section/prop3.webp'
import villa from '../assets/property_Section/prop2.webp'
import house from '../assets/property_Section/prop1.webp'
import office from '../assets/exploreByLifeStyle/office_Buildings.webp'
export const photos = [apartment, villa, house, office]
export type Listing = {
  id: string
  name: string
  category: string
  branch: string
  beds: number
  baths: number
  area: number
  mode: string
  price: number
  image: number
  launch: boolean
  featured: boolean
}
export type Row = Partial<Listing> & {
  id: string
  date: string
  name?: string
  title?: string
  role?: string
  email?: string
  department?: string
  manager?: string
  status: string
  user?: string
  agent?: string
  unit?: string
  ref?: string
  actor?: string
  customer?: string
  contract?: string
  start?: string
  end?: string
  closed?: string
  amount?: number
  total?: number
  deposit?: number
  rate?: number
  dues?: { date: string; amount: number; paid: number }[]
  dates?: string[]
  type?: string
  hours?: number
  overtime?: number
  note?: string
  notes?: string[]
  due?: string
  priority?: string
  source?: string
  reference?: string
  method?: string
  next?: string
  offerBy?: string
  approved?: boolean
  published?: boolean
  duplicate?: boolean
  reason?: string
  target?: number
  commission?: number
  requester?: string
  review?: boolean
  kind?: string
  owner?: string
  link?: string
}
export type Data = {
  owners: Row[]
  preview: boolean
  sources: Row[]
  kinds: string[]
  settlements?: Row[]
  me: Row
  today: string
  csrf: string
  properties: Row[]
  contracts: Row[]
  payments: Row[]
  expenses: Row[]
  branches: Row[]
  directory: Row[]
  users: Row[]
  alerts: Row[]
  activity: Row[]
  attendance: Row[]
  tasks: Row[]
  announcements: Row[]
  leads: Row[]
  customers: Row[]
  leaves: Row[]
  corrections: Row[]
  extras: Row[]
}
export type Table = Exclude<
  keyof Data,
  | 'me'
  | 'today'
  | 'csrf'
  | 'directory'
  | 'kinds'
  | 'settlements'
  | 'preview'
  | 'sources'
  | 'owners'
>
export const money = (n = 0) => '\u09f3' + n.toLocaleString('en-IN')
export const balance = (r: Row) =>
  r.dues?.reduce((n, d) => n + d.amount - d.paid, 0) ?? 0
export async function api<T>(
  path: string,
  body?: object,
  csrf = '',
): Promise<T> {
  const response = await fetch(
    '/api/v1/' + path,
    body
      ? {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
          body: JSON.stringify(body),
        }
      : {},
  )
  if (response.status === 204) return undefined as T
  if (response.status === 401 && csrf) location.reload()
  const data = await response.json().catch(() => {
    throw Error('Workspace unavailable. Check the API connection.')
  })
  if (!response.ok) throw Error(data.message || 'Unable to save')
  return data
}
