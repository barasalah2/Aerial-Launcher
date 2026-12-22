import type { AccountData } from '../../../types/accounts'
import type { ItemShopGiftCheck } from '../../../types/item-shop'

import { UpdateIcon } from '@radix-ui/react-icons'
import { Check, TriangleAlert, X } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { parseCustomDisplayName } from '../../../lib/utils'

export function GiftCheckList({
  accounts,
  checks,
}: {
  accounts: Array<AccountData>
  checks: Array<ItemShopGiftCheck> | null
}) {
  const { t } = useTranslation(['stw-operations'])

  if (!checks) {
    return (
      <div className="flex gap-2 items-center text-muted-foreground text-xs">
        <UpdateIcon className="animate-spin" />
        {t('item-shop.gift-check.checking')}
      </div>
    )
  }

  return (
    <ul className="max-h-32 overflow-y-auto space-y-1 text-xs">
      {checks.map((check) => {
        const account = accounts.find(
          ({ accountId }) => accountId === check.accountId
        )

        return (
          <li
            className="flex gap-2 items-start"
            key={check.accountId}
          >
            <CheckIcon status={check.status} />
            <span>
              {account && `${parseCustomDisplayName(account)}: `}
              {t(`item-shop.gift-check.${check.status}`, {
                error: check.errorMessage,
              })}
            </span>
          </li>
        )
      })}
    </ul>
  )
}

function CheckIcon({ status }: { status: ItemShopGiftCheck['status'] }) {
  if (status === 'allowed') {
    return <Check className="shrink-0 size-4 text-emerald-400" />
  }

  if (status === 'unknown') {
    return <TriangleAlert className="shrink-0 size-4 text-amber-400" />
  }

  return <X className="shrink-0 size-4 text-red-400" />
}
