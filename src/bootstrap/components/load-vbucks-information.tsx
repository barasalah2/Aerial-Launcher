import { useEffect } from 'react'

import { useVBucksInformationStore } from '../../state/management/vbucks-information'

export function LoadVBucksInformation() {
  useEffect(() => {
    const listener = window.electronAPI.getVBucksInformationNotification(
      async (data) => {
        const store = useVBucksInformationStore.getState()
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
