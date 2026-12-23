import { useEffect } from 'react'

import { useBanStatusStore } from '../../state/account-management/ban-status'

export function LoadBanStatus() {
  useEffect(() => {
    const listener = window.electronAPI.notificationBanStatus(
      async (data) => {
        const store = useBanStatusStore.getState()
        store.updateLoading(false)
        store.updateData(data)
      }
    )

    return () => {
      listener.removeListener()
    }
  }, [])

  return null
}
