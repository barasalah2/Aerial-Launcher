import axios from 'axios'

import { Manifest } from '../../kernel/core/manifest'

/**
 * Epic's public list of the store's free games (no sign-in needed)
 */
export const freeGamesPromotionsService = axios.create({
  // Without a timeout a hung request blocks bulk operations forever
  timeout: 30_000,
  baseURL: 'https://store-site-backend-static-ipv4.ak.epicgames.com',
})

/**
 * Epic's public store page content (no sign-in needed)
 */
export const storeContentService = axios.create({
  timeout: 30_000,
  baseURL: 'https://store-content.ak.epicgames.com/api',
})

/**
 * The account's Epic library, read with a launcher token like Epic Games
 * Launcher does
 */
export const libraryService = axios.create({
  timeout: 30_000,
  baseURL:
    'https://library-service.live.use1a.on.epicgames.com/library/api/public',
})

for (const service of [
  freeGamesPromotionsService,
  storeContentService,
  libraryService,
]) {
  service.interceptors.request.use(async (config) => {
    config.headers.setUserAgent(await Manifest.getUserAgent())

    return config
  })
}
