import type { AccountData } from './accounts'

export type ItemShopOfferItem = {
  name: string
  type: string
  imageUrl: string | null
}

export type ItemShopPhoto = {
  name: string
  url: string
}

export type ItemShopOffer = {
  offerId: string
  title: string
  description: string
  section: string
  storefront: string
  type: string
  rarity: string
  imageUrl: string | null
  /** Full size photos of the bundle and its items */
  photos?: Array<ItemShopPhoto>
  searchNames?: Array<string>
  price: number
  regularPrice: number
  currencyType: string
  currencySubType: string
  giftable: boolean
  isBundle?: boolean
  /** Only set when the offer has more than one item */
  items?: Array<ItemShopOfferItem>
  inDate?: string | null
  outDate?: string | null
  grants: Array<{
    templateId: string
    quantity: number
  }>
}

export type ItemShopCatalogResponse = {
  shopDate: string | null
  expiration: string | null
  fetchedAt: string | null
  newShopAvailable: boolean
  offers: Array<ItemShopOffer>
  sections: Array<string>
  fromCache?: boolean
}

export type ItemShopAccountInfo = {
  accountId: string
  vbucks: number
  affiliate: string
  canSendGifts: boolean
  error?: string
}

export type ItemShopActionResult = {
  accountId: string
  success: boolean
  error?: string
  errorMessage?: string
}

export type ItemShopPurchaseRequest = {
  accounts: Array<AccountData>
  offerId: string
  offerTitle: string
  imageUrl: string | null
  expectedTotalPrice: number
}

export type ItemShopGiftRequest = {
  account: AccountData
  offerId: string
  offerTitle: string
  imageUrl: string | null
  expectedTotalPrice: number
  receiverAccountId: string
  receiverDisplayName: string
  personalMessage?: string
}

export type ItemShopGiftCheckRequest = {
  accounts: Array<AccountData>
  offerId: string
  receiverAccountId: string
}

export type ItemShopGiftCheck = {
  accountId: string
  status:
    | 'allowed'
    | 'owned'
    | 'partly-owned'
    | 'gifts-disabled'
    | 'not-friend'
    | 'unknown'
  errorMessage?: string
}

export type ItemShopGiftReminder = Pick<
  ItemShopOffer,
  'offerId' | 'title' | 'imageUrl' | 'price' | 'outDate'
>

export type ItemShopHistoryKind = 'gift' | 'purchase'

export type ItemShopCheckout = {
  kind: ItemShopHistoryKind
  offer: ItemShopGiftReminder
}

export type ItemShopGiftHistoryEntry = {
  id: string
  kind?: ItemShopHistoryKind
  createdAt: string
  fromAccountId: string
  fromDisplayName: string
  toAccountId: string
  toDisplayName: string
  offerId: string
  title: string
  imageUrl: string | null
  price: number
  creatorCode: string
}

export type ItemShopGiftResultPayload = {
  results: Array<ItemShopActionResult>
  gifts: Array<ItemShopGiftHistoryEntry>
}

export type ItemShopCreatorCodeRequest = {
  accounts: Array<AccountData>
  code: string
}
