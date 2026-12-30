import type { AccountData } from '../../../types/accounts'
import type { LockerItem } from '../../../types/locker'

import { createRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'

import { Route as RootRoute } from '../../__root'

import { GoToTop } from '../../../components/go-to-top'
import { ShopOfferImage } from '../../../components/item-shop/offer-image'
import { PageTitle } from '../../../components/page-title'
import { Button } from '../../../components/ui/button'
import { Input } from '../../../components/ui/input'
import { Skeleton } from '../../../components/ui/skeleton'
import {
  ToggleGroup,
  ToggleGroupItem,
} from '../../../components/ui/toggle-group'

import { useGetSelectedAccount } from '../../../hooks/accounts'
import { useLocker } from './-hooks'

import { parseCustomDisplayName } from '../../../lib/utils'

export const Route = createRoute({
  getParentRoute: () => RootRoute,
  path: '/account-management/locker',
  component: () => {
    const { t } = useTranslation(['sidebar', 'account-management'])
    const { selected } = useGetSelectedAccount()

    return (
      <div className="flex flex-col gap-4 pb-6">
        <div id="locker-header">
          <PageTitle>{t('account-management.options.locker')}</PageTitle>
        </div>
        {selected ? (
          <Content
            account={selected}
            key={selected.accountId}
          />
        ) : (
          <p className="text-muted-foreground text-sm">
            {t('locker.no-account', { ns: 'account-management' })}
          </p>
        )}
        <GoToTop containerId="locker-header" />
      </div>
    )
  },
})

function Content({ account }: { account: AccountData }) {
  const { t } = useTranslation(['account-management'], {
    keyPrefix: 'locker',
  })
  const {
    items,
    search,
    selectedTypes,
    typeOptions,
    visibleItems,

    handleRetry,
    setSearch,
    setSelectedTypes,
  } = useLocker(account)

  if (items === undefined) {
    return (
      <div className="gap-2 grid grid-cols-[repeat(auto-fill,minmax(7rem,1fr))]">
        {Array.from({ length: 16 }, (_, index) => (
          <Skeleton
            className="h-36 rounded-lg"
            key={index}
          />
        ))}
      </div>
    )
  }

  if (items === null) {
    return (
      <div className="flex flex-col gap-3 items-center py-10 text-muted-foreground text-sm">
        {t('error')}
        <Button
          size="sm"
          variant="secondary"
          onClick={handleRetry}
        >
          {t('retry')}
        </Button>
      </div>
    )
  }

  return (
    <>
      <Input
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        placeholder={t('search', { name: parseCustomDisplayName(account) })}
      />
      <ToggleGroup
        className="flex-wrap gap-1.5 justify-start"
        type="multiple"
        variant="outline"
        value={selectedTypes}
        onValueChange={setSelectedTypes}
        aria-label={t('types')}
      >
        {typeOptions.map(([type, count]) => (
          <ToggleGroupItem
            className="gap-1.5 h-7 px-3 rounded-full text-xs data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
            key={type}
            value={type}
          >
            {type}
            <span className="opacity-60 tabular-nums">{count}</span>
          </ToggleGroupItem>
        ))}
      </ToggleGroup>
      <p className="text-muted-foreground text-xs">
        {t('results', { shown: visibleItems.length, total: items.length })}
      </p>
      {visibleItems.length > 0 ? (
        <ul className="gap-2 grid grid-cols-[repeat(auto-fill,minmax(7rem,1fr))]">
          {visibleItems.map((item) => (
            <LockerCard
              item={item}
              key={item.templateId}
            />
          ))}
        </ul>
      ) : (
        <p className="py-10 text-center text-muted-foreground text-sm">
          {t('empty')}
        </p>
      )}
    </>
  )
}

/** Lockers can have thousands of items: the ones out of view aren't rendered */
function LockerCard({ item }: { item: LockerItem }) {
  return (
    <li className="[contain-intrinsic-size:auto_10rem] [content-visibility:auto] bg-muted/20 border overflow-hidden rounded-lg">
      <ShopOfferImage
        src={item.imageUrl}
        className="aspect-square"
      />
      <div className="p-2">
        <div
          className="font-medium text-xs truncate"
          title={item.name}
        >
          {item.name}
        </div>
        <div className="text-[11px] text-muted-foreground truncate">
          {item.type}
        </div>
      </div>
    </li>
  )
}
