import type {
  PartyPlayerFriendship,
  PartyPlayerLookupData,
} from '../../types/party'
import type { CheckoutAccount } from './hooks'

import { UpdateIcon } from '@radix-ui/react-icons'
import { ArrowRight } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { VBucks } from '../vbucks'

import { isBlocked } from './hooks'

import { getRawDate, relativeTime } from '../../lib/dates'
import { numberWithCommaSeparator } from '../../lib/parsers/numbers'
import { cn, parseCustomDisplayName } from '../../lib/utils'

const GIFT_UNLOCK_HOURS = 48

export function AccountPicker({
  accounts,
  isGift,
  price,
  receiver,
  selectedIds,
  onToggle,
}: {
  accounts: Array<CheckoutAccount>
  isGift: boolean
  price: number
  receiver: PartyPlayerLookupData | null
  selectedIds: Array<string>
  onToggle: (accountId: string) => void
}) {
  return (
    <ul className="border divide-y max-h-72 min-h-24 overflow-y-auto rounded-lg">
      {accounts.map((item) => {
        const { accountId } = item.account

        return (
          <AccountRow
            data={item}
            friendship={receiver?.friendships.find(
              (friendship) => friendship.accountId === accountId
            )}
            isGift={isGift}
            isSelected={selectedIds.includes(accountId)}
            price={price}
            key={accountId}
            onToggle={() => onToggle(accountId)}
          />
        )
      })}
    </ul>
  )
}

function AccountRow({
  data,
  friendship,
  isGift,
  isSelected,
  price,
  onToggle,
}: {
  data: CheckoutAccount
  friendship?: PartyPlayerFriendship
  isGift: boolean
  isSelected: boolean
  price: number
  onToggle: () => void
}) {
  const { t } = useTranslation(['stw-operations'])
  const { account, errorMessage, status, vbucks } = data
  const blocked = isBlocked(data)
  const isChecked = isSelected && !blocked
  const giftsUnlockAt =
    status === 'not-friend' && friendship?.status === 'friends'
      ? getRawDate(friendship.created).add(GIFT_UNLOCK_HOURS, 'hour')
      : null

  return (
    <li>
      <label
        className={cn(
          'flex gap-3 items-center px-3 py-2 text-sm',
          blocked ? 'opacity-50' : 'cursor-pointer hover:bg-muted/40',
          isChecked && 'bg-muted/60'
        )}
      >
        <input
          type={isGift ? 'radio' : 'checkbox'}
          name="checkout-account"
          className="accent-violet-400 shrink-0 size-4"
          checked={isChecked}
          disabled={blocked}
          onChange={onToggle}
        />
        <span className="flex-1 min-w-0">
          <span className="block font-medium truncate">
            {parseCustomDisplayName(account)}
          </span>
          {status !== 'ready' && (
            <span
              className={cn('block text-muted-foreground text-xs', {
                'text-amber-400': status === 'unknown',
                'text-emerald-400': status === 'allowed',
              })}
            >
              {giftsUnlockAt?.isAfter(getRawDate())
                ? t('party.friend-requests.sheet.gifts-in', {
                    time: relativeTime(giftsUnlockAt),
                  })
                : t(`item-shop.gift-check.${status}`, {
                    amount: numberWithCommaSeparator(price - (vbucks ?? 0)),
                    error: errorMessage,
                  })}
            </span>
          )}
        </span>
        {(status === 'loading' || status === 'checking') && (
          <UpdateIcon className="animate-spin shrink-0 text-muted-foreground" />
        )}
        {vbucks !== undefined && (
          <span className="flex gap-1.5 items-center shrink-0">
            <VBucks amount={vbucks} />
            {!blocked && (
              <span className="flex gap-1.5 items-center tabular-nums text-muted-foreground">
                <ArrowRight className="size-3" />
                {numberWithCommaSeparator(vbucks - price)}
              </span>
            )}
          </span>
        )}
      </label>
    </li>
  )
}
