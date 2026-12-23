import { createRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'

import { Route as RootRoute } from '../../__root'

import { PageTitle } from '../../../components/page-title'
import { InviteCard } from './-invite'
import { PartyActionsCard } from './-party-actions'
import { PartyStatusCard } from './-status'

import { useClaimedRewardsNotifications } from './-hooks'

export const Route = createRoute({
  getParentRoute: () => RootRoute,
  path: '/stw-operations/party',
  component: RouteComponent,
})

export function RouteComponent() {
  const { t } = useTranslation(['sidebar'])

  useClaimedRewardsNotifications()

  return (
    <>
      <PageTitle>{t('stw-operations.options.party')}</PageTitle>

      <div className="flex items-start w-full">
        <div className="flex w-full max-w-2xl flex-col items-stretch gap-2">
          <PartyStatusCard />
          <PartyActionsCard />
          <InviteCard />
        </div>
      </div>
    </>
  )
}
