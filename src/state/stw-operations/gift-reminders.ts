import type {
  ItemShopGiftReminder,
  ItemShopOffer,
} from '../../types/item-shop'

import { create } from 'zustand'

type GiftRemindersState = {
  reminders: Array<ItemShopGiftReminder>

  setReminders: (reminders: Array<ItemShopGiftReminder>) => void
  addReminder: (offer: ItemShopOffer) => void
  removeReminder: (offerId: string) => void
}

export const useGiftRemindersStore = create<GiftRemindersState>()(
  (set, get) => {
    const save = (reminders: Array<ItemShopGiftReminder>) => {
      set({ reminders })
      window.electronAPI.itemShopSaveGiftReminders(reminders)
    }

    return {
      reminders: [],

      setReminders: (reminders) => set({ reminders }),
      addReminder: ({ offerId, title, imageUrl, price, outDate }) =>
        save([
          ...get().reminders,
          { offerId, title, imageUrl, price, outDate },
        ]),
      removeReminder: (offerId) =>
        save(get().reminders.filter((item) => item.offerId !== offerId)),
    }
  }
)
