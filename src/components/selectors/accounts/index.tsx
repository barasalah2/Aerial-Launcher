import type { SelectOption } from '../../ui/third-party/extended/input-tags'

import { Info } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { InputTags } from '../../ui/third-party/extended/input-tags'
import { Toggle } from '../../ui/toggle'

import { useAccountsInputTagsCustomFilter } from './hooks'

import { BulkTags, getBulkTags } from '../../../config/constants/tags'

import { cn } from '../../../lib/utils'

const chipClassName =
  'border h-7 max-w-48 px-2.5 rounded-full text-xs data-[state=on]:border-current data-[state=on]:bg-muted'

export function AccountSelectors({
  accounts,
  accountsPlaceholder,
  className,
  isDisabled,
  hideTags = false,
  tags,
  onUpdateAccounts,
  onUpdateTags,
}: {
  accounts: {
    options: Array<SelectOption>
    value: Array<SelectOption>
  }
  accountsPlaceholder?: string
  className?: string
  isDisabled?: boolean
  hideTags?: boolean
  tags: {
    options: Array<SelectOption>
    value: Array<SelectOption>
  }
  onUpdateAccounts: (value: Array<SelectOption>) => void
  onUpdateTags: (value: Array<SelectOption>) => void
}) {
  const { t } = useTranslation(['general'])

  const { filter } = useAccountsInputTagsCustomFilter()

  const selectedTags = tags.value.map(({ value }) => value)
  const includeBulkTags = selectedTags.some((tag) =>
    getBulkTags().includes(tag.trim().toLowerCase() as BulkTags)
  )

  return (
    <div className={cn('flex-1 min-w-0 space-y-2', className)}>
      <InputTags
        placeholder={
          accountsPlaceholder ?? t('form.multi.select.accounts')
        }
        options={accounts.options}
        value={accounts.value}
        onChange={onUpdateAccounts}
        isDisabled={isDisabled}
        menuPortalTarget="select-portal-root"
        customFilter={filter}
      />

      <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto">
        <Toggle
          className={chipClassName}
          pressed={
            accounts.options.length > 0 &&
            accounts.value.length === accounts.options.length
          }
          onPressedChange={(pressed) =>
            onUpdateAccounts(pressed ? accounts.options : [])
          }
          disabled={isDisabled || accounts.options.length <= 0}
        >
          {t('form.multi.select.all', { total: accounts.options.length })}
        </Toggle>
        {!hideTags &&
          tags.options.map((tag) => (
            <Toggle
              className={chipClassName}
              style={{ color: tag.color }}
              pressed={selectedTags.includes(tag.value)}
              onPressedChange={(pressed) =>
                onUpdateTags(
                  pressed
                    ? [...tags.value, tag]
                    : tags.value.filter(({ value }) => value !== tag.value)
                )
              }
              disabled={isDisabled}
              key={tag.value}
            >
              <span className="truncate">{tag.label}</span>
            </Toggle>
          ))}
      </div>

      {includeBulkTags && (
        <p className="flex gap-1 items-center text-muted-foreground text-xs">
          <Info className="shrink-0 size-3.5" />
          {t('form.multi.select.bulk-note')}
        </p>
      )}
    </div>
  )
}
