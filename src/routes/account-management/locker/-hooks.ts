import type { AccountData } from '../../../types/accounts'
import type { LockerItem } from '../../../types/locker'

import { useEffect, useState } from 'react'

export function useLocker(account: AccountData) {
  // undefined while loading, null when it fails
  const [items, setItems] = useState<Array<LockerItem> | null>()
  const [search, setSearch] = useState('')
  const [selectedTypes, setSelectedTypes] = useState<Array<string>>([])

  useEffect(() => {
    let isCurrent = true

    window.electronAPI.lockerLoadItems(account).then((response) => {
      if (isCurrent) {
        setItems(response)
      }
    })

    return () => {
      isCurrent = false
    }
  }, [account.accountId])

  const typeCounts = new Map<string, number>()

  items?.forEach(({ type }) => {
    typeCounts.set(type, (typeCounts.get(type) ?? 0) + 1)
  })

  const typeOptions = [...typeCounts].sort(([, a], [, b]) => b - a)

  const query = search.trim().toLowerCase()
  const visibleItems = (items ?? []).filter(
    ({ name, type }) =>
      name.toLowerCase().includes(query) &&
      (selectedTypes.length === 0 || selectedTypes.includes(type))
  )

  const handleRetry = () => {
    setItems(undefined)
    window.electronAPI.lockerLoadItems(account).then(setItems)
  }

  return {
    items,
    search,
    selectedTypes,
    typeOptions,
    visibleItems,

    handleRetry,
    setSearch,
    setSelectedTypes,
  }
}
