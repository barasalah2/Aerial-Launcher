import type { SelectOption } from '../../../components/ui/third-party/extended/input-tags'
import type { ItemShopOffer } from '../../../types/item-shop'
import type { ItemShopSort } from './-sort'

import { useSearch } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'

import { useAccountSelectorData } from '../../../components/selectors/accounts/hooks'
import { useGetAccounts } from '../../../hooks/accounts'
import { useGiftRemindersStore } from '../../../state/stw-operations/gift-reminders'
import { useItemShopStore } from '../../../state/stw-operations/item-shop'

import { offerOwnership } from './-ownership'
import { sortOffers } from './-sort'

const DAY_IN_MS = 24 * 60 * 60 * 1000

// A bundle is found by its main item's type and as a bundle
function offerTypes(offer: ItemShopOffer) {
  return offer.isBundle ? [offer.type, 'Bundle'] : [offer.type]
}

/** The shop rotates once a day, an offer is new when it entered in the last rotation */
function isNewOffer({ inDate }: ItemShopOffer, expiration: string | null) {
  return (
    !!inDate &&
    !!expiration &&
    Date.parse(inDate) >= Date.parse(expiration) - DAY_IN_MS
  )
}

function countByType(offers: Array<ItemShopOffer>) {
  const counts = new Map<string, number>()

  offers.flatMap(offerTypes).forEach((type) => {
    counts.set(type, (counts.get(type) ?? 0) + 1)
  })

  return counts
}

export function useItemShopPage(ownedIds: Set<string> | null) {
  const { item } = useSearch({ from: '/stw-operations/item-shop' })
  const { accountsArray } = useGetAccounts()
  const accounts = useItemShopStore((state) => state.accounts)
  const tags = useItemShopStore((state) => state.tags)
  const catalog = useItemShopStore((state) => state.catalog)
  const reminders = useGiftRemindersStore((state) => state.reminders)
  const accountInfo = useItemShopStore((state) => state.accountInfo)
  const isLoadingCatalog = useItemShopStore((state) => state.isLoadingCatalog)
  const isActing = useItemShopStore((state) => state.isActing)
  const storeUpdateAccounts = useItemShopStore((state) => state.updateAccounts)
  const storeUpdateTags = useItemShopStore((state) => state.updateTags)
  const setLoadingCatalog = useItemShopStore(
    (state) => state.setLoadingCatalog
  )
  const setActing = useItemShopStore((state) => state.setActing)

  const {
    accounts: accountOptions,
    areThereAccounts,
    parsedSelectedAccounts,
    parsedSelectedTags,
    tags: tagOptions,
    getAccounts,
  } = useAccountSelectorData({
    selectedAccounts: accounts,
    selectedTags: tags,
  })

  const [search, setSearch] = useState(item ?? '')
  const [section, setSection] = useState('all')
  const [selectedTypes, setSelectedTypes] = useState<Array<string>>([])
  const [onlyNew, setOnlyNew] = useState(false)
  const [onlyReminders, setOnlyReminders] = useState(false)
  const [onlyNotOwned, setOnlyNotOwned] = useState(false)
  const [sort, setSort] = useState<ItemShopSort>('section')
  const [creatorCode, setCreatorCode] = useState('')

  const selectedAccountData = getAccounts()

  const matchingOffers = useMemo(() => {
    const query = search.trim().toLowerCase()

    return catalog.offers.filter((offer) => {
      if (onlyNew && !isNewOffer(offer, catalog.expiration)) {
        return false
      }

      if (
        onlyReminders &&
        !reminders.some((item) => item.offerId === offer.offerId)
      ) {
        return false
      }

      if (
        onlyNotOwned &&
        ownedIds &&
        offerOwnership(offer, ownedIds) !== 'not-owned'
      ) {
        return false
      }

      if (section !== 'all' && offer.section !== section) {
        return false
      }

      if (query === '') {
        return true
      }

      const numericQuery = Number(query.replace(/[,\s]/g, ''))
      const isPriceQuery =
        query !== '' &&
        Number.isFinite(numericQuery) &&
        /^\d+([.,]\d+)?$/.test(query.replace(/\s/g, ''))

      if (
        isPriceQuery &&
        (offer.price === numericQuery || offer.regularPrice === numericQuery)
      ) {
        return true
      }

      const fields = [
        offer.title,
        offer.type,
        offer.section,
        ...(offer.searchNames ?? []),
      ]

      return fields.some((value) => value.toLowerCase().includes(query))
    })
  }, [
    catalog.expiration,
    catalog.offers,
    onlyNew,
    onlyNotOwned,
    onlyReminders,
    ownedIds,
    reminders,
    search,
    section,
  ])
  const newCount = catalog.offers.filter((offer) =>
    isNewOffer(offer, catalog.expiration)
  ).length

  const matchingCounts = countByType(matchingOffers)
  // Ordered by the whole catalog, so the chips don't move while filtering
  const typeOptions = [...countByType(catalog.offers)]
    .sort(([, a], [, b]) => b - a)
    .map(([type]) => ({ type, count: matchingCounts.get(type) ?? 0 }))

  const offers = useMemo(() => {
    const offersOfType =
      selectedTypes.length > 0
        ? matchingOffers.filter((offer) =>
            offerTypes(offer).some((type) => selectedTypes.includes(type))
          )
        : matchingOffers

    return sortOffers(offersOfType, sort, catalog.expiration)
  }, [catalog.expiration, matchingOffers, selectedTypes, sort])

  const handleLoad = () => {
    setLoadingCatalog(true)
    window.electronAPI.itemShopRequestCatalog(accountsArray[0])
    window.electronAPI.itemShopRequestAccounts(accountsArray)
  }

  useEffect(() => {
    if (!areThereAccounts) {
      return
    }

    const isCurrent =
      catalog.expiration !== null &&
      !catalog.fromCache &&
      Date.parse(catalog.expiration) > Date.now()

    if (isCurrent) {
      window.electronAPI.itemShopRequestAccounts(accountsArray)
      return
    }

    window.electronAPI.itemShopLoadCache()
    handleLoad()
  }, [areThereAccounts])

  const updateAccounts = (value: Array<SelectOption>) => {
    storeUpdateAccounts(value.map((item) => item.value))
  }

  const updateTags = (value: Array<SelectOption>) => {
    storeUpdateTags(value.map((item) => item.value))
  }

  const handleClearFilters = () => {
    setSearch('')
    setSection('all')
    setSelectedTypes([])
    setOnlyNew(false)
    setOnlyNotOwned(false)
    setOnlyReminders(false)
  }

  const handleApplyCreatorCode = () => {
    if (selectedAccountData.length <= 0 || creatorCode.trim() === '') {
      return
    }

    setActing(true)
    window.electronAPI.itemShopApplyCreatorCode({
      accounts: selectedAccountData,
      code: creatorCode,
    })
  }

  return {
    accountInfo,
    accountOptions,
    areThereAccounts,
    catalog,
    creatorCode,
    isActing,
    isLoadingCatalog,
    newCount,
    offers,
    onlyNew,
    onlyNotOwned,
    onlyReminders,
    parsedSelectedAccounts,
    parsedSelectedTags,
    reminders,
    search,
    section,
    selectedAccountData,
    selectedTypes,
    sort,
    tagOptions,
    typeOptions,

    handleApplyCreatorCode,
    handleClearFilters,
    handleLoad,
    setCreatorCode,
    setOnlyNew,
    setOnlyNotOwned,
    setOnlyReminders,
    setSearch,
    setSection,
    setSelectedTypes,
    setSort,
    updateAccounts,
    updateTags,
  }
}
