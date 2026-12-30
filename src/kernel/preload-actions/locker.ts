import type { AccountData } from '../../types/accounts'
import type { LockerItem } from '../../types/locker'

import { ipcRenderer } from 'electron'

import { ElectronAPIEventKeys } from '../../config/constants/main-process'

export function lockerLoadItems(
  account: AccountData
): Promise<Array<LockerItem> | null> {
  return ipcRenderer.invoke(ElectronAPIEventKeys.LockerLoadItems, account)
}

export function lockerLoadOwnedIds(
  account: AccountData
): Promise<Array<string> | null> {
  return ipcRenderer.invoke(ElectronAPIEventKeys.LockerLoadOwnedIds, account)
}
