import { create } from 'zustand'
import { persist } from 'zustand/middleware'

type ItemShopMainAccountState = {
  accountId: string | null

  setAccountId: (accountId: string | null) => void
}

/** The account whose locker marks the shop items as owned */
export const useItemShopMainAccountStore =
  create<ItemShopMainAccountState>()(
    persist(
      (set) => ({
        accountId: null,

        setAccountId: (accountId) => set({ accountId }),
      }),
      { name: 'aerial-item-shop-main-account' }
    )
  )
