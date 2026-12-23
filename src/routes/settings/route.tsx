import { createRoute } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'

import { Route as RootRoute } from '../__root'

import { PageTitle } from '../../components/page-title'
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '../../components/ui/tabs'

import { AccountCustomization } from './-account-customization/-index'
import { Appearance } from './-appearance/-index'
import { AppSettings } from './-app-settings/-index'
import { CustomizableMenu } from './-customizable-menu/-index'
import { TagsManagement } from './-tags-management/-index'

import { useGetAccounts } from '../../hooks/accounts'

enum SettingsSections {
  Appearance = 'appearance',
  AppSettings = 'app-settings',
  CustomizableMenu = 'customizable-menu',
  TagsManagement = 'tags-management',
  AccountCustomization = 'account-customization',
}

export const Route = createRoute({
  getParentRoute: () => RootRoute,
  path: '/settings',
  component: () => {
    const { t } = useTranslation(['general'])

    return (
      <>
        <PageTitle>{t('settings')}</PageTitle>
        <Content />
      </>
    )
  },
})

function Content() {
  const { t } = useTranslation(['settings'])

  const { accountsArray } = useGetAccounts()

  return (
    <Tabs
      className="max-w-2xl"
      defaultValue={SettingsSections.Appearance}
    >
      <TabsList className="flex-wrap h-auto justify-start">
        <TabsTrigger value={SettingsSections.Appearance}>
          {t('appearance.title')}
        </TabsTrigger>
        <TabsTrigger value={SettingsSections.AppSettings}>
          {t('app-settings.title')}
        </TabsTrigger>
        <TabsTrigger value={SettingsSections.CustomizableMenu}>
          {t('custom-menu.title')}
        </TabsTrigger>
        <TabsTrigger value={SettingsSections.TagsManagement}>
          {t('tags-management.title')}
        </TabsTrigger>
        {accountsArray.length > 0 && (
          <TabsTrigger value={SettingsSections.AccountCustomization}>
            {t('account-customization.title')}
          </TabsTrigger>
        )}
      </TabsList>
      <TabsContent
        className="mt-6"
        value={SettingsSections.Appearance}
      >
        <Appearance />
      </TabsContent>
      <TabsContent
        className="mt-6"
        value={SettingsSections.AppSettings}
      >
        <AppSettings />
      </TabsContent>
      <TabsContent
        className="mt-6"
        value={SettingsSections.CustomizableMenu}
      >
        <CustomizableMenu />
      </TabsContent>
      <TabsContent
        className="mt-6"
        value={SettingsSections.TagsManagement}
      >
        <TagsManagement />
      </TabsContent>
      <TabsContent
        className="mt-6"
        value={SettingsSections.AccountCustomization}
      >
        <AccountCustomization />
      </TabsContent>
    </Tabs>
  )
}
