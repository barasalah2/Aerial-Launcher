import type { AccountData } from '../../types/accounts'
import type {
  ItemShopAccountInfo,
  ItemShopCheckout,
  ItemShopGiftCheck,
  ItemShopGiftReminder,
} from '../../types/item-shop'
import type { PartyPlayerLookupResponse } from '../../types/party'
import type { FormEventHandler } from 'react'

import { useEffect, useRef, useState } from 'react'

import { useGetAccounts } from '../../hooks/accounts'
import { useItemShopStore } from '../../state/stw-operations/item-shop'

type CheckoutAccountStatus =
  | 'loading'
  | 'no-balance'
  | 'short'
  | 'cannot-gift'
  | 'checking'
  | 'ready'
  | ItemShopGiftCheck['status']

export type CheckoutAccount = {
  account: AccountData
  errorMessage?: string
  status: CheckoutAccountStatus
  vbucks?: number
}

const payableStatuses: Array<CheckoutAccountStatus> = [
  'ready',
  'allowed',
  'unknown',
]
const pendingStatuses: Array<CheckoutAccountStatus> = [
  'loading',
  'checking',
]

export function isBlocked({ status }: CheckoutAccount) {
  return ![...payableStatuses, ...pendingStatuses].includes(status)
}

/** The loaded shop has the current price and leaving date */
export function useCurrentOffer(reminder: ItemShopGiftReminder) {
  return useItemShopStore(
    (state) =>
      state.catalog.offers.find(
        ({ offerId }) => offerId === reminder.offerId
      ) ?? reminder
  )
}

function balanceStatus(
  info: ItemShopAccountInfo | undefined,
  price: number,
  isGift: boolean
): CheckoutAccountStatus {
  if (!info) {
    return 'loading'
  }

  if (info.error) {
    return 'no-balance'
  }

  if (info.vbucks < price) {
    return 'short'
  }

  return isGift && !info.canSendGifts ? 'cannot-gift' : 'ready'
}

export function useCheckout({ kind, offer }: ItemShopCheckout) {
  const { accountsArray } = useGetAccounts()
  const accountInfo = useItemShopStore((state) => state.accountInfo)
  const isActing = useItemShopStore((state) => state.isActing)
  const setActing = useItemShopStore((state) => state.setActing)

  const [selectedIds, setSelectedIds] = useState<Array<string>>([])
  const [search, setSearch] = useState('')
  const [lookup, setLookup] = useState<PartyPlayerLookupResponse | null>(
    null
  )
  const [isSearching, setIsSearching] = useState(false)
  const hasSearched = useRef(false)
  const [checks, setChecks] = useState<Array<ItemShopGiftCheck> | null>(
    null
  )

  const isGift = kind === 'gift'
  const receiver = lookup?.success ? lookup.data : null

  const balances = accountsArray.map((account) => {
    const info = accountInfo[account.accountId]

    return {
      account,
      status: balanceStatus(info, offer.price, isGift),
      vbucks: info?.error ? undefined : info?.vbucks,
    }
  })
  const areBalancesLoaded = balances.every(
    ({ status }) => status !== 'loading'
  )
  const readyAccounts = balances
    .filter(({ status }) => status === 'ready')
    .map(({ account }) => account)
  const readyIds = readyAccounts.map(({ accountId }) => accountId).join()

  const accounts: Array<CheckoutAccount> = balances
    .map((item): CheckoutAccount => {
      if (!receiver || item.status !== 'ready') {
        return item
      }

      const check = checks?.find(
        ({ accountId }) => accountId === item.account.accountId
      )

      return {
        ...item,
        errorMessage: check?.errorMessage,
        status: check?.status ?? 'checking',
      }
    })
    .sort(
      (a, b) =>
        Number(isBlocked(a)) - Number(isBlocked(b)) ||
        (b.vbucks ?? 0) - (a.vbucks ?? 0)
    )
  const payers = accounts
    .filter(
      ({ account, status }) =>
        selectedIds.includes(account.accountId) &&
        payableStatuses.includes(status)
    )
    .map(({ account }) => account)
  const canConfirm =
    !isActing && payers.length > 0 && (!isGift || receiver !== null)

  useEffect(() => {
    window.electronAPI.itemShopRequestAccounts(accountsArray)

    const listener = window.electronAPI.notificationLookupPartyPlayer(
      async (response) => {
        // The Party page and closed checkouts get their answers here too
        if (!hasSearched.current) {
          return
        }

        setIsSearching(false)
        setLookup(response)
      }
    )

    return () => {
      listener.removeListener()
    }
  }, [])

  useEffect(() => {
    if (!receiver || !areBalancesLoaded) {
      return
    }

    let isCurrent = true

    window.electronAPI
      .itemShopCheckGift({
        accounts: readyAccounts,
        offerId: offer.offerId,
        receiverAccountId: receiver.lookup.id,
      })
      .then((response) => {
        if (isCurrent) {
          setChecks(response)
        }
      })

    return () => {
      isCurrent = false
      setChecks(null)
    }
  }, [receiver, areBalancesLoaded, readyIds])

  const handleSearch: FormEventHandler<HTMLFormElement> = (event) => {
    event.preventDefault()

    if (search.trim() === '') {
      return
    }

    hasSearched.current = true
    setIsSearching(true)
    setLookup(null)
    window.electronAPI.lookupPartyPlayer(accountsArray, search)
  }

  /** A gift has a single sender, a purchase can be made on many accounts */
  const handleToggle = (accountId: string) => {
    if (isGift) {
      setSelectedIds([accountId])
    } else {
      setSelectedIds((current) =>
        current.includes(accountId)
          ? current.filter((id) => id !== accountId)
          : [...current, accountId]
      )
    }
  }

  const handleConfirm = () => {
    if (!canConfirm) {
      return
    }

    const item = {
      offerId: offer.offerId,
      offerTitle: offer.title,
      imageUrl: offer.imageUrl,
      expectedTotalPrice: offer.price,
    }

    setActing(true)

    if (!isGift) {
      window.electronAPI.itemShopPurchase({ ...item, accounts: payers })
    } else if (receiver) {
      window.electronAPI.itemShopGift({
        ...item,
        account: payers[0],
        receiverAccountId: receiver.lookup.id,
        receiverDisplayName: receiver.lookup.displayName,
      })
    }
  }

  return {
    accounts,
    canConfirm,
    isActing,
    isGift,
    isSearching,
    lookup,
    payers,
    receiver,
    search,
    selectedIds,

    handleConfirm,
    handleSearch,
    handleToggle,
    setSearch,
  }
}
