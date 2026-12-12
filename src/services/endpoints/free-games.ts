import type {
  FreeGamesPromotionsResponse,
  LibraryItemsResponse,
} from '../../types/free-games'

import {
  freeGamesPromotionsService,
  libraryService,
} from '../config/free-games'

export function getFreeGamesPromotions() {
  return freeGamesPromotionsService.get<FreeGamesPromotionsResponse>(
    '/freeGamesPromotions',
    { params: { locale: 'en-US' } },
  )
}

export function getLibraryItems({
  accessToken,
  cursor,
}: {
  accessToken: string
  cursor?: string
}) {
  return libraryService.get<LibraryItemsResponse>('/items', {
    headers: { Authorization: `bearer ${accessToken}` },
    params: { includeMetadata: true, cursor },
  })
}
