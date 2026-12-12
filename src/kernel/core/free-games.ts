import type { AccountData } from '../../types/accounts'
import type {
  FreeGame,
  FreeGamesClaimed,
  FreeGamesData,
  PromotionalOfferGroup,
} from '../../types/free-games'

import { Notification, shell } from 'electron'

import { ElectronAPIEventKeys } from '../../config/constants/main-process'
import { epicGamesAccountSettingsURL } from '../../config/fortnite/links'

import { AccountsManager } from '../startup/accounts'
import { readAppJson, writeAppJson } from '../startup/app-json'
import { MainWindow } from '../startup/windows/main'
import { Authentication } from './authentication'

import { getLauncherAccessToken } from '../../lib/epic/launcher-exchange'
import { parseCustomDisplayName } from '../../lib/utils'
import {
  getFreeGamesPromotions,
  getLibraryItems,
} from '../../services/endpoints/free-games'
import { getExchangeCodeUsingAccessToken } from '../../services/endpoints/oauth'

const reminderFile = 'free-games.json'
const reminderInterval = 60 * 60_000

/**
 * Epic's CDN keeps offer images under the offer's namespace
 * (cdn1.epicgames.com/offer/<namespace>/...). For a revealed mystery game
 * that's the only place the list shows the real game
 */
function imageNamespace(keyImages?: Array<{ url: string }>) {
  return keyImages
    ?.map((image) => image.url.match(/\/offer\/([0-9a-f]{32})\//)?.[1])
    .find(Boolean)
}

function findFreeOffer(groups?: Array<PromotionalOfferGroup>) {
  return groups
    ?.flatMap((group) => group.promotionalOffers)
    .find((offer) => offer.discountSetting?.discountPercentage === 0)
}

export class FreeGames {
  /**
   * Games free now or announced as free next, from Epic's public list
   */
  static async list(): Promise<Array<FreeGame>> {
    const response = await getFreeGamesPromotions()

    return response.data.data.Catalog.searchStore.elements.flatMap(
      (element) => {
        const current = findFreeOffer(element.promotions?.promotionalOffers)
        const offer =
          current ??
          findFreeOffer(element.promotions?.upcomingPromotionalOffers)

        if (!offer) {
          return []
        }

        const image =
          element.keyImages?.find((item) => item.type === 'OfferImageWide') ??
          element.keyImages?.[0]
        const realNamespace = imageNamespace(element.keyImages)

        return [
          {
            offerId: element.id,
            title: element.title,
            imageUrl: image?.url ?? null,
            pageSlug:
              typeof element.productSlug === 'string' && element.productSlug
                ? element.productSlug
                : null,
            itemIds: (element.items ?? []).map((item) => item.id),
            gameNamespace:
              realNamespace && realNamespace !== element.namespace
                ? realNamespace
                : null,
            startDate: offer.startDate,
            endDate: offer.endDate,
            upcoming: !current,
          },
        ]
      },
    )
  }

  static async load(
    accounts: Array<AccountData>,
    games?: Array<FreeGame>,
  ): Promise<FreeGamesData> {
    const list = games ?? (await FreeGames.list())
    const claimable = list.filter((game) => !game.upcoming)
    const claimed: FreeGamesClaimed = {}

    await Promise.all(
      accounts.map(async (account) => {
        const owned = await FreeGames.ownedLibrary(account).catch(() => null)

        claimed[account.accountId] = Object.fromEntries(
          claimable.map((game) => [
            game.offerId,
            owned
              ? game.gameNamespace
                ? owned.namespaces.has(game.gameNamespace)
                : game.itemIds.every((itemId) => owned.itemIds.has(itemId))
              : null,
          ]),
        )
      }),
    )

    return { games: list, claimed }
  }

  /**
   * Opens the game's store page in the browser, signed in as the account
   * with a one-time code. The user clicks Get and places the order there:
   * the checkout isn't a public API and is protected against bots. (Opening
   * the checkout link directly made Epic's checkout fail to add the game)
   */
  static async claim(account: AccountData, offerId: string) {
    try {
      const game = (await FreeGames.list()).find(
        (item) => item.offerId === offerId && !item.upcoming,
      )

      if (!game?.pageSlug) {
        return false
      }

      const accessToken = await Authentication.verifyAccessToken(account)

      if (!accessToken) {
        return false
      }

      const exchange = await getExchangeCodeUsingAccessToken(accessToken)

      if (!exchange.data.code) {
        return false
      }

      const storePageURL = `https://store.epicgames.com/p/${game.pageSlug}`

      await shell.openExternal(
        `${epicGamesAccountSettingsURL(exchange.data.code)}&redirectUrl=${encodeURIComponent(storePageURL)}`,
      )

      return true
    } catch (error) {
      console.error('[FreeGames] Claim failed:', error)

      return false
    }
  }

  /**
   * Checks Epic's list every hour and notifies once per new free game,
   * naming the accounts that haven't claimed it
   */
  static startReminder() {
    const remind = () =>
      FreeGames.remind().catch((error) => {
        console.error('[FreeGames] Reminder failed:', error)
      })

    remind()
    setInterval(remind, reminderInterval)
  }

  private static async remind() {
    const games = await FreeGames.list()
    const current = games.filter((game) => !game.upcoming)
    const { notified } = await readAppJson(reminderFile, {
      notified: [] as Array<string>,
    })
    const fresh = current.filter((game) => !notified.includes(game.offerId))

    if (fresh.length <= 0) {
      return
    }

    const accounts = [...AccountsManager.getAccounts().values()]
    const data = await FreeGames.load(accounts, games)

    MainWindow.instance.webContents.send(
      ElectronAPIEventKeys.FreeGamesUpdated,
      data,
    )

    for (const game of fresh) {
      const unclaimed = accounts
        .filter(
          (account) => data.claimed[account.accountId]?.[game.offerId] === false,
        )
        .map((account) => parseCustomDisplayName(account))

      if (unclaimed.length <= 0) {
        continue
      }

      const notification = new Notification({
        title: `Free on Epic: ${game.title}`,
        body: `Not claimed on ${unclaimed.length} of ${accounts.length} accounts: ${unclaimed.join(', ')}`,
      })

      notification.on('click', () => MainWindow.instance.show())
      notification.show()
    }

    await writeAppJson(reminderFile, {
      notified: current.map((game) => game.offerId),
    })
  }

  private static async ownedLibrary(account: AccountData) {
    const accessToken = await Authentication.verifyAccessToken(account)

    if (!accessToken) {
      return null
    }

    const launcherAccessToken = await getLauncherAccessToken(accessToken)

    if (!launcherAccessToken) {
      return null
    }

    const itemIds = new Set<string>()
    const namespaces = new Set<string>()
    let cursor: string | undefined

    do {
      const { data } = await getLibraryItems({
        accessToken: launcherAccessToken,
        cursor,
      })

      data.records.forEach((record) => {
        itemIds.add(record.catalogItemId)
        namespaces.add(record.namespace)
      })
      cursor = data.responseMetadata?.nextCursor
    } while (cursor)

    return { itemIds, namespaces }
  }
}
