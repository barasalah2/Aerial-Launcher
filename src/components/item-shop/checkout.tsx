import type { ItemShopCheckout } from '../../types/item-shop'

import { UpdateIcon } from '@radix-ui/react-icons'
import { Gift, Search, ShoppingBag } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Button } from '../ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from '../ui/dialog'
import { Input } from '../ui/input'
import { VBucks } from '../vbucks'

import { AccountPicker } from './account-picker'
import { useCheckout } from './hooks'
import { ShopOfferImage } from './offer-image'
import { GiftReceiverInfo } from './receiver-info'

import { useItemShopStore } from '../../state/stw-operations/item-shop'

import { relativeTime } from '../../lib/dates'
import { parseCustomDisplayName } from '../../lib/utils'

export function Checkout() {
  const checkout = useItemShopStore((state) => state.checkout)
  const isActing = useItemShopStore((state) => state.isActing)
  const setCheckout = useItemShopStore((state) => state.setCheckout)

  if (!checkout) {
    return null
  }

  return (
    <Dialog
      open
      onOpenChange={() => {
        if (!isActing) {
          setCheckout(null)
        }
      }}
    >
      <CheckoutContent {...checkout} />
    </Dialog>
  )
}

function CheckoutContent({ kind, offer }: ItemShopCheckout) {
  const { t } = useTranslation(['stw-operations', 'general'])
  const {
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
  } = useCheckout({ kind, offer })
  const ConfirmIcon = isGift ? Gift : ShoppingBag

  return (
    <DialogContent className="flex flex-col max-h-[95vh] max-w-lg">
      <div className="flex gap-4 items-center pr-6">
        <ShopOfferImage
          src={offer.imageUrl}
          className="rounded-lg shrink-0 size-20"
        />
        <div className="min-w-0 space-y-1">
          <DialogTitle className="leading-tight">
            {t(isGift ? 'item-shop.confirm-gift' : 'item-shop.confirm-buy', {
              name: offer.title,
            })}
          </DialogTitle>
          <VBucks
            amount={offer.price}
            className="font-medium"
          />
          {offer.outDate && (
            <DialogDescription className="text-xs">
              {t('item-shop.gift-reminders.leaves', {
                time: relativeTime(offer.outDate),
              })}
            </DialogDescription>
          )}
        </div>
      </div>

      {isGift && (
        <section className="shrink-0 space-y-2">
          <h3 className="font-medium text-sm">{t('item-shop.receiver')}</h3>
          <form
            className="flex gap-2"
            onSubmit={handleSearch}
          >
            <Input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t('item-shop.receiver-search')}
              disabled={isSearching || isActing}
              autoFocus
            />
            <Button
              type="submit"
              size="icon"
              variant="secondary"
              className="shrink-0"
              disabled={isSearching || isActing || search.trim() === ''}
              aria-label={t('actions.search', { ns: 'general' })}
            >
              {isSearching ? (
                <UpdateIcon className="animate-spin" />
              ) : (
                <Search className="size-4" />
              )}
            </Button>
          </form>
          {lookup && !lookup.success && (
            <div className="text-muted-foreground text-xs">
              {lookup.errorMessage ??
                t('form.player.search-empty', { ns: 'general' })}
            </div>
          )}
          {receiver && <GiftReceiverInfo data={receiver} />}
        </section>
      )}

      <section className="flex flex-col gap-2 min-h-0">
        <h3 className="font-medium text-sm">
          {t(isGift ? 'item-shop.pick-sender' : 'item-shop.pick-buyers')}
        </h3>
        <AccountPicker
          accounts={accounts}
          isGift={isGift}
          price={offer.price}
          receiver={receiver}
          selectedIds={selectedIds}
          onToggle={handleToggle}
        />
      </section>

      <DialogFooter className="gap-3 items-center sm:justify-between">
        <span className="min-w-0 text-muted-foreground text-sm truncate">
          {payers.length > 0 &&
            (receiver
              ? t('item-shop.gift-summary', {
                  from: parseCustomDisplayName(payers[0]),
                  to: receiver.lookup.displayName,
                })
              : !isGift &&
                t('item-shop.buy-summary', { count: payers.length }))}
        </span>
        <Button
          className="gap-2 shrink-0"
          onClick={handleConfirm}
          disabled={!canConfirm}
        >
          {isActing ? (
            <UpdateIcon className="animate-spin" />
          ) : (
            <ConfirmIcon className="size-4" />
          )}
          {t(isGift ? 'item-shop.gift' : 'item-shop.buy')}
          <VBucks amount={offer.price * Math.max(payers.length, 1)} />
        </Button>
      </DialogFooter>
    </DialogContent>
  )
}
