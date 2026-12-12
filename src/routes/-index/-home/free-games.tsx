import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'

import { TitleSection } from '../-components/-title'
import { ClaimStatus } from '../../account-management/free-games/-claim-status'

import { useGetAccounts } from '../../../hooks/accounts'
import { useFreeGamesStore } from '../../../state/free-games'

import { getShortDateFormat } from '../../../lib/dates'
import { parseCustomDisplayName } from '../../../lib/utils'

export function FreeGamesSection() {
  const { t } = useTranslation(['free-games'])
  const { accountsArray } = useGetAccounts()
  const data = useFreeGamesStore((state) => state.data)
  const games = data?.games.filter((game) => !game.upcoming) ?? []

  if (!data || games.length <= 0) {
    return null
  }

  return (
    <section
      aria-labelledby="title-free-games"
      className="mt-6"
    >
      <TitleSection
        deps={data}
        id="title-free-games"
      >
        {t('home-title')}
      </TitleSection>
      <div className="mt-2 space-y-2">
        {games.map((game) => {
          const claimed = accountsArray.filter(
            (account) => data.claimed[account.accountId]?.[game.offerId],
          ).length

          return (
            <div
              className="border p-3 rounded space-y-2"
              key={game.offerId}
            >
              <div className="flex flex-wrap gap-x-3 gap-y-1 items-baseline justify-between">
                <Link
                  to="/account-management/free-games"
                  className="font-medium hover:underline"
                >
                  {game.title}
                </Link>
                <span className="text-muted-foreground text-sm">
                  {t('free-until', {
                    date: getShortDateFormat(game.endDate),
                  })}{' '}
                  · {t('claimed-count', {
                    claimed,
                    total: accountsArray.length,
                  })}
                </span>
              </div>
              <ul className="flex flex-wrap gap-x-4 gap-y-1.5">
                {accountsArray.map((account) => (
                  <li
                    className="flex gap-2 items-center text-sm"
                    key={account.accountId}
                  >
                    {parseCustomDisplayName(account)}
                    <ClaimStatus
                      claimed={
                        data.claimed[account.accountId]?.[game.offerId] ?? null
                      }
                    />
                  </li>
                ))}
              </ul>
            </div>
          )
        })}
      </div>
    </section>
  )
}
