import { createRoute } from '@tanstack/react-router'
import { Trans, useTranslation } from 'react-i18next'

import { Route as RootRoute } from '../../__root'

import { PageTitle } from '../../../components/page-title'
import { Button } from '../../../components/ui/button'
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
} from '../../../components/ui/card'

import { useGetSelectedAccount } from '../../../hooks/accounts'
import { useHandleRemove } from './-actions'

import { parseCustomDisplayName } from '../../../lib/utils'

export const Route = createRoute({
  getParentRoute: () => RootRoute,
  path: '/accounts/remove',
  component: () => {
    const { t } = useTranslation(['sidebar'], {
      keyPrefix: 'accounts',
    })

    return (
      <>
        <PageTitle>{t('options.remove')}</PageTitle>
        <Content />
      </>
    )
  },
})

function Content() {
  const { t } = useTranslation(['accounts'], {
    keyPrefix: 'remove-account',
  })

  const { selected } = useGetSelectedAccount()
  const { handleRemove } = useHandleRemove()

  return (
    <div className="flex flex-grow">
      <div className="flex items-start w-full">
        <Card className="max-w-md w-full">
          <CardContent className="grid gap-4 pt-6">
            <CardDescription>
              <Trans
                ns="accounts"
                i18nKey="remove-account.form.label"
                values={{
                  name: parseCustomDisplayName(selected),
                }}
              >
                Do you want to remove{' '}
                <span className="font-bold">
                  {parseCustomDisplayName(selected)}
                </span>{' '}
                account?
              </Trans>
            </CardDescription>
          </CardContent>
          <CardFooter className="space-x-6">
            <Button
              className="w-full"
              onClick={() => handleRemove()}
            >
              {t('form.submit-button')}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  )
}
