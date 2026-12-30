import type { ItemShopSort } from './-sort'

import { ArrowUpDown, Circle, Heart, Sparkles } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { Button } from '../../../components/ui/button'
import { Input } from '../../../components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../../components/ui/select'
import { Toggle } from '../../../components/ui/toggle'
import {
  ToggleGroup,
  ToggleGroupItem,
} from '../../../components/ui/toggle-group'

import { itemShopSorts } from './-sort'

export function OfferFilters({
  newCount,
  onlyNew,
  onlyNotOwned,
  onlyReminders,
  remindersCount,
  search,
  showNotOwned,
  section,
  sections,
  selectedTypes,
  shown,
  sort,
  total,
  typeOptions,
  onChangeOnlyNew,
  onChangeOnlyNotOwned,
  onChangeOnlyReminders,
  onChangeSearch,
  onChangeSection,
  onChangeSort,
  onChangeTypes,
  onClear,
}: {
  newCount: number
  onlyNew: boolean
  onlyNotOwned: boolean
  onlyReminders: boolean
  remindersCount: number
  search: string
  showNotOwned: boolean
  section: string
  sections: Array<string>
  selectedTypes: Array<string>
  shown: number
  sort: ItemShopSort
  total: number
  typeOptions: Array<{ type: string; count: number }>
  onChangeOnlyNew: (value: boolean) => void
  onChangeOnlyNotOwned: (value: boolean) => void
  onChangeOnlyReminders: (value: boolean) => void
  onChangeSearch: (value: string) => void
  onChangeSection: (value: string) => void
  onChangeSort: (value: ItemShopSort) => void
  onChangeTypes: (value: Array<string>) => void
  onClear: () => void
}) {
  const { t } = useTranslation(['stw-operations'])
  const isFiltered =
    onlyNew ||
    (onlyNotOwned && showNotOwned) ||
    onlyReminders ||
    search.trim() !== '' ||
    section !== 'all' ||
    selectedTypes.length > 0

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input
          value={search}
          onChange={(event) => onChangeSearch(event.target.value)}
          placeholder={t('item-shop.search')}
        />
        <Select
          value={section}
          onValueChange={onChangeSection}
        >
          <SelectTrigger className="sm:w-36 sm:shrink-0">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">{t('item-shop.section-all')}</SelectItem>
            {sections.map((name) => (
              <SelectItem
                key={name}
                value={name}
              >
                {name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={sort}
          onValueChange={onChangeSort}
        >
          <SelectTrigger
            className="sm:w-48 sm:shrink-0"
            aria-label={t('item-shop.sort.label')}
          >
            <ArrowUpDown className="mr-2 shrink-0 size-4 text-muted-foreground" />
            <span className="flex-1 text-left">
              <SelectValue />
            </span>
          </SelectTrigger>
          <SelectContent>
            {itemShopSorts.map((value) => (
              <SelectItem
                key={value}
                value={value}
              >
                {t(`item-shop.sort.${value}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <ToggleGroup
        className="flex-wrap gap-1.5 justify-start"
        type="multiple"
        variant="outline"
        value={selectedTypes}
        onValueChange={onChangeTypes}
        aria-label={t('item-shop.types')}
      >
        {typeOptions.map(({ type, count }) => (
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
      <div className="flex gap-2 h-6 items-center text-muted-foreground text-xs">
        {t('item-shop.results', { shown, total })}
        {isFiltered && (
          <Button
            className="h-6 px-2 text-xs"
            size="sm"
            variant="ghost"
            onClick={onClear}
          >
            {t('item-shop.clear-filters')}
          </Button>
        )}
        <div className="flex gap-1.5 ml-auto">
          {showNotOwned && (
            <Toggle
              className="gap-1.5 h-7 px-3 rounded-full text-foreground text-xs data-[state=on]:bg-primary data-[state=on]:text-primary-foreground"
              variant="outline"
              pressed={onlyNotOwned}
              onPressedChange={onChangeOnlyNotOwned}
            >
              <Circle className="size-3.5" />
              {t('item-shop.main-account.not-owned')}
            </Toggle>
          )}
          {newCount > 0 && (
            <Toggle
              className="gap-1.5 h-7 px-3 rounded-full text-foreground text-xs data-[state=on]:bg-emerald-600 data-[state=on]:text-white"
              variant="outline"
              pressed={onlyNew}
              onPressedChange={onChangeOnlyNew}
            >
              <Sparkles className="size-3.5" />
              {t('item-shop.new-today')}
              <span className="opacity-60 tabular-nums">{newCount}</span>
            </Toggle>
          )}
          {remindersCount > 0 && (
            <Toggle
              className="gap-1.5 h-7 px-3 rounded-full text-foreground text-xs data-[state=on]:bg-rose-500 data-[state=on]:text-white"
              variant="outline"
              pressed={onlyReminders}
              onPressedChange={onChangeOnlyReminders}
            >
              <Heart className="size-3.5" />
              {t('item-shop.gift-reminders.filter')}
              <span className="opacity-60 tabular-nums">{remindersCount}</span>
            </Toggle>
          )}
        </div>
      </div>
    </div>
  )
}
