import type { ItemShopOffer } from '../../../types/item-shop'
import type { OfferOwnership } from './-ownership'

import { Circle, CircleCheck, Gift, Heart } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { ShopOfferImage } from '../../../components/item-shop/offer-image'
import { Badge } from '../../../components/ui/badge'
import { Button } from '../../../components/ui/button'
import { VBucks } from '../../../components/vbucks'

import { OfferContents } from './-offer-contents'
import { offerOwnership } from './-ownership'

import { useGiftRemindersStore } from '../../../state/stw-operations/gift-reminders'
import { useItemShopStore } from '../../../state/stw-operations/item-shop'

import { numberWithCommaSeparator } from '../../../lib/parsers/numbers'
import { cn } from '../../../lib/utils'

function remainingLabel(outDate: string | null | undefined, now: number) {
  if (!outDate) {
    return null
  }

  const end = new Date(outDate).getTime()

  if (Number.isNaN(end)) {
    return null
  }

  const diff = end - now

  if (diff <= 60_000) {
    return 'soon'
  }

  const totalMinutes = Math.floor(diff / 60_000)
  const days = Math.floor(totalMinutes / (60 * 24))
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60)
  const minutes = totalMinutes % 60

  if (days > 0) {
    return `${days}d ${hours}h`
  }

  if (hours > 0) {
    return `${hours}h ${minutes}m`
  }

  return `${minutes}m`
}

export function OfferGrid({
  offers,
  catalogExpiration,
  ownedIds,
}: {
  offers: Array<ItemShopOffer>
  catalogExpiration: string | null
  ownedIds: Set<string> | null
}) {
  const [now, setNow] = useState(() => Date.now())

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(Date.now())
    }, 30_000)

    return () => {
      window.clearInterval(timer)
    }
  }, [])

  return (
    <div className="gap-3 grid grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))]">
      {offers.map((offer) => (
        <OfferCard
          key={offer.offerId}
          offer={offer}
          ownership={ownedIds && offerOwnership(offer, ownedIds)}
          remaining={remainingLabel(offer.outDate || catalogExpiration, now)}
        />
      ))}
    </div>
  )
}

function OfferCard({
  offer,
  ownership,
  remaining,
}: {
  offer: ItemShopOffer
  ownership: OfferOwnership | null
  remaining: string | null
}) {
  const { t } = useTranslation(['stw-operations'])
  const OwnershipIcon = ownership === 'not-owned' ? Circle : CircleCheck
  const isActing = useItemShopStore((state) => state.isActing)
  const setCheckout = useItemShopStore((state) => state.setCheckout)
  const payers = useItemShopStore(
    (state) =>
      Object.values(state.accountInfo).filter(
        (info) => !info.error && info.vbucks >= offer.price
      ).length
  )
  const isReminder = useGiftRemindersStore((state) =>
    state.reminders.some((item) => item.offerId === offer.offerId)
  )
  const addReminder = useGiftRemindersStore((state) => state.addReminder)
  const removeReminder = useGiftRemindersStore(
    (state) => state.removeReminder
  )

  return (
    <article className="bg-muted/20 border flex flex-col overflow-hidden relative rounded-xl transition-colors hover:border-muted-foreground/40">
      <ShopOfferImage
        src={offer.imageUrl}
        className={cn(
          'aspect-[4/3] bg-gradient-to-b from-transparent',
          rarityGradient(offer.rarity)
        )}
      />
      <div className="absolute flex gap-1 left-2 top-2">
        {offer.isBundle && (
          <Badge className="bg-amber-400 hover:bg-amber-400 px-2 text-[11px] text-black">
            {t('item-shop.bundle')}
          </Badge>
        )}
        {remaining && (
          <Badge
            className="bg-black/60 px-2 text-[11px]"
            variant="secondary"
            title={t(
              remaining === 'soon'
                ? 'item-shop.leaves-soon'
                : 'item-shop.leaves',
              { time: remaining }
            )}
          >
            {remaining === 'soon' ? t('item-shop.leaves-soon') : remaining}
          </Badge>
        )}
      </div>
      {offer.giftable && (
        <button
          className="absolute bg-black/50 hover:bg-black/80 p-1.5 right-2 rounded-full top-2"
          type="button"
          title={t('item-shop.gift-reminders.save')}
          aria-pressed={isReminder}
          onClick={() =>
            isReminder ? removeReminder(offer.offerId) : addReminder(offer)
          }
        >
          <Heart
            className={cn(
              'size-4 text-white',
              isReminder && 'fill-current text-rose-400'
            )}
          />
        </button>
      )}
      <div className="flex flex-1 flex-col gap-1 p-2.5">
        <div
          className="font-medium leading-tight text-sm truncate"
          title={offer.title}
        >
          {offer.title}
        </div>
        <div className="text-[11px] text-muted-foreground truncate">
          {offer.type} · {offer.section}
        </div>
        {ownership && (
          <div
            className={cn('flex gap-1 items-center text-xs', {
              'text-emerald-400': ownership === 'owned',
              'text-amber-400': ownership === 'partly-owned',
              'text-muted-foreground': ownership === 'not-owned',
            })}
          >
            <OwnershipIcon className="shrink-0 size-3.5" />
            {t(`item-shop.main-account.${ownership}`)}
          </div>
        )}
        {offer.items && <OfferContents items={offer.items} />}
        <div className="flex flex-wrap gap-x-1.5 items-center mt-auto pt-1 text-sm">
          <VBucks
            amount={offer.price}
            className="font-semibold"
          />
          {offer.regularPrice > offer.price && (
            <span className="line-through text-muted-foreground text-xs">
              {numberWithCommaSeparator(offer.regularPrice)}
            </span>
          )}
          <span className="ml-auto text-[11px] text-muted-foreground">
            {t('item-shop.can-afford', { count: payers })}
          </span>
        </div>
        <div className="flex gap-1.5 pt-1">
          <Button
            size="sm"
            className="flex-1 h-8"
            onClick={() => setCheckout({ kind: 'purchase', offer })}
            disabled={isActing}
          >
            {t('item-shop.buy')}
          </Button>
          <Button
            size="sm"
            variant="secondary"
            className="flex-1 gap-1.5 h-8"
            onClick={() => setCheckout({ kind: 'gift', offer })}
            disabled={isActing || !offer.giftable}
            title={offer.giftable ? undefined : t('item-shop.not-giftable')}
          >
            <Gift className="size-3.5" />
            {t('item-shop.gift')}
          </Button>
        </div>
      </div>
    </article>
  )
}

function rarityGradient(rarity: string) {
  const value = rarity.toLowerCase()

  if (value.includes('mythic') || value.includes('legendary')) {
    return 'to-amber-500/30'
  }

  if (value.includes('epic')) {
    return 'to-purple-500/30'
  }

  if (value.includes('uncommon')) {
    return 'to-green-500/30'
  }

  if (value.includes('rare')) {
    return 'to-sky-500/30'
  }

  return 'to-muted-foreground/20'
}
