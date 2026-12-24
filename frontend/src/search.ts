export const categories = [
  'All',
  'Apartment',
  'Villa',
  'House',
  'Office',
] as const
export const prices = ['$0 - $250k', '$250k - $500k', '$500k - $1M', '$1M+']
export const rentPrices = ['Under $2k', '$2k - $4k', '$4k - $6k', '$6k+']
export const emptySearch = {
  location: '',
  propertyType: '',
  priceRange: '',
  rooms: '',
  mode: '',
}
export type SearchCriteria = typeof emptySearch
export type SearchAction = (criteria: SearchCriteria) => void

export function matchesPrice(
  amount: number,
  criteria: SearchCriteria,
  local = false,
) {
  const rent = criteria.mode === 'Rent'
  const bands = local
    ? rent
      ? ['Under 30k', '30k - 40k', '40k - 60k', '60k+']
      : ['Under 7M', '7M - 9M', '9M - 12M', '12M+']
    : rent
      ? rentPrices
      : prices
  const index = bands.indexOf(criteria.priceRange)
  const limits = local
    ? rent
      ? [0, 30000, 40000, 60000, Infinity]
      : [0, 7000000, 9000000, 12000000, Infinity]
    : rent
      ? [0, 2000, 4000, 6000, Infinity]
      : [0, 250000, 500000, 1000000, Infinity]
  return index < 0 || (amount >= limits[index] && amount < limits[index + 1])
}
