import type { ReactNode } from 'react'

import { UpdateIcon } from '@radix-ui/react-icons'
import { useTranslation } from 'react-i18next'

import { AccountSelectors } from '../../../components/selectors/accounts'
import { Button } from '../../../components/ui/button'
import { Card, CardContent } from '../../../components/ui/card'
import { Switch } from '../../../components/ui/switch'

import { FriendRequests } from './-friend-request'

import { useAccountSelectorData } from '../../../components/selectors/accounts/hooks'
import { usePartyActionsStore } from '../../../state/stw-operations/party'
import { useClaimActions, useKickActions } from './-hooks'

export function PartyActionsCard() {
  const { t } = useTranslation(['stw-operations'])

  const {
    accounts: selectedAccounts,
    changeClaimState,
    claimState,
    tags: selectedTags,
    updateAccounts,
    updateTags,
  } = usePartyActionsStore()
  const {
    accounts,
    getAccounts,
    parsedSelectedAccounts,
    parsedSelectedTags,
    tags,
  } = useAccountSelectorData({
    selectedAccounts,
    selectedTags,
  })

  const selected = getAccounts()
  const isEmpty = selected.length <= 0

  const kick = useKickActions({
    accounts: selected,
    callbackName: 'notificationKick',
    claimState,
  })
  const leave = useKickActions({
    accounts: selected,
    callbackName: 'notificationLeave',
    claimState,
  })
  const claim = useClaimActions({ accounts: selected })

  return (
    <Card className="w-full">
      <CardContent className="p-2 pt-2 space-y-3">
        <AccountSelectors
          accounts={{
            options: accounts,
            value: parsedSelectedAccounts,
          }}
          tags={{
            options: tags,
            value: parsedSelectedTags,
          }}
          onUpdateAccounts={(value) =>
            updateAccounts(value.map((item) => item.value))
          }
          onUpdateTags={(value) =>
            updateTags(value.map((item) => item.value))
          }
        />
        <label className="flex gap-2 items-center text-sm w-fit">
          <Switch
            checked={claimState}
            onCheckedChange={changeClaimState}
          />
          {t('party.claim.title')}
        </label>
        <div className="flex flex-wrap gap-2">
          <ActionButton
            isDisabled={isEmpty}
            isPending={leave.isPending}
            onClick={leave.onKick(true)}
          >
            {t('party.leave.form.submit-button')}
          </ActionButton>
          <ActionButton
            isDisabled={isEmpty}
            isPending={claim.isPending}
            onClick={claim.onClaim}
          >
            {t('party.claim.form.submit-button')}
          </ActionButton>
          <FriendRequests accounts={selected} />
          <ActionButton
            isDisabled={selected.length !== 1}
            isPending={kick.isPending}
            onClick={kick.onKick()}
          >
            {t('party.kick.form.submit-button')}
          </ActionButton>
        </div>
        {selected.length > 1 && (
          <p className="text-muted-foreground text-xs">
            {t('party.kick.single-account')}
          </p>
        )}
      </CardContent>
    </Card>
  )
}

function ActionButton({
  children,
  isDisabled,
  isPending,
  onClick,
}: {
  children: ReactNode
  isDisabled: boolean
  isPending: boolean
  onClick: () => void
}) {
  return (
    <Button
      className="gap-2"
      size="sm"
      variant="secondary"
      onClick={onClick}
      disabled={isDisabled || isPending}
    >
      {isPending && <UpdateIcon className="animate-spin" />}
      {children}
    </Button>
  )
}
