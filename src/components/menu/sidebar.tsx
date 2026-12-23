import type { MouseEventHandler, ReactNode } from 'react'
import type { MenuItem } from '../../config/constants/menu'

import { GitHubLogoIcon } from '@radix-ui/react-icons'
import { Link } from '@tanstack/react-router'
import { Copyright, Search } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import packageJson from '../../../package.json'

import { images } from '../../images'

import {
  repositoryReleasesURL,
  repositoryURL,
} from '../../config/about/links'
import { AutomationStatusType } from '../../config/constants/automation'
import { menuSections } from '../../config/constants/menu'

import { Button } from '../ui/button'
import { ScrollArea } from '../ui/scroll-area'
import { Separator } from '../ui/separator'

import { useGetAutomationDataStatus } from '../../hooks/stw-operations/automation'
import { useGetTaxiServiceDataStatus } from '../../hooks/stw-operations/taxi-service'
import { useCustomizableMenuSettingsVisibility } from '../../hooks/settings'

import { useAccountListStore } from '../../state/accounts/list'
import { useAppearanceStore } from '../../state/settings/appearance'
import { useUICommandPaletteStore } from '../../state/ui/command-palette'

import { numberWithCommaSeparator } from '../../lib/parsers/numbers'
import { cn } from '../../lib/utils'
import { whatIsThis } from '../../lib/callbacks'

const rowClassName =
  'row flex gap-2.5 items-center px-2.5 py-1 rounded-md text-muted-foreground hover:bg-muted hover:text-foreground aria-disabled:cursor-not-allowed aria-disabled:opacity-60'
const activeRowProps = { className: 'bg-muted text-primary' }

const openExternalLink: MouseEventHandler<HTMLAnchorElement> = (event) => {
  event.preventDefault()
  window.electronAPI.openExternalURL(event.currentTarget.href)
}

export function SidebarMenu({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useTranslation(['sidebar'])

  const accounts = useAccountListStore((state) => state.accounts)
  const { status: autoKickStatus } = useGetAutomationDataStatus()
  const { status: taxiStatus } = useGetTaxiServiceDataStatus()
  const { getMenuOptionVisibility } =
    useCustomizableMenuSettingsVisibility()
  const compactSidebar = useAppearanceStore(
    (state) => state.compactSidebar
  )
  const sidebarOrder = useAppearanceStore((state) => state.sidebarOrder)
  const setSearchOpen = useUICommandPaletteStore((state) => state.setOpen)

  const total = Object.keys(accounts).length
  const badges: Partial<Record<MenuItem['key'], ReactNode>> = {
    autoKick: <StatusBadge status={autoKickStatus} />,
    taxiService: <StatusBadge status={taxiStatus} />,
  }

  return (
    <ScrollArea className="h-full max-h-[calc(100vh-var(--header-height))]">
      <nav
        className={cn(
          'font-medium p-2 select-none space-y-3 text-sm lg:p-3',
          {
            'space-y-1.5 text-[13px] leading-[18px] [&_.row]:py-0.5':
              compactSidebar,
          }
        )}
      >
        <Button
          className="gap-2 h-8 justify-start px-2.5 text-muted-foreground w-full"
          variant="outline"
          onClick={() => {
            onNavigate?.()
            setSearchOpen(true)
          }}
        >
          <Search className="shrink-0 size-4" />
          {t('search.title')}
          <kbd className="bg-muted font-sans ml-auto px-1.5 py-0.5 rounded text-[0.65rem]">
            Ctrl K
          </kbd>
        </Button>

        {[...sidebarOrder, 'myAccounts' as const].map((section) => {
          const { items, title } = menuSections[section]

          if (!getMenuOptionVisibility(section, title !== undefined)) {
            return null
          }

          return (
            <section key={section}>
              {title && (
                <h2 className="mb-0.5 px-2.5 text-muted-foreground/70 text-xs">
                  {t(title)}
                  {section === 'myAccounts' &&
                    total > 0 &&
                    getMenuOptionVisibility('showTotalAccounts') &&
                    ` (${numberWithCommaSeparator(total)})`}
                </h2>
              )}
              <ul>
                {items
                  .filter(({ key }) => getMenuOptionVisibility(key))
                  .map(({ icon: Icon, key, label, link, needsAccounts }) => (
                    <li key={key}>
                      <Link
                        {...link}
                        className={rowClassName}
                        activeProps={activeRowProps}
                        onClick={onNavigate}
                        onAuxClick={whatIsThis()}
                        disabled={needsAccounts && total <= 0}
                      >
                        <Icon className="shrink-0 size-4" />
                        <span className="min-w-0">{t(label)}</span>
                        {badges[key]}
                      </Link>
                    </li>
                  ))}
              </ul>
            </section>
          )
        })}

        <Separator />

        <div>
          <a
            className={rowClassName}
            href="https://stw.news/"
            onClick={openExternalLink}
            onAuxClick={whatIsThis()}
          >
            <img
              src={images['aerial-stwnews']}
              className="size-4"
              alt=""
            />
            STW News
          </a>
          <a
            className={rowClassName}
            href="https://discord.gg/XbGSTuXZdy"
            onClick={openExternalLink}
            onAuxClick={whatIsThis()}
          >
            <img
              src={images['aerial-ml-corp']}
              className="size-4"
              alt=""
            />
            ML Corp
          </a>
          <a
            className={rowClassName}
            href={repositoryURL}
            onClick={openExternalLink}
            onAuxClick={whatIsThis()}
          >
            <GitHubLogoIcon className="size-4" />
            {t('links.github')}
          </a>
          <Link
            to="/information/credits"
            className={rowClassName}
            activeProps={activeRowProps}
            onClick={onNavigate}
            onAuxClick={whatIsThis()}
          >
            <Copyright className="size-4" />
            {t('links.credits')}
          </Link>
        </div>

        <p className="font-normal pb-2 px-2.5 text-muted-foreground/60 text-xs">
          {t('version.release', {
            version: packageJson.version,
          })}
          {' · '}
          <a
            href={repositoryReleasesURL}
            className="underline hover:text-muted-foreground"
            onClick={openExternalLink}
            onAuxClick={whatIsThis()}
          >
            {t('version.all-releases')}
          </a>
        </p>
      </nav>
    </ScrollArea>
  )
}

function StatusBadge({ status }: { status: AutomationStatusType | null }) {
  const { t } = useTranslation(['sidebar'])

  if (status === null) {
    return null
  }

  const isIssue = status === AutomationStatusType.ISSUE

  return (
    <span
      className={cn(
        'border font-bold leading-4 ml-auto px-1.5 rounded text-[0.65rem] uppercase',
        isIssue
          ? 'border-yellow-600 text-yellow-600'
          : 'border-green-600 text-green-600'
      )}
    >
      {t(`stw-operations.auto-kick-status.${isIssue ? 'issue' : 'active'}`)}
    </span>
  )
}
