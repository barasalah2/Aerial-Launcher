import type { ItemShopOffer } from '../../../types/item-shop'

export const itemShopSorts = [
  'section',
  'leaving',
  'newest',
  'price-low',
  'price-high',
  'name',
] as const

export type ItemShopSort = (typeof itemShopSorts)[number]

export function sortOffers(
  offers: Array<ItemShopOffer>,
  sort: ItemShopSort,
  catalogExpiration: string | null
) {
  // The catalog already comes sorted by section
  if (sort === 'section') {
    return offers
  }

  const leaveTime = (offer: ItemShopOffer) => {
    const date = offer.outDate || catalogExpiration

    return date ? Date.parse(date) : Number.MAX_SAFE_INTEGER
  }
  const addedTime = (offer: ItemShopOffer) =>
    offer.inDate ? Date.parse(offer.inDate) : 0

  const compare = (a: ItemShopOffer, b: ItemShopOffer) => {
    switch (sort) {
      case 'leaving':
        return leaveTime(a) - leaveTime(b)
      case 'newest':
        return addedTime(b) - addedTime(a)
      case 'price-low':
        return a.price - b.price
      case 'price-high':
        return b.price - a.price
      case 'name':
        return 0
    }
  }

  return [...offers].sort(
    (a, b) => compare(a, b) || a.title.localeCompare(b.title)
  )
}
