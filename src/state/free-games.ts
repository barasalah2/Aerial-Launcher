import type { FreeGamesData } from '../types/free-games'

import { create } from 'zustand'

import { useAccountListStore } from './accounts/list'

type FreeGamesState = {
  data: FreeGamesData | null
  loading: boolean
  failed: boolean

  setData: (data: FreeGamesData) => void
}

export const useFreeGamesStore = create<FreeGamesState>()((set) => ({
  data: null,
  loading: false,
  failed: false,

  setData: (data) => set({ data, failed: false }),
}))

/**
 * Loads the free games and checks every account's library
 */
export async function loadFreeGames() {
  const accounts = Object.values(useAccountListStore.getState().accounts)

  useFreeGamesStore.setState({ loading: true })

  try {
    useFreeGamesStore
      .getState()
      .setData(await window.electronAPI.freeGamesLoad(accounts))
  } catch {
    useFreeGamesStore.setState({ failed: true })
  } finally {
    useFreeGamesStore.setState({ loading: false })
  }
}
