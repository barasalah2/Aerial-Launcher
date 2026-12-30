import type {
  AccountBasicInfo,
  AccountCredentials,
  AccountData,
  AccountDataRecord,
  AccountList,
} from '../../types/accounts'

import { Collection } from '@discordjs/collection'

import { ElectronAPIEventKeys } from '../../config/constants/main-process'

import { MainWindow } from './windows/main'
import { Automation } from './automation'
import { DataDirectory } from './data-directory'

export class AccountsManager {
  private static _accounts: Collection<string, AccountData> =
    new Collection()
  private static _credentials: Collection<string, AccountCredentials> =
    new Collection()
  private static _loaded = false
  private static _loadPromise: Promise<void> | null = null
  private static _waiters: Array<() => void> = []

  static waitUntilLoaded(): Promise<void> {
    if (AccountsManager._loaded) {
      return Promise.resolve()
    }

    return new Promise((resolve) => {
      AccountsManager._waiters.push(resolve)
    })
  }

  private static markLoaded() {
    AccountsManager._loaded = true
    const waiters = AccountsManager._waiters.splice(0)
    waiters.forEach((resolve) => resolve())
  }

  static async loadFromDisk(): Promise<void> {
    if (AccountsManager._loadPromise) {
      return AccountsManager._loadPromise
    }

    AccountsManager._loadPromise = (async () => {
      const result = await DataDirectory.getAccountsFile()

      result.accounts.forEach(AccountsManager.register)

      AccountsManager.markLoaded()
    })()

    try {
      await AccountsManager._loadPromise
    } catch (error) {
      AccountsManager._loadPromise = null
      AccountsManager.markLoaded()
      throw error
    }
  }

  private static register({ secret, ...account }: AccountBasicInfo) {
    const { accountId, deviceId } = account

    AccountsManager._accounts.set(accountId, {
      ...account,
      customDisplayName: account.customDisplayName ?? '',
      provider: undefined,
    })
    AccountsManager._credentials.set(accountId, {
      accountId,
      deviceId,
      secret,
    })
  }

  static async load() {
    await AccountsManager.loadFromDisk()

    MainWindow.instance.webContents.send(
      ElectronAPIEventKeys.OnAccountsLoaded,
      AccountsManager.getAccountsRecord()
    )
  }

  static async add(data: AccountBasicInfo) {
    const result = await DataDirectory.getAccountsFile()
    const accounts: AccountList = result.accounts.map((account) => {
      if (account.accountId === data.accountId) {
        return {
          ...account,
          ...data,
        }
      }

      return account
    })

    const current = accounts.find(
      (item) => item.accountId === data.accountId
    )

    if (!current) {
      accounts.push(data)
    }

    AccountsManager.register(current ?? data)

    await DataDirectory.updateAccountsFile(accounts)
  }

  static async updateCustomDisplayName(
    accountId: string,
    customDisplayName: string
  ) {
    const { accounts } = await DataDirectory.getAccountsFile()

    AccountsManager.syncAccount(accountId, { customDisplayName })

    await DataDirectory.updateAccountsFile(
      accounts.map((account) =>
        account.accountId === accountId
          ? { ...account, customDisplayName }
          : account
      )
    )
  }

  static async remove(accountId: string) {
    const result = await DataDirectory.getAccountsFile()
    const accounts = result.accounts.filter(
      (account) => account.accountId !== accountId
    )

    AccountsManager._accounts.delete(accountId)
    AccountsManager._credentials.delete(accountId)
    Automation.removeAccount(accountId)

    await DataDirectory.updateAccountsFile(accounts)
  }

  static getAccounts(): Collection<string, AccountData> {
    return AccountsManager._accounts.clone()
  }

  static getAccountById(accountId: string): AccountData | undefined {
    return AccountsManager._accounts.get(accountId)
  }

  static getAccountsRecord(): AccountDataRecord {
    return Object.fromEntries(AccountsManager._accounts)
  }

  static getCredentials(accountId: string): AccountCredentials | undefined {
    return AccountsManager._credentials.get(accountId)
  }

  static setAccessToken(accountId: string, accessToken: string | null) {
    const credentials = AccountsManager._credentials.get(accountId)

    if (credentials) {
      credentials.accessToken = accessToken
    }
  }

  static syncAccount(accountId: string, data: Partial<AccountData>) {
    const current = AccountsManager._accounts.get(accountId)

    if (!current) {
      return
    }

    AccountsManager._accounts.set(accountId, {
      ...current,
      ...data,
    })
  }

  static async reorder(accountIds: Array<string>) {
    const { accounts } = await DataDirectory.getAccountsFile()

    await DataDirectory.updateAccountsFile(
      accounts.toSorted(
        (a, b) =>
          accountIds.indexOf(a.accountId) - accountIds.indexOf(b.accountId)
      )
    )
  }
}
