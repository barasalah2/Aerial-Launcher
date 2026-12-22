import type { ItemShopGiftReminder } from '../types/item-shop'

import { useNavigate } from '@tanstack/react-router'
import { Heart, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from './ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from './ui/dialog'

import { useGiftRemindersStore } from '../state/stw-operations/gift-reminders'

import { relativeTime } from '../lib/dates'
import { numberWithCommaSeparator } from '../lib/parsers/numbers'

export function GiftReminder() {
  const { t } = useTranslation(['stw-operations'])
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const reminders = useGiftRemindersStore((state) => state.reminders)
  const setReminders = useGiftRemindersStore((state) => state.setReminders)
  const removeReminder = useGiftRemindersStore(
    (state) => state.removeReminder
  )

  useEffect(() => {
    window.electronAPI.itemShopLoadGiftReminders().then((saved) => {
      setReminders(saved)
      setOpen(saved.length > 0)
    })

    const listener = window.electronAPI.itemShopGiftResult(
      async ({ gifts }) => {
        if (gifts.length > 0) {
          removeReminder(gifts[0].offerId)
        }
      }
    )

    return () => {
      listener.removeListener()
    }
  }, [])

  const handleRemove = (offerId: string) => {
    removeReminder(offerId)
    setOpen(reminders.length > 1)
  }

  const handleOpenShop = () => {
    setOpen(false)
    navigate({ to: '/stw-operations/item-shop' })
  }

  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
    >
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex gap-2 items-center">
            <Heart className="fill-current size-5 text-rose-400" />
            {t('item-shop.gift-reminders.title')}
          </DialogTitle>
          <DialogDescription>
            {t('item-shop.gift-reminders.description')}
          </DialogDescription>
        </DialogHeader>
        <ul className="max-h-72 overflow-y-auto space-y-2">
          {[...reminders]
            .sort((a, b) => leaveTime(a) - leaveTime(b))
            .map((reminder) => (
              <li
                className="flex gap-3 items-center border p-2 rounded-lg"
                key={reminder.offerId}
              >
                <div className="bg-black/40 overflow-hidden rounded shrink-0 size-12">
                  {reminder.imageUrl && (
                    <img
                      src={reminder.imageUrl}
                      alt=""
                      className="object-contain size-full"
                      referrerPolicy="no-referrer"
                    />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-medium text-sm truncate">
                    {reminder.title}
                  </div>
                  <div className="text-muted-foreground text-xs">
                    {t('item-shop.price', {
                      price: numberWithCommaSeparator(reminder.price),
                    })}
                    {reminder.outDate &&
                      ` · ${
                        leaveTime(reminder) > Date.now()
                          ? t('item-shop.gift-reminders.leaves', {
                              time: relativeTime(reminder.outDate),
                            })
                          : t('item-shop.gift-reminders.left')
                      }`}
                  </div>
                </div>
                <Button
                  className="shrink-0 size-8"
                  size="icon"
                  variant="ghost"
                  title={t('item-shop.gift-reminders.remove')}
                  onClick={() => handleRemove(reminder.offerId)}
                >
                  <X className="size-4" />
                </Button>
              </li>
            ))}
        </ul>
        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={() => setOpen(false)}
          >
            {t('item-shop.gift-reminders.later')}
          </Button>
          <Button onClick={handleOpenShop}>
            {t('item-shop.gift-reminders.open-shop')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

function leaveTime({ outDate }: ItemShopGiftReminder) {
  return outDate ? Date.parse(outDate) : Number.MAX_SAFE_INTEGER
}
