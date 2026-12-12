import { useEffect } from 'react'

import { useGetAccounts } from '../../hooks/accounts'
import { loadFreeGames, useFreeGamesStore } from '../../state/free-games'

export function LoadFreeGames() {
  const { idsList } = useGetAccounts()
  const accountIds = idsList.join(',')

  // Re-check when accounts are loaded, added or removed
  useEffect(() => {
    loadFreeGames()
  }, [accountIds])

  useEffect(() => {
    const listener = window.electronAPI.onFreeGamesUpdated(async (data) => {
      useFreeGamesStore.getState().setData(data)
    })

    return () => {
      listener.removeListener()
    }
  }, [])

  return null
}
