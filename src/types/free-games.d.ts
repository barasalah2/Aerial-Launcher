export type FreeGame = {
  offerId: string
  title: string
  imageUrl: string | null
  /** Store page slug (store.epicgames.com/p/<slug>), null until revealed */
  pageSlug: string | null
  /** Catalog items the offer grants; claimed means the library has all */
  itemIds: Array<string>
  /**
   * Set for holiday mystery games instead: their offer stays a placeholder
   * after the reveal, so claimed means the library has anything from the
   * real game's namespace
   */
  gameNamespace: string | null
  startDate: string
  endDate: string
  upcoming: boolean
}

/** accountId -> offerId -> claimed (null: the library couldn't be read) */
export type FreeGamesClaimed = Record<string, Record<string, boolean | null>>

export type FreeGamesData = {
  games: Array<FreeGame>
  claimed: FreeGamesClaimed
}

type PromotionalOffer = {
  startDate: string
  endDate: string
  discountSetting?: { discountPercentage?: number }
}

export type PromotionalOfferGroup = {
  promotionalOffers: Array<PromotionalOffer>
}

export type FreeGamesPromotionsResponse = {
  data: {
    Catalog: {
      searchStore: {
        elements: Array<{
          id: string
          namespace: string
          title: string
          keyImages?: Array<{ type: string; url: string }>
          /** A string, or an empty array for unrevealed mystery games */
          productSlug?: string | []
          items?: Array<{ id: string }>
          promotions?: {
            promotionalOffers?: Array<PromotionalOfferGroup>
            upcomingPromotionalOffers?: Array<PromotionalOfferGroup>
          } | null
        }>
      }
    }
  }
}

export type LibraryItemsResponse = {
  records: Array<{ catalogItemId: string; namespace: string }>
  responseMetadata?: { nextCursor?: string }
}
