import { useTranslation } from 'react-i18next'

import { cn } from '../../../lib/utils'

export function statusKey(claimed: boolean | null) {
  if (claimed === true) {
    return 'claimed'
  }

  if (claimed === false) {
    return 'not-claimed'
  }

  return 'unknown'
}

export function ClaimStatus({ claimed }: { claimed: boolean | null }) {
  const { t } = useTranslation(['free-games'])

  return (
    <span
      className={cn(
        'border font-bold leading-none px-2 py-1 rounded text-[0.65rem] uppercase',
        claimed === true && 'border-green-600 text-green-600',
        claimed === false && 'border-yellow-600 text-yellow-600',
        claimed === null && 'text-muted-foreground',
      )}
    >
      {t(statusKey(claimed))}
    </span>
  )
}
