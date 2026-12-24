export const categories = ['All', 'Apartment', 'Villa', 'House', 'Office'] as const
export const prices = ['$0 - $250k', '$250k - $500k', '$500k - $1M', '$1M+']
export const rentPrices = ['Under $2k', '$2k - $4k', '$4k - $6k', '$6k+']
export const emptySearch = { location: '', propertyType: '', priceRange: '', rooms: '', mode: '' }
export type SearchCriteria = typeof emptySearch
export type SearchAction = (criteria: SearchCriteria) => void

export function matchesPrice(amount: number, criteria: SearchCriteria) {
  const rent = criteria.mode === 'Rent'
  const index = (rent ? rentPrices : prices).indexOf(criteria.priceRange)
  const limits = rent ? [0, 2000, 4000, 6000, Infinity] : [0, 250000, 500000, 1000000, Infinity]
  return index < 0 || (amount >= limits[index] && amount < limits[index + 1])
}
