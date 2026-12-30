import type { LucideIcon } from 'lucide-react'
import type { SidebarSection } from '../../state/settings/appearance'
import type { CustomizableMenuSettings } from '../../types/settings'

import { linkOptions } from '@tanstack/react-router'
import {
  ArrowLeftRight,
  Bell,
  BookOpen,
  Bot,
  CarTaxiFront,
  Cloud,
  Coins,
  Download,
  FileText,
  Gamepad2,
  Gift,
  Globe,
  Key,
  KeyRound,
  Laptop,
  MonitorSmartphone,
  Package,
  PartyPopper,
  Pin,
  Radar,
  ScrollText,
  Settings,
  Shield,
  ShieldAlert,
  Shirt,
  ShoppingBag,
  Sparkles,
  Store,
  Swords,
  Ticket,
  Unlock,
  UserMinus,
  UserRound,
  Zap,
} from 'lucide-react'

export type MenuItem = {
  icon: LucideIcon
  key: keyof CustomizableMenuSettings
  /** Key in the `sidebar` namespace */
  label: string
  link: {
    to: string
    params?: Record<string, string>
    search?: Record<string, string>
  }
  needsAccounts?: boolean
}

type MenuSection = {
  items: Array<MenuItem>
  /** Sections without a title show their only item directly */
  title?: string
}

export const menuSections: Record<
  SidebarSection | 'myAccounts',
  MenuSection
> = {
  currentAlerts: {
    items: [
      {
        icon: Bell,
        key: 'currentAlerts',
        label: 'current-alerts',
        link: linkOptions({ to: '/' }),
      },
    ],
  },
  stwOperations: {
    title: 'stw-operations.title',
    items: [
      {
        icon: Bot,
        key: 'autoKick',
        label: 'stw-operations.options.auto-kick',
        link: linkOptions({ to: '/stw-operations/automation' }),
      },
      {
        icon: CarTaxiFront,
        key: 'taxiService',
        label: 'stw-operations.options.taxi-service',
        link: linkOptions({ to: '/stw-operations/taxi-service' }),
      },
      {
        icon: PartyPopper,
        key: 'party',
        label: 'stw-operations.options.party',
        link: linkOptions({ to: '/stw-operations/party' }),
      },
      {
        icon: ScrollText,
        key: 'saveQuests',
        label: 'stw-operations.options.save-quests',
        link: linkOptions({ to: '/stw-operations/save-quests' }),
      },
      {
        icon: ScrollText,
        key: 'dailyQuests',
        label: 'stw-operations.options.daily-quests',
        link: linkOptions({ to: '/stw-operations/daily-quests' }),
      },
      {
        icon: Swords,
        key: 'dqWeapons',
        label: 'stw-operations.options.dq-weapons',
        link: linkOptions({ to: '/stw-operations/dq-weapons' }),
      },
      {
        icon: Shield,
        key: 'stormShields',
        label: 'stw-operations.options.storm-shields',
        link: linkOptions({
          to: '/stw-operations/storm-shields',
          search: { tab: 'shields' },
        }),
      },
      {
        icon: KeyRound,
        key: 'homebaseName',
        label: 'stw-operations.options.homebase-name',
        link: linkOptions({
          to: '/stw-operations/storm-shields',
          search: { tab: 'homebase' },
        }),
      },
      {
        icon: Zap,
        key: 'xpBoosts',
        label: 'stw-operations.options.xp-boosts',
        link: linkOptions({ to: '/stw-operations/xpboosts' }),
      },
      {
        icon: Pin,
        key: 'autoPinUrns',
        label: 'stw-operations.options.auto-pin-urns',
        link: linkOptions({ to: '/stw-operations/urns' }),
      },
      {
        icon: Sparkles,
        key: 'autoLlamas',
        label: 'stw-operations.options.auto-llamas',
        link: linkOptions({
          to: '/stw-operations/llama-manager',
          search: { tab: 'auto' },
        }),
      },
      {
        icon: ShoppingBag,
        key: 'itemShop',
        label: 'stw-operations.options.item-shop',
        link: linkOptions({ to: '/stw-operations/item-shop' }),
      },
      {
        icon: Store,
        key: 'stwShop',
        label: 'stw-operations.options.stw-shop',
        link: linkOptions({ to: '/stw-operations/stw-shop' }),
      },
      {
        icon: Package,
        key: 'llamaManager',
        label: 'stw-operations.options.llama-manager',
        link: linkOptions({
          to: '/stw-operations/llama-manager',
          search: { tab: 'manager' },
        }),
      },
      {
        icon: BookOpen,
        key: 'collectionBook',
        label: 'stw-operations.options.collection-book',
        link: linkOptions({ to: '/stw-operations/collection-book' }),
      },
      {
        icon: UserRound,
        key: 'accountInfo',
        label: 'stw-operations.options.account-info',
        link: linkOptions({ to: '/stw-operations/account-info' }),
      },
      {
        icon: Unlock,
        key: 'unlock',
        label: 'stw-operations.options.unlock',
        link: linkOptions({
          to: '/stw-operations/storm-shields',
          search: { tab: 'unlock' },
        }),
      },
    ],
  },
  accountManagement: {
    title: 'account-management.title',
    items: [
      {
        icon: Coins,
        key: 'vbucksInformation',
        label: 'account-management.options.vbucks-information',
        link: linkOptions({ to: '/account-management/vbucks-information' }),
      },
      {
        icon: Gift,
        key: 'freeGames',
        label: 'account-management.options.free-games',
        link: linkOptions({ to: '/account-management/free-games' }),
      },
      {
        icon: Cloud,
        key: 'cloudStorage',
        label: 'account-management.options.cloud-storage',
        link: linkOptions({ to: '/stw-operations/cloud-storage' }),
      },
      {
        icon: Download,
        key: 'accountExport',
        label: 'account-management.options.account-export',
        link: linkOptions({ to: '/account-management/account-export' }),
      },
      {
        icon: Shirt,
        key: 'locker',
        label: 'account-management.options.locker',
        link: linkOptions({ to: '/account-management/locker' }),
        needsAccounts: true,
      },
      {
        icon: ShieldAlert,
        key: 'banStatus',
        label: 'account-management.options.ban-status',
        link: linkOptions({ to: '/account-management/ban-status' }),
        needsAccounts: true,
      },
      {
        icon: Ticket,
        key: 'redeemCodes',
        label: 'account-management.options.redeem-codes',
        link: linkOptions({ to: '/account-management/redeem-codes' }),
      },
      {
        icon: MonitorSmartphone,
        key: 'devicesAuth',
        label: 'account-management.options.devices-auth',
        link: linkOptions({ to: '/account-management/devices-auth' }),
        needsAccounts: true,
      },
      {
        icon: Settings,
        key: 'epicGamesSettings',
        label: 'account-management.options.epic-settings',
        link: linkOptions({ to: '/account-management/epic-games-settings' }),
        needsAccounts: true,
      },
      {
        icon: FileText,
        key: 'eula',
        label: 'EULA',
        link: linkOptions({ to: '/account-management/eula' }),
        needsAccounts: true,
      },
    ],
  },
  gamesLauncher: {
    items: [
      {
        icon: Gamepad2,
        key: 'gamesLauncher',
        label: 'games-launcher.title',
        link: linkOptions({ to: '/games-launcher' }),
      },
    ],
  },
  advancedMode: {
    title: 'advanced-mode.title',
    items: [
      {
        icon: Radar,
        key: 'matchmakingTrack',
        label: 'advanced-mode.options.matchmaking-track',
        link: linkOptions({ to: '/advanced-mode/matchmaking-track' }),
        needsAccounts: true,
      },
      {
        icon: Globe,
        key: 'worldInfo',
        label: 'advanced-mode.options.world-info',
        link: linkOptions({ to: '/advanced-mode/world-info' }),
      },
    ],
  },
  myAccounts: {
    title: 'accounts.title',
    items: [
      {
        icon: Key,
        key: 'authorizationCode',
        label: 'accounts.options.auth',
        link: linkOptions({
          to: '/accounts/add/$type',
          params: { type: 'authorization-code' },
        }),
      },
      {
        icon: ArrowLeftRight,
        key: 'exchangeCode',
        label: 'accounts.options.exchange',
        link: linkOptions({
          to: '/accounts/add/$type',
          params: { type: 'exchange-code' },
        }),
      },
      {
        icon: Laptop,
        key: 'deviceAuth',
        label: 'accounts.options.device',
        link: linkOptions({
          to: '/accounts/add/$type',
          params: { type: 'device-auth' },
        }),
      },
      {
        icon: UserMinus,
        key: 'removeAccount',
        label: 'accounts.options.remove',
        link: linkOptions({ to: '/accounts/remove' }),
        needsAccounts: true,
      },
    ],
  },
}
