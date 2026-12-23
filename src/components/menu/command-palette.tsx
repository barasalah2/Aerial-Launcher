import type { MenuItem } from '../../config/constants/menu'

import { useNavigate } from '@tanstack/react-router'
import { Check, Copyright, Settings, UserRound } from 'lucide-react'
import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'

import { menuSections } from '../../config/constants/menu'

import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '../ui/command'
import { DialogTitle } from '../ui/dialog'

import { useAccountList } from '../account-list/hooks'

import { useAppearanceStore } from '../../state/settings/appearance'
import { useUICommandPaletteStore } from '../../state/ui/command-palette'

import { parseCustomDisplayName } from '../../lib/utils'

const iconClassName = 'mr-2 text-muted-foreground'

export function CommandPalette() {
  const { t } = useTranslation(['sidebar', 'general'])

  const navigate = useNavigate()
  const open = useUICommandPaletteStore((state) => state.open)
  const setOpen = useUICommandPaletteStore((state) => state.setOpen)
  const sidebarOrder = useAppearanceStore((state) => state.sidebarOrder)
  const { accounts, createKeywords, customFilter, onSelect, selected } =
    useAccountList()

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.code === 'KeyK') {
        event.preventDefault()
        setOpen(!useUICommandPaletteStore.getState().open)
      }
    }

    window.addEventListener('keydown', onKeyDown)

    return () => {
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [])

  const goTo = (link: MenuItem['link']) => {
    setOpen(false)
    navigate(link)
  }

  return (
    <CommandDialog
      open={open}
      onOpenChange={setOpen}
      filter={customFilter}
    >
      <DialogTitle className="sr-only">{t('search.title')}</DialogTitle>
      <CommandInput placeholder={t('search.placeholder')} />
      <CommandList>
        <CommandEmpty>{t('search.empty')}</CommandEmpty>
        {[...sidebarOrder, 'myAccounts' as const].map((section) => {
          const { items, title } = menuSections[section]

          return (
            <CommandGroup
              heading={title && t(title)}
              key={section}
            >
              {items.map(({ icon: Icon, key, label, link, needsAccounts }) => (
                <CommandItem
                  value={key}
                  keywords={[t(label)]}
                  onSelect={() => goTo(link)}
                  disabled={needsAccounts && accounts.length <= 0}
                  key={key}
                >
                  <Icon className={iconClassName} />
                  {t(label)}
                </CommandItem>
              ))}
            </CommandGroup>
          )
        })}
        <CommandGroup>
          <CommandItem
            value="settings"
            keywords={[t('settings', { ns: 'general' })]}
            onSelect={() => goTo({ to: '/settings' })}
          >
            <Settings className={iconClassName} />
            {t('settings', { ns: 'general' })}
          </CommandItem>
          <CommandItem
            value="credits"
            keywords={[t('links.credits')]}
            onSelect={() => goTo({ to: '/information/credits' })}
          >
            <Copyright className={iconClassName} />
            {t('links.credits')}
          </CommandItem>
        </CommandGroup>
        {accounts.length > 0 && (
          <CommandGroup heading={t('search.switch-account')}>
            {accounts.map((account) => (
              <CommandItem
                value={account.accountId}
                keywords={createKeywords(account)}
                onSelect={(accountId) => {
                  onSelect(account)(accountId)
                  setOpen(false)
                }}
                key={account.accountId}
              >
                <UserRound className={iconClassName} />
                {parseCustomDisplayName(account)}
                {account.accountId === selected?.accountId && (
                  <Check className="ml-auto" />
                )}
              </CommandItem>
            ))}
          </CommandGroup>
        )}
      </CommandList>
    </CommandDialog>
  )
}
