import type {
  ItemShopActionResult,
  ItemShopGiftHistoryEntry,
} from '../../types/item-shop'

import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'

import { useAccountListStore } from '../../state/accounts/list'
import { useItemShopStore } from '../../state/stw-operations/item-shop'

import { toast } from '../../lib/notifications'

export function LoadItemShop() {
  const { t } = useTranslation(['stw-operations'])

  useEffect(() => {
    const catalogListener = window.electronAPI.itemShopCatalogResponse(
      async (catalog) => {
        useItemShopStore.getState().setCatalog(catalog)
      }
    )
    const accountListener = window.electronAPI.itemShopAccountResponse(
      async (info) => {
        useItemShopStore.getState().setAccountInfo(info)
      }
    )
    const giftsListener = window.electronAPI.itemShopGiftHistoryResponse(
      async (gifts) => {
        useItemShopStore.getState().setGifts(gifts)
      }
    )
    const creatorListener = window.electronAPI.itemShopCreatorCodeResult(
      async (results) => {
        const failed = results.find((item) => !item.success)
        const applied = results.filter((item) => item.success).length

        useItemShopStore.getState().setActing(false)
        refreshAccounts(results)

        toast(
          applied > 0
            ? t('item-shop.creator.success', { count: applied })
            : t('item-shop.creator.error-detail', {
                error: failed?.errorMessage ?? failed?.error ?? 'unknown',
              })
        )
      }
    )
    const purchaseListener = window.electronAPI.itemShopPurchaseResult(
      async ({ gifts, results }) => {
        const failed = results.find((item) => !item.success)

        finishCheckout(results, gifts)

        if (gifts.length > 0) {
          toast(t('item-shop.purchase-success', { count: gifts.length }))
        }

        if (failed) {
          toast(
            t('item-shop.purchase-error', {
              error: failed.errorMessage ?? failed.error,
            })
          )
        }
      }
    )
    const giftListener = window.electronAPI.itemShopGiftResult(
      async ({ gifts, results }) => {
        const failed = results.find((item) => !item.success)

        finishCheckout(results, gifts)

        gifts.forEach((gift) => {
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

        if (failed) {
          toast(
            t('item-shop.gift-error', {
              error: failed.errorMessage ?? failed.error,
            })
          )
        }
      }
    )

    window.electronAPI.itemShopRequestGiftHistory()

    return () => {
      catalogListener.removeListener()
      accountListener.removeListener()
      giftsListener.removeListener()
      creatorListener.removeListener()
      purchaseListener.removeListener()
      giftListener.removeListener()
    }
  }, [t])

  return null
}

/** The checkout stays open when nothing went through, to try another account */
function finishCheckout(
  results: Array<ItemShopActionResult>,
  gifts: Array<ItemShopGiftHistoryEntry>
) {
  const { prependGifts, setActing, setCheckout } =
    useItemShopStore.getState()

  setActing(false)
  refreshAccounts(results)

  if (gifts.length > 0) {
    prependGifts(gifts)
    setCheckout(null)
  }
}

function refreshAccounts(results: Array<ItemShopActionResult>) {
  const { accounts } = useAccountListStore.getState()

  window.electronAPI.itemShopRequestAccounts(
    results.map(({ accountId }) => accounts[accountId])
  )
}
