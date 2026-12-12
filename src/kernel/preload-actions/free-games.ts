import type { IpcRendererEvent } from 'electron'
import type { AccountData } from '../../types/accounts'
import type { FreeGamesData } from '../../types/free-games'

import { ipcRenderer } from 'electron'

import { ElectronAPIEventKeys } from '../../config/constants/main-process'

export function freeGamesLoad(accounts: Array<AccountData>) {
  return ipcRenderer.invoke(
    ElectronAPIEventKeys.FreeGamesLoad,
    accounts,
  ) as Promise<FreeGamesData>
}

export function freeGamesClaim(account: AccountData, offerId: string) {
  return ipcRenderer.invoke(
    ElectronAPIEventKeys.FreeGamesClaim,
    account,
    offerId,
  ) as Promise<boolean>
}

export function onFreeGamesUpdated(
  callback: (data: FreeGamesData) => Promise<void>,
) {
  const customCallback = (_: IpcRendererEvent, data: FreeGamesData) => {
    callback(data).catch(() => {})
  }
  const rendererInstance = ipcRenderer.on(
    ElectronAPIEventKeys.FreeGamesUpdated,
    customCallback,
  )

  return {
    removeListener: () =>
      rendererInstance.removeListener(
        ElectronAPIEventKeys.FreeGamesUpdated,
        customCallback,
      ),
  }
}
