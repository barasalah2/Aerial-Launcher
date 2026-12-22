import type { ChangeEventHandler, FormEventHandler } from 'react'
import type { SelectOption } from '../../../components/ui/third-party/extended/input-tags'
import type { ItemShopGiftCheck, ItemShopOffer } from '../../../types/item-shop'
import type { PartyPlayerLookupResponse } from '../../../types/party'
import type { ItemShopSort } from './-sort'

import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { useAccountSelectorData } from '../../../components/selectors/accounts/hooks'
import { useGiftRemindersStore } from '../../../state/stw-operations/gift-reminders'
import { useItemShopStore } from '../../../state/stw-operations/item-shop'

import { sortOffers } from './-sort'

import { toast } from '../../../lib/notifications'

// A bundle is found by its main item's type and as a bundle
function offerTypes(offer: ItemShopOffer) {
  return offer.isBundle ? [offer.type, 'Bundle'] : [offer.type]
}

function countByType(offers: Array<ItemShopOffer>) {
  const counts = new Map<string, number>()

  offers.flatMap(offerTypes).forEach((type) => {
    counts.set(type, (counts.get(type) ?? 0) + 1)
  })

  return counts
}

export function useItemShopPage() {
  const { t } = useTranslation(['stw-operations', 'general'])

  const accounts = useItemShopStore((state) => state.accounts)
  const tags = useItemShopStore((state) => state.tags)
  const catalog = useItemShopStore((state) => state.catalog)
  const reminders = useGiftRemindersStore((state) => state.reminders)
  const accountInfo = useItemShopStore((state) => state.accountInfo)
  const isLoadingCatalog = useItemShopStore((state) => state.isLoadingCatalog)
  const isActing = useItemShopStore((state) => state.isActing)
  const storeUpdateAccounts = useItemShopStore((state) => state.updateAccounts)
  const storeUpdateTags = useItemShopStore((state) => state.updateTags)
  const setCatalog = useItemShopStore((state) => state.setCatalog)
  const setAccountInfo = useItemShopStore((state) => state.setAccountInfo)
  const setLoadingCatalog = useItemShopStore(
    (state) => state.setLoadingCatalog
  )
  const setLoadingAccounts = useItemShopStore(
    (state) => state.setLoadingAccounts
  )
  const setActing = useItemShopStore((state) => state.setActing)

  const {
    accounts: accountOptions,
    areThereAccounts,
    isSelectedEmpty,
    parsedSelectedAccounts,
    parsedSelectedTags,
    tags: tagOptions,
    getAccounts,
  } = useAccountSelectorData({
    selectedAccounts: accounts,
    selectedTags: tags,
  })

  const [search, setSearch] = useState('')
  const [section, setSection] = useState('all')
  const [selectedTypes, setSelectedTypes] = useState<Array<string>>([])
  const [onlyReminders, setOnlyReminders] = useState(false)
  const [sort, setSort] = useState<ItemShopSort>('section')
  const [creatorCode, setCreatorCode] = useState('')
  const [buyOffer, setBuyOffer] = useState<ItemShopOffer | null>(null)
  const [giftOffer, setGiftOffer] = useState<ItemShopOffer | null>(null)
  const [giftSearch, setGiftSearch] = useState('')
  const [giftLookup, setGiftLookup] =
    useState<PartyPlayerLookupResponse | null>(null)
  const [isSearchingGift, setIsSearchingGift] = useState(false)
  const [giftChecks, setGiftChecks] =
    useState<Array<ItemShopGiftCheck> | null>(null)

  const selectedAccountData = getAccounts()
  const selectedAccountIds = selectedAccountData
    .map(({ accountId }) => accountId)
    .join()
  const giftAccounts = selectedAccountData.filter(({ accountId }) => {
    const check = giftChecks?.find((item) => item.accountId === accountId)

    return !check || ['allowed', 'unknown'].includes(check.status)
  })
  const isBusy = isActing
  const isDisabledForm = isSelectedEmpty || !areThereAccounts

  const matchingOffers = useMemo(() => {
    const query = search.trim().toLowerCase()

    return catalog.offers.filter((offer) => {
      if (
        onlyReminders &&
        !reminders.some((item) => item.offerId === offer.offerId)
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
  }, [catalog.offers, onlyReminders, reminders, search, section])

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

  useEffect(() => {
    const catalogListener = window.electronAPI.itemShopCatalogResponse(
      async (payload) => {
        setCatalog(payload)
      }
    )
    const giftsListener = window.electronAPI.itemShopGiftHistoryResponse(
      async (gifts) => {
        useItemShopStore.getState().setGifts(gifts)
      }
    )
    const accountListener = window.electronAPI.itemShopAccountResponse(
      async (info) => {
        setAccountInfo(info)
      }
    )
    const accountsDone = window.electronAPI.itemShopAccountsDone(
      async () => {
        setLoadingAccounts(false)
      }
    )
    const creatorListener = window.electronAPI.itemShopCreatorCodeResult(
      async (results) => {
        setActing(false)
        const ok = results.filter((item) => item.success).length

        if (ok > 0) {
          toast(
            t('item-shop.creator.success', {
              count: ok,
            })
          )
        } else {
          const firstError = results.find((item) => !item.success)
          toast(
            t('item-shop.creator.error-detail', {
              error:
                firstError?.errorMessage ??
                firstError?.error ??
                'unknown',
            })
          )
        }

        if (selectedAccountData.length > 0) {
          setLoadingAccounts(true)
          window.electronAPI.itemShopRequestAccounts(selectedAccountData)
        }
      }
    )
    const purchaseListener = window.electronAPI.itemShopPurchaseResult(
      async (payload) => {
        setActing(false)
        const ok = payload.results.filter((item) => item.success).length
        const failed = payload.results.find((item) => !item.success)

        if (payload.gifts.length > 0) {
          useItemShopStore.getState().prependGifts(payload.gifts)
        }

        if (ok > 0) {
          toast(t('item-shop.purchase-success', { count: ok }))
        }

        if (failed) {
          toast(
            t('item-shop.purchase-error', {
              error: failed.errorMessage ?? failed.error,
            })
          )
        }

        setBuyOffer(null)

        if (selectedAccountData.length > 0) {
          setLoadingAccounts(true)
          window.electronAPI.itemShopRequestAccounts(selectedAccountData)
        }
      }
    )
    const giftListener = window.electronAPI.itemShopGiftResult(
      async (payload) => {
        setActing(false)
        const failed = payload.results.find((item) => !item.success)

        if (payload.gifts.length > 0) {
          useItemShopStore.getState().prependGifts(payload.gifts)
          payload.gifts.forEach((gift) => {
            toast(
              t('item-shop.gift-notification', {
                item: gift.title,
                from: gift.fromDisplayName,
                to: gift.toDisplayName,
                price: gift.price,
                code: gift.creatorCode || '-',
              })
            )
          })
        }

        if (failed) {
          toast(
            t('item-shop.gift-error', {
              error: failed.errorMessage ?? failed.error,
            })
          )
        }

        setGiftOffer(null)
        setGiftLookup(null)
        setGiftSearch('')

        if (selectedAccountData.length > 0) {
          setLoadingAccounts(true)
          window.electronAPI.itemShopRequestAccounts(selectedAccountData)
        }
      }
    )
    const lookupListener = window.electronAPI.notificationLookupPartyPlayer(
      async (response) => {
        setIsSearchingGift(false)
        setGiftLookup(response)
      }
    )

    window.electronAPI.itemShopRequestGiftHistory()

    return () => {
      catalogListener.removeListener()
      giftsListener.removeListener()
      accountListener.removeListener()
      accountsDone.removeListener()
      creatorListener.removeListener()
      purchaseListener.removeListener()
      giftListener.removeListener()
      lookupListener.removeListener()
    }
  }, [selectedAccountData, setAccountInfo, setActing, setCatalog, setLoadingAccounts, t])

  useEffect(() => {
    if (!giftOffer?.giftable || !giftLookup?.success) {
      return
    }

    let isCurrent = true

    window.electronAPI
      .itemShopCheckGift({
        accounts: getAccounts(),
        offerId: giftOffer.offerId,
        receiverAccountId: giftLookup.data.lookup.id,
      })
      .then((checks) => {
        if (isCurrent) {
          setGiftChecks(checks)
        }
      })

    return () => {
      isCurrent = false
      setGiftChecks(null)
    }
  }, [giftOffer, giftLookup, selectedAccountIds])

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
    setOnlyReminders(false)
  }

  const handleLoad = () => {
    if (isDisabledForm) {
      return
    }

    const selected = getAccounts()

    if (selected.length <= 0) {
      return
    }

    setLoadingCatalog(true)
    setLoadingAccounts(true)
    window.electronAPI.itemShopLoadCache()
    window.electronAPI.itemShopRequestCatalog(selected[0])
    window.electronAPI.itemShopRequestAccounts(selected)
  }

  const handleApplyCreatorCode = () => {
    if (isDisabledForm || creatorCode.trim() === '') {
      return
    }

    setActing(true)
    window.electronAPI.itemShopApplyCreatorCode({
      accounts: getAccounts(),
      code: creatorCode,
    })
  }

  const handleBuy = () => {
    if (!buyOffer || isDisabledForm) {
      return
    }

    setActing(true)
    window.electronAPI.itemShopPurchase({
      accounts: getAccounts(),
      offerId: buyOffer.offerId,
      offerTitle: buyOffer.title,
      imageUrl: buyOffer.imageUrl,
      expectedTotalPrice: buyOffer.price,
    })
  }

  const handleSearchGift: FormEventHandler<HTMLFormElement> = (event) => {
    event.preventDefault()

    const selected = getAccounts()

    if (giftSearch.trim() === '' || selected.length <= 0) {
      return
    }

    setIsSearchingGift(true)
    setGiftLookup(null)
    window.electronAPI.lookupPartyPlayer(selected, giftSearch)
  }

  const handleChangeGiftSearch: ChangeEventHandler<HTMLInputElement> = (
    event
  ) => {
    setGiftSearch(event.target.value)
  }

  const handleGift = () => {
    if (!giftOffer || !giftLookup?.success || isDisabledForm) {
      return
    }

    setActing(true)
    window.electronAPI.itemShopGift({
      accounts: giftAccounts,
      offerId: giftOffer.offerId,
      offerTitle: giftOffer.title,
      imageUrl: giftOffer.imageUrl,
      iconFile: giftOffer.iconFile,
      expectedTotalPrice: giftOffer.price,
      receiverAccountId: giftLookup.data.lookup.id,
      receiverDisplayName: giftLookup.data.lookup.displayName,
    })
  }

  return {
    accountInfo,
    accountOptions,
    areThereAccounts,
    buyOffer,
    catalog,
    creatorCode,
    giftAccounts,
    giftChecks,
    giftLookup,
    giftOffer,
    giftSearch,
    isActing,
    isBusy,
    isDisabledForm,
    isLoadingCatalog,
    isSearchingGift,
    offers,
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
    handleBuy,
    handleChangeGiftSearch,
    handleClearFilters,
    handleGift,
    handleLoad,
    handleSearchGift,
    setBuyOffer,
    setCreatorCode,
    setGiftOffer,
    setOnlyReminders,
    setSearch,
    setSection,
    setSelectedTypes,
    setSort,
    updateAccounts,
    updateTags,
  }
}
