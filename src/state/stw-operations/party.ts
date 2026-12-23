import type { ComboboxOption } from '../../components/ui/extended/combobox/hooks'
import type { FriendRecord } from '../../types/friends'

import { create } from 'zustand'

import { localeCompareForSorting } from '../../lib/utils'

export type PartyCommonSelectorState = {
  value: Array<ComboboxOption>

  setValue: (value: Array<ComboboxOption>) => void
}

export type PartyActionsState = {
  accounts: Array<string>
  claimState: boolean
  tags: Array<string>

  changeClaimState: (claimState: boolean) => void
  updateAccounts: (accountIds: Array<string>) => void
  updateTags: (tags: Array<string>) => void
}

export type PartyFriends = {
  friends: FriendRecord

  increaseInvitations: (accountIds: Array<string>) => void
  syncFriends: (friends: FriendRecord) => void
}

export const usePartyActionsStore = create<PartyActionsState>()(
  (set) => ({
    accounts: [],
    claimState: false,
    tags: [],

    changeClaimState: (claimState) => set({ claimState }),
    updateAccounts: (accounts) => set({ accounts }),
    updateTags: (tags) => set({ tags }),
  })
)

export const useInviteFriendsSelectorStore =
  create<PartyCommonSelectorState>()((set) => ({
    value: [],

    setValue: (value) => set({ value }),
  }))

export const usePartyFriendsStore = create<PartyFriends>()((set, get) => ({
  friends: {},

  increaseInvitations: (accountIds) => {
    const friends = get().friends
    const toIncrease: FriendRecord = {}

    accountIds.forEach((accountId) => {
      const current = friends[accountId]

      if (current) {
        toIncrease[accountId] = {
          ...current,
          invitations: current.invitations + 1,
        }
      }
    })

    if (Object.keys(toIncrease).length <= 0) {
      return
    }

    const newValue = {
      ...friends,
      ...toIncrease,
    }

    set({ friends: newValue })
  },
  syncFriends: (newList) => {
    const newValue = Object.entries(newList)
      .toSorted(([, itemA], [, itemB]) =>
        localeCompareForSorting(itemA.displayName, itemB.displayName)
      )
      .reduce((accumulator, [accountId, data]) => {
        accumulator[accountId] = data

        return accumulator
      }, {} as FriendRecord)

    set({ friends: newValue })
  },
}))
