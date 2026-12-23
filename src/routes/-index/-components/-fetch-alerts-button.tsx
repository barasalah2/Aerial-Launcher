import { UpdateIcon } from '@radix-ui/react-icons'
import { useTranslation } from 'react-i18next'

import { Button } from '../../../components/ui/button'

import {
  useWorldInfo,
  useWorldInfoActions,
} from '../../../hooks/advanced-mode/world-info'

import { cn } from '../../../lib/utils'

export function FetchAlertsButton() {
  const { t } = useTranslation(['alerts', 'general'])

  const { hasError, isFetching, isReloading } = useWorldInfo()
  const { updateWorldInfoLoading } = useWorldInfoActions()

  const fetchAlerts = () => {
    updateWorldInfoLoading('isReloading', true)
    window.electronAPI.requestHomeWorldInfo()
  }

  return (
    <>
      <Button
        className="ml-auto"
        variant="secondary"
        onClick={fetchAlerts}
        disabled={isFetching || isReloading}
        aria-label={t('actions.update', { ns: 'general' })}
      >
        <span
          className={cn({
            'animate-spin': isReloading,
          })}
        >
          <UpdateIcon className="size-4" />
        </span>
      </Button>
      {hasError && (
        <p className="text-destructive text-sm w-full">
          {t('results.fetch-error')}
        </p>
      )}
    </>
  )
}
