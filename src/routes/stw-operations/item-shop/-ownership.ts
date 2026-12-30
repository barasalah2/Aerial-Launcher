import type { ItemShopOffer } from '../../../types/item-shop'

import { useEffect, useState } from 'react'

import { useGetAccounts } from '../../../hooks/accounts'
import { useItemShopStore } from '../../../state/stw-operations/item-shop'
import { useItemShopMainAccountStore } from '../../../state/stw-operations/item-shop-main-account'

export type LockerStatus = 'loading' | 'ready' | 'error'
export type OfferOwnership = 'owned' | 'partly-owned' | 'not-owned'

export function useMainAccount() {
  const { accountList } = useGetAccounts()
  const accountId = useItemShopMainAccountStore((state) => state.accountId)
  const setAccountId = useItemShopMainAccountStore(
    (state) => state.setAccountId
  )
  const fetchedAt = useItemShopStore((state) => state.catalog.fetchedAt)
  const gifts = useItemShopStore((state) => state.gifts)
  const [ownedIds, setOwnedIds] = useState<Set<string> | null>(null)
  const [status, setStatus] = useState<LockerStatus>('loading')

  const mainAccount = accountId ? accountList[accountId] : undefined
  const mainAccountId = mainAccount?.accountId

  useEffect(() => {
    setOwnedIds(null)
  }, [mainAccountId])

  // Loads it again when the shop is refreshed and after a purchase or a gift
  useEffect(() => {
    if (!mainAccount) {
      return
    }

    let isCurrent = true

    setStatus('loading')
    window.electronAPI.lockerLoadOwnedIds(mainAccount).then((response) => {
      if (isCurrent) {
        setOwnedIds(response && new Set(response))
        setStatus(response ? 'ready' : 'error')
      }
    })

    return () => {
      isCurrent = false
    }
  }, [mainAccountId, fetchedAt, gifts])

  return { mainAccount, ownedIds, setAccountId, status }
}

/** Null when it can't be known, instead of marking the offer as not owned */
export function offerOwnership(
  { grants }: ItemShopOffer,
  ownedIds: Set<string>
): OfferOwnership | null {
  // Car colours aren't locker items, and offers that aren't in Epic's catalog
  // yet have ids without a type
  const templateIds = grants
    .map(({ templateId }) => templateId.toLowerCase())
    .filter((id) => !id.startsWith('cosmeticvarianttoken:'))

  if (
    templateIds.length === 0 ||
    templateIds.some((id) => !id.includes(':'))
  ) {
    return null
  }

  const owned = templateIds.filter((id) => ownedIds.has(id)).length

  if (owned === 0) {
    return 'not-owned'
  }

  return owned === templateIds.length ? 'owned' : 'partly-owned'
}
