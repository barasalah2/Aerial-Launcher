import type { AccountData } from '../../../types/accounts'
import type { FreeGame } from '../../../types/free-games'

import { createRoute } from '@tanstack/react-router'
import { UpdateIcon } from '@radix-ui/react-icons'
import { useTranslation } from 'react-i18next'
import { useState } from 'react'

import { Route as RootRoute } from '../../__root'

import { HomeBreadcrumb } from '../../../components/navigations/breadcrumb/home'
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '../../../components/ui/breadcrumb'
import { Button } from '../../../components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from '../../../components/ui/card'

import { useGetAccounts } from '../../../hooks/accounts'
import { loadFreeGames, useFreeGamesStore } from '../../../state/free-games'

import { getShortDateFormat } from '../../../lib/dates'
import { toast } from '../../../lib/notifications'
import { parseCustomDisplayName } from '../../../lib/utils'

import { ClaimStatus } from './-claim-status'

export const Route = createRoute({
  getParentRoute: () => RootRoute,
  path: '/account-management/free-games',
  component: () => {
    const { t } = useTranslation(['sidebar'])

    return (
      <>
        <Breadcrumb>
          <BreadcrumbList>
            <HomeBreadcrumb />
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>{t('account-management.title')}</BreadcrumbPage>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>
                {t('account-management.options.free-games')}
              </BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <Content />
      </>
    )
  },
})

function Content() {
  const { t } = useTranslation(['free-games'])
  const { accountsArray } = useGetAccounts()
  const { data, failed, loading } = useFreeGamesStore()
  const [claimingKey, setClaimingKey] = useState<string | null>(null)

  const handleClaim = async (account: AccountData, game: FreeGame) => {
    setClaimingKey(`${account.accountId}:${game.offerId}`)

    const opened = await window.electronAPI.freeGamesClaim(
      account,
      game.offerId,
    )

    setClaimingKey(null)
    toast(
      t(
        opened ? 'notifications.claim-opened' : 'notifications.claim-failed',
        { game: game.title, account: parseCustomDisplayName(account) },
      ),
    )
  }

  return (
    <div className="flex flex-grow justify-center">
      <div className="max-w-2xl space-y-4 w-full">
        <Card>
          <CardHeader className="flex flex-row gap-4 items-center justify-between space-y-0">
            <CardDescription>{t('description')}</CardDescription>
            <Button
              className="shrink-0"
              disabled={loading}
              onClick={() => loadFreeGames()}
            >
              {loading ? <UpdateIcon className="animate-spin" /> : t('refresh')}
            </Button>
          </CardHeader>
        </Card>

        {failed && (
          <p className="text-center text-muted-foreground">{t('failed')}</p>
        )}

        {data?.games.length === 0 && (
          <p className="text-center text-muted-foreground">{t('empty')}</p>
        )}

        {data?.games.map((game) => (
          <Card key={game.offerId}>
            <CardContent className="flex gap-4 pt-6">
              {game.imageUrl && (
                <img
                  src={game.imageUrl}
                  alt=""
                  className="h-24 object-cover rounded shrink-0 w-44"
                />
              )}
              <div className="flex-grow min-w-0 space-y-3">
                <div>
                  <h2 className="font-semibold truncate">{game.title}</h2>
                  <p className="text-muted-foreground text-sm">
                    {game.upcoming
                      ? t('free-from', {
                          date: getShortDateFormat(game.startDate),
                        })
                      : t('free-until', {
                          date: getShortDateFormat(game.endDate),
                        })}
                  </p>
                </div>

                {!game.upcoming && (
                  <ul className="space-y-1.5">
                    {accountsArray.map((account) => {
                      const claimed =
                        data.claimed[account.accountId]?.[game.offerId] ?? null
                      const key = `${account.accountId}:${game.offerId}`

                      return (
                        <li
                          className="flex gap-2 items-center justify-between text-sm"
                          key={account.accountId}
                        >
                          <span className="truncate">
                            {parseCustomDisplayName(account)}
                          </span>
                          <span className="flex gap-2 items-center shrink-0">
                            <ClaimStatus claimed={claimed} />
                            {claimed !== true && (
                              <Button
                                size="sm"
                                disabled={claimingKey !== null}
                                onClick={() => handleClaim(account, game)}
                              >
                                {claimingKey === key ? (
                                  <UpdateIcon className="animate-spin" />
                                ) : (
                                  t('claim')
                                )}
                              </Button>
                            )}
                          </span>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
