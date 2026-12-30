import { UpdateIcon } from '@radix-ui/react-icons'
import { createRoute } from '@tanstack/react-router'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { Route as RootRoute } from '../../__root'

import { PageTitle } from '../../../components/page-title'
import { AccountSelectors } from '../../../components/selectors/accounts'
import { GoToTop } from '../../../components/go-to-top'
import { Button } from '../../../components/ui/button'
import { Input } from '../../../components/ui/input'
import { Skeleton } from '../../../components/ui/skeleton'
import { Toggle } from '../../../components/ui/toggle'

import { OfferFilters } from './-filters'
import { useItemShopPage } from './-hooks'
import { MainAccountSelect } from './-main-account-select'
import { OfferGrid } from './-offer-grid'
import { useMainAccount } from './-ownership'

import { relativeTime } from '../../../lib/dates'
import { numberWithCommaSeparator } from '../../../lib/parsers/numbers'
import { cn, parseCustomDisplayName } from '../../../lib/utils'

export const Route = createRoute({
  getParentRoute: () => RootRoute,
  path: '/stw-operations/item-shop',
  validateSearch: (search): { item?: string } =>
    typeof search.item === 'string' ? { item: search.item } : {},
  component: Content,
})

function Content() {
  const { t } = useTranslation(['stw-operations', 'general'])
  const [showCreatorCode, setShowCreatorCode] = useState(false)
  const { mainAccount, ownedIds, setAccountId, status } = useMainAccount()
  const {
    accountInfo,
    accountOptions,
    areThereAccounts,
    catalog,
    creatorCode,
    isActing,
    isLoadingCatalog,
    newCount,
    offers,
    onlyNew,
    onlyNotOwned,
    onlyReminders,
    parsedSelectedAccounts,
    parsedSelectedTags,
    reminders,
    search,
    section,
    selectedAccountData,
    selectedTypes,
    sort,
    tagOptions,
    typeOptions,

    handleApplyCreatorCode,
    handleClearFilters,
    handleLoad,
    setCreatorCode,
    setOnlyNew,
    setOnlyNotOwned,
    setOnlyReminders,
    setSearch,
    setSection,
    setSelectedTypes,
    setSort,
    updateAccounts,
    updateTags,
  } = useItemShopPage(ownedIds)

  return (
    <div className="flex flex-col gap-4 pb-6">
      <div
        className="flex flex-wrap gap-2 items-center"
        id="item-shop-header"
      >
        <div>
          <PageTitle>{t('item-shop.title')}</PageTitle>
          <p className="text-muted-foreground text-xs">
            {catalog.newShopAvailable ? (
              <span className="text-amber-400">
                {t('item-shop.new-shop-available')}
              </span>
            ) : (
              [
                catalog.shopDate &&
                  t('item-shop.shop-date', { date: catalog.shopDate }),
                catalog.fromCache && t('item-shop.from-cache'),
                catalog.expiration &&
                  t('item-shop.expiration', {
                    time: relativeTime(catalog.expiration),
                  }),
              ]
                .filter(Boolean)
                .join(' · ')
            )}
          </p>
        </div>
        <Toggle
          className="ml-auto"
          size="sm"
          variant="outline"
          pressed={showCreatorCode}
          onPressedChange={setShowCreatorCode}
        >
          {t('item-shop.creator.label')}
        </Toggle>
        <Button
          size="sm"
          variant="secondary"
          onClick={handleLoad}
          disabled={!areThereAccounts || isLoadingCatalog}
          title={t('item-shop.load')}
          aria-label={t('item-shop.load')}
        >
          <UpdateIcon className={cn(isLoadingCatalog && 'animate-spin')} />
        </Button>
      </div>

      {showCreatorCode && (
        <section className="border p-3 rounded-lg space-y-3">
          <AccountSelectors
            accounts={{
              options: accountOptions,
              value: parsedSelectedAccounts,
            }}
            tags={{
              options: tagOptions,
              value: parsedSelectedTags,
            }}
            onUpdateAccounts={updateAccounts}
            onUpdateTags={updateTags}
          />
          <div className="flex gap-2">
            <Input
              value={creatorCode}
              onChange={(event) => setCreatorCode(event.target.value)}
              placeholder={t('item-shop.creator.placeholder')}
              aria-label={t('item-shop.creator.label')}
              disabled={isActing}
            />
            <Button
              className="shrink-0"
              onClick={handleApplyCreatorCode}
              disabled={
                isActing ||
                selectedAccountData.length <= 0 ||
                creatorCode.trim() === ''
              }
            >
              {t('item-shop.creator.apply')}
            </Button>
          </div>
          {selectedAccountData.length > 0 && (
            <ul className="flex flex-wrap gap-x-3 gap-y-1 max-h-24 overflow-y-auto text-muted-foreground text-xs">
              {selectedAccountData.map((account) => {
                const info = accountInfo[account.accountId]

                return (
                  <li key={account.accountId}>
                    {t('item-shop.owned-vbucks', {
                      name: parseCustomDisplayName(account),
                      amount:
                        !info || info.error
                          ? '?'
                          : numberWithCommaSeparator(info.vbucks),
                    })}
                    {info?.affiliate && ` · ${info.affiliate}`}
                  </li>
                )
              })}
            </ul>
          )}
        </section>
      )}

      <MainAccountSelect
        mainAccount={mainAccount}
        status={status}
        onChange={setAccountId}
      />

      {catalog.offers.length > 0 && (
        <OfferFilters
          newCount={newCount}
          onlyNew={onlyNew}
          onlyNotOwned={onlyNotOwned}
          onlyReminders={onlyReminders}
          remindersCount={reminders.length}
          search={search}
          showNotOwned={ownedIds !== null}
          section={section}
          sections={catalog.sections}
          selectedTypes={selectedTypes}
          shown={offers.length}
          sort={sort}
          total={catalog.offers.length}
          typeOptions={typeOptions}
          onChangeOnlyNew={setOnlyNew}
          onChangeOnlyNotOwned={setOnlyNotOwned}
          onChangeOnlyReminders={setOnlyReminders}
          onChangeSearch={setSearch}
          onChangeSection={setSection}
          onChangeSort={setSort}
          onChangeTypes={setSelectedTypes}
          onClear={handleClearFilters}
        />
      )}

      {offers.length > 0 ? (
        <OfferGrid
          offers={offers}
          catalogExpiration={catalog.expiration}
          ownedIds={ownedIds}
        />
      ) : isLoadingCatalog ? (
        <div className="gap-3 grid grid-cols-[repeat(auto-fill,minmax(10.5rem,1fr))]">
          {Array.from({ length: 8 }, (_, index) => (
            <Skeleton
              className="h-72 rounded-xl"
              key={index}
            />
          ))}
        </div>
      ) : (
        <div className="py-10 text-center text-muted-foreground text-sm">
          {t(
            catalog.offers.length > 0
              ? 'item-shop.empty-filter'
              : 'item-shop.empty'
          )}
        </div>
      )}

      <GoToTop containerId="item-shop-header" />
    </div>
  )
}
