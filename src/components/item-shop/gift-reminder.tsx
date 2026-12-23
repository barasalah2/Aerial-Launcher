import { useNavigate } from '@tanstack/react-router'
import { Heart } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Button } from '../ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '../ui/dialog'

import { GiftReminderList } from './gift-reminder-list'

import { useGiftRemindersStore } from '../../state/stw-operations/gift-reminders'

export function GiftReminder() {
  const { t } = useTranslation(['stw-operations'])
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const hasReminders = useGiftRemindersStore(
    (state) => state.reminders.length > 0
  )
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

  const handleOpenShop = () => {
    setOpen(false)
    navigate({ to: '/stw-operations/item-shop' })
  }

  return (
    <Dialog
      open={open && hasReminders}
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
        <div className="max-h-[50vh] overflow-y-auto">
          <GiftReminderList onLeave={() => setOpen(false)} />
        </div>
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
