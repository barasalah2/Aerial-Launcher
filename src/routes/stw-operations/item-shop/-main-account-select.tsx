import type { AccountData } from '../../../types/accounts'
import type { LockerStatus } from './-ownership'

import { UpdateIcon } from '@radix-ui/react-icons'
import { useTranslation } from 'react-i18next'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../../components/ui/select'

import { useGetAccounts } from '../../../hooks/accounts'

import { parseCustomDisplayName } from '../../../lib/utils'

const NO_ACCOUNT = 'none'

export function MainAccountSelect({
  mainAccount,
  status,
  onChange,
}: {
  mainAccount?: AccountData
  status: LockerStatus
  onChange: (accountId: string | null) => void
}) {
  const { t } = useTranslation(['stw-operations'])
  const { accountsArray } = useGetAccounts()

  return (
    <div className="flex flex-wrap gap-2 items-center text-sm">
      <span id="main-account-label">{t('item-shop.main-account.label')}</span>
      <Select
        value={mainAccount?.accountId ?? NO_ACCOUNT}
        onValueChange={(value) =>
          onChange(value === NO_ACCOUNT ? null : value)
        }
      >
        <SelectTrigger
          className="w-52"
          aria-labelledby="main-account-label"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={NO_ACCOUNT}>
            {t('item-shop.main-account.none')}
          </SelectItem>
          {accountsArray.map((account) => (
            <SelectItem
              key={account.accountId}
              value={account.accountId}
            >
              {parseCustomDisplayName(account)}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {mainAccount && status === 'loading' && (
        <UpdateIcon className="animate-spin text-muted-foreground" />
      )}
      {mainAccount && status === 'error' && (
        <span className="text-amber-400 text-xs">
          {t('item-shop.main-account.error')}
        </span>
      )}
    </div>
  )
}
