import type { ReactElement } from 'react'

import { Link } from '@tanstack/react-router'
import {
  CircleStop,
  History,
  Menu,
  Minus,
  Rocket,
  Settings,
  Square,
  X,
} from 'lucide-react'
import { useTranslation } from 'react-i18next'

import imageAerialStwNews from '../../../assets/images/aerial-stwnews.webp'

import { Button } from '../../components/ui/button'
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTrigger,
} from '../../components/ui/sheet'
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../../components/ui/tooltip'

import { AccountList } from '../../components/account-list'
import { HistoryMenu } from '../../components/menu/history'
import { SidebarMenu } from '../../components/menu/sidebar'

import { useUISidebarHistory } from '../../hooks/ui/sidebars'
import { useAttributesStates, useHandlers, useWindowEvents } from './hooks'

import { whatIsThis } from '../../lib/callbacks'
import { cn } from '../../lib/utils'

export function Header() {
  const { t } = useTranslation(['general'])

  const { customProcessIsRunning, isButtonDisabled, open, setOpen } =
    useAttributesStates()
  const {
    handleCloseWindow,
    handleKillProcess,
    handleLaunch,
    handleMinimizeWindow,
    handleOpenSTWNewsProfile,
    handleToggleMaximizeWindow,
  } = useHandlers()
  const { isMinWith } = useWindowEvents()

  return (
    <>
      <header className="bg-muted/40 flex h-[var(--header-height)] items-center border-b px-1.5 relative">
        <div className="app-draggable-region absolute h-full left-0 top-0 w-full -z-10" />

        <div className="flex gap-1.5 relative w-full z-10">
          <Sheet
            open={open}
            onOpenChange={setOpen}
          >
            <SheetTrigger asChild>
              <Button
                size="icon"
                variant="outline"
                className="not-draggable-region shrink-0 md:hidden"
              >
                <Menu className="h-5 w-5" />
                <span className="sr-only">toggle navigation menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent
              className="flex flex-col p-0"
              side="left"
              hideCloseButton
            >
              <div>
                <div className="app-draggable-region flex h-[var(--header-height)] items-center justify-center text-center-">
                  <SheetClose className="not-draggable-region">
                    <X />
                    <span className="sr-only">close navigation menu</span>
                  </SheetClose>
                </div>
                <SidebarMenu onNavigate={() => setOpen(false)} />
              </div>
            </SheetContent>
          </Sheet>

          <AccountList />

          <HeaderTooltip
            label={t(
              customProcessIsRunning ? 'is-running' : 'launch-game.button'
            )}
          >
            <Button
              className={cn('leading-4 not-draggable-region px-2 py-1', {
                'gap-1.5': !isMinWith,
              })}
              size={isMinWith ? 'icon' : 'default'}
              variant={customProcessIsRunning ? 'secondary' : 'outline'}
              disabled={isButtonDisabled}
              onClick={handleLaunch}
              aria-label={t('launch-game.button')}
            >
              <Rocket className="shrink-0 size-5" />
              {!isMinWith && t('launch-game.button')}
            </Button>
          </HeaderTooltip>

          <HeaderTooltip
            label={t(
              customProcessIsRunning
                ? 'close-game.button'
                : 'is-not-running'
            )}
          >
            <Button
              className={cn('leading-4 not-draggable-region px-2 py-1', {
                'gap-1.5': !isMinWith,
              })}
              size={isMinWith ? 'icon' : 'default'}
              variant={customProcessIsRunning ? 'default' : 'secondary'}
              disabled={isButtonDisabled}
              onClick={handleKillProcess}
              aria-label={t('close-game.button')}
            >
              <CircleStop className="shrink-0 size-5" />
              {!isMinWith && t('close-game.button')}
            </Button>
          </HeaderTooltip>

          <HeaderTooltip label={t('settings')}>
            <Button
              className="not-draggable-region"
              size="icon"
              variant="ghost"
              onAuxClick={whatIsThis()}
              asChild
            >
              <Link
                to="/settings"
                aria-label={t('settings')}
              >
                <Settings />
              </Link>
            </Button>
          </HeaderTooltip>

          <HistorySheet />

          <HeaderTooltip label="STW News">
            <Button
              className="not-draggable-region"
              size="icon"
              variant="ghost"
              disabled={isButtonDisabled}
              onClick={handleOpenSTWNewsProfile}
              aria-label="STW News"
            >
              <img
                src={imageAerialStwNews}
                className="w-8"
                alt=""
              />
            </Button>
          </HeaderTooltip>

          <div className="ml-auto">
            <Button
              className="not-draggable-region"
              size="icon"
              variant="ghost"
              onClick={handleMinimizeWindow}
            >
              <Minus />
              <span className="sr-only">minimize application</span>
            </Button>
            <Button
              className="not-draggable-region"
              size="icon"
              variant="ghost"
              onClick={handleToggleMaximizeWindow}
            >
              <Square className="size-4" />
              <span className="sr-only">maximize application</span>
            </Button>
            <Button
              className="not-draggable-region"
              size="icon"
              variant="ghost"
              onClick={handleCloseWindow}
            >
              <X />
              <span className="sr-only">close application</span>
            </Button>
          </div>
        </div>
      </header>
    </>
  )
}

function HistorySheet() {
  const { t } = useTranslation(['history'])

  const { changeVisibility, visibility } = useUISidebarHistory()

  return (
    <Sheet
      open={visibility}
      onOpenChange={changeVisibility}
    >
      <HeaderTooltip label={t('history.empty')}>
        <SheetTrigger asChild>
          <Button
            className="not-draggable-region"
            size="icon"
            variant="ghost"
            aria-label={t('history.empty')}
          >
            <History />
          </Button>
        </SheetTrigger>
      </HeaderTooltip>
      <SheetContent
        className="flex flex-col p-0"
        hideCloseButton
      >
        <HistoryMenu />
      </SheetContent>
    </Sheet>
  )
}

function HeaderTooltip({
  children,
  label,
}: {
  children: ReactElement
  label: string
}) {
  return (
    <TooltipProvider delayDuration={300}>
      <Tooltip>
        <TooltipTrigger asChild>{children}</TooltipTrigger>
        <TooltipContent>{label}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
