import type { ItemShopGiftReminder } from '../../types/item-shop'

import { useNavigate } from '@tanstack/react-router'
import { Gift, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Button } from '../ui/button'
import { VBucks } from '../vbucks'

import { useCurrentOffer } from './hooks'
import { ShopOfferImage } from './offer-image'

import { useGiftRemindersStore } from '../../state/stw-operations/gift-reminders'
import { useItemShopStore } from '../../state/stw-operations/item-shop'

import { relativeTime } from '../../lib/dates'

export function GiftReminderList({ onLeave }: { onLeave?: () => void }) {
  const reminders = useGiftRemindersStore((state) => state.reminders)

  return (
    <ul className="gap-2 grid grid-cols-[repeat(auto-fit,minmax(15rem,1fr))]">
      {[...reminders]
        .sort(
          (a, b) =>
            Number(hasLeft(a)) - Number(hasLeft(b)) ||
            leaveTime(a) - leaveTime(b)
        )
        .map((reminder) => (
          <GiftReminderItem
            reminder={reminder}
            key={reminder.offerId}
            onLeave={onLeave}
          />
        ))}
    </ul>
  )
}

function GiftReminderItem({
  reminder,
  onLeave,
}: {
  reminder: ItemShopGiftReminder
  onLeave?: () => void
}) {
  const { t } = useTranslation(['stw-operations'])
  const navigate = useNavigate()
  const offer = useCurrentOffer(reminder)
  const setCheckout = useItemShopStore((state) => state.setCheckout)
  const removeReminder = useGiftRemindersStore(
    (state) => state.removeReminder
  )
  const isGone = hasLeft(offer)

  const handleCheckout = (kind: 'gift' | 'purchase') => {
    onLeave?.()
    setCheckout({ kind, offer })
  }

  const handleOpenShop = () => {
    onLeave?.()
    navigate({
      to: '/stw-operations/item-shop',
      search: { item: offer.title },
    })
  }

  return (
    <li className="bg-muted/20 border flex gap-3 p-2 relative rounded-lg">
      <button
        className="shrink-0"
        type="button"
        title={t('item-shop.gift-reminders.open-shop')}
        onClick={handleOpenShop}
      >
        <ShopOfferImage
          src={offer.imageUrl}
          className="rounded size-20"
        />
      </button>
      <div className="flex flex-1 flex-col min-w-0">
        <button
          className="font-medium hover:underline pr-6 text-left text-sm truncate"
          type="button"
          title={offer.title}
          onClick={handleOpenShop}
        >
          {offer.title}
        </button>
        <div className="flex gap-2 items-center text-muted-foreground text-xs">
          <VBucks
            amount={offer.price}
            className="text-foreground"
          />
          <span className="truncate">
            {isGone
              ? t('item-shop.gift-reminders.left')
              : offer.outDate &&
                t('item-shop.gift-reminders.leaves', {
                  time: relativeTime(offer.outDate),
                })}
          </span>
        </div>
        {!isGone && (
          <div className="flex gap-1.5 mt-auto">
            <Button
              className="flex-1 gap-1.5 h-7 text-xs"
              size="sm"
              onClick={() => handleCheckout('gift')}
            >
              <Gift className="size-3.5" />
              {t('item-shop.gift')}
            </Button>
            <Button
              className="flex-1 h-7 text-xs"
              size="sm"
              variant="secondary"
              onClick={() => handleCheckout('purchase')}
            >
              {t('item-shop.buy')}
            </Button>
          </div>
        )}
      </div>
      <Button
        className="absolute right-1 size-6 text-muted-foreground top-1"
        size="icon"
        variant="ghost"
        title={t('item-shop.gift-reminders.remove')}
        onClick={() => removeReminder(reminder.offerId)}
      >
        <X className="size-3.5" />
      </Button>
    </li>
  )
}

function hasLeft(reminder: ItemShopGiftReminder) {
  return leaveTime(reminder) <= Date.now()
}

function leaveTime({ outDate }: ItemShopGiftReminder) {
  return outDate ? Date.parse(outDate) : Number.MAX_SAFE_INTEGER
}
