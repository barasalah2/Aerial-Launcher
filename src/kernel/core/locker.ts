import type { FortniteApiCosmetic } from '../../services/endpoints/fortnite-api'
import type { AccountData } from '../../types/accounts'
import type { LockerItem } from '../../types/locker'

import { Authentication } from './authentication'

import { fetchCosmetics } from '../../services/endpoints/fortnite-api'
import { queryProfile } from '../../services/endpoints/mcp'

/** The athena profile also has quests, tokens, loadouts... */
const COSMETIC_TEMPLATE =
  /^(athena(character|backpack|pickaxe|glider|dance|itemwrap|musicpack|loadingscreen|skydivecontrail)|cosmetic(shoes|mimosa)|sparks\w+|vehiclecosmetics_\w+|junobuilding\w+):/

export class Locker {
  private static cosmetics: Map<string, FortniteApiCosmetic> | null = null

  /** Lowercase template ids, or null when Epic doesn't return the locker */
  static async loadOwnedIds(
    account: AccountData
  ): Promise<Array<string> | null> {
    try {
      const accessToken = await Authentication.verifyAccessToken(account)

      if (!accessToken) {
        return null
      }

      const response = await queryProfile({
        accessToken,
        accountId: account.accountId,
        profileId: 'athena',
      })
      const { items } = response.data.profileChanges[0].profile
      const templateIds = Object.values<{ templateId: string }>(items).map(
        ({ templateId }) => templateId.toLowerCase()
      )

      return [...new Set(templateIds)].filter((templateId) =>
        COSMETIC_TEMPLATE.test(templateId)
      )
    } catch {
      return null
    }
  }

  static async loadItems(
    account: AccountData
  ): Promise<Array<LockerItem> | null> {
    try {
      const [ownedIds, cosmetics] = await Promise.all([
        Locker.loadOwnedIds(account),
        Locker.loadCosmetics(),
      ])

      if (!ownedIds) {
        return null
      }

      return ownedIds
        .map((templateId) =>
          toLockerItem(templateId, cosmetics.get(templateId))
        )
        .sort((a, b) => a.name.localeCompare(b.name))
    } catch {
      return null
    }
  }

  /** The list is over 20 MB, download it once */
  private static async loadCosmetics() {
    if (!Locker.cosmetics) {
      const { br, cars, instruments, legoKits, tracks } = (
        await fetchCosmetics()
      ).data.data

      Locker.cosmetics = new Map([
        ...[...br, ...cars, ...instruments, ...legoKits].map(
          (item) =>
            [
              `${item.type?.backendValue}:${item.id}`.toLowerCase(),
              item,
            ] as const
        ),
        ...tracks.map(
          (item) => [`sparkssong:${item.id}`.toLowerCase(), item] as const
        ),
      ])
    }

    return Locker.cosmetics
  }
}

/** New items take a while to be in the cosmetics list, they show their id */
function toLockerItem(
  templateId: string,
  cosmetic?: FortniteApiCosmetic
): LockerItem {
  const [prefix, id] = templateId.split(':')

  return {
    templateId,
    name: cosmetic?.name ?? cosmetic?.title ?? id,
    type:
      prefix === 'sparkssong'
        ? 'Jam Track'
        : (cosmetic?.type?.displayValue ?? 'Other'),
    imageUrl:
      cosmetic?.images?.smallIcon ??
      cosmetic?.images?.icon ??
      cosmetic?.images?.small ??
      cosmetic?.albumArt ??
      null,
  }
}
