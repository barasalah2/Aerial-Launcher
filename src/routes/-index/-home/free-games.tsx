import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'

import { TitleSection } from '../-components/-title'
import { statusKey } from '../../account-management/free-games/-claim-status'

import { useGetAccounts } from '../../../hooks/accounts'
import { useFreeGamesStore } from '../../../state/free-games'

import { getShortDateFormat } from '../../../lib/dates'
import { cn, parseCustomDisplayName } from '../../../lib/utils'

export function FreeGamesSection() {
  const { t } = useTranslation(['free-games'])
  const { accountsArray } = useGetAccounts()
  const data = useFreeGamesStore((state) => state.data)
  const games = data?.games.filter((game) => !game.upcoming) ?? []

  if (!data || games.length <= 0) {
    return null
  }

  return (
    <section aria-labelledby="title-free-games">
      <TitleSection
        deps={data}
        id="title-free-games"
      >
        {t('home-title')}
      </TitleSection>
      <div className="mt-2 space-y-1.5">
        {games.map((game) => {
          const claimed = accountsArray.filter(
            (account) => data.claimed[account.accountId]?.[game.offerId],
          ).length

          return (
            <div
              className="border px-3 py-2 rounded space-y-1.5"
              key={game.offerId}
            >
              <div className="flex gap-3 items-baseline text-sm">
                <Link
                  to="/account-management/free-games"
                  className="font-medium hover:underline truncate"
                >
                  {game.title}
                </Link>
                <span className="ml-auto shrink-0 text-muted-foreground text-xs">
                  {t('free-until', {
                    date: getShortDateFormat(game.endDate),
                  })}{' '}
                  · {t('claimed-short', {
                    claimed,
                    total: accountsArray.length,
                  })}
                </span>
              </div>
              <ul className="flex flex-wrap gap-1">
                {accountsArray.map((account) => {
                  const status =
                    data.claimed[account.accountId]?.[game.offerId] ?? null

                  return (
                    <li
                      className={cn(
                        'border leading-none px-1.5 py-1 rounded text-xs',
                        status === true && 'border-green-600 text-green-600',
                        status === false && 'border-yellow-600 text-yellow-600',
                        status === null && 'text-muted-foreground',
                      )}
                      key={account.accountId}
                      title={t(statusKey(status))}
                    >
                      {parseCustomDisplayName(account)}
                    </li>
                  )
                })}
              </ul>
            </div>
          )
        })}
      </div>
    </section>
  )
}
