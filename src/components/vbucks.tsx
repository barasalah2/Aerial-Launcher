import { numberWithCommaSeparator } from '../lib/parsers/numbers'
import { assets } from '../lib/repository'
import { cn } from '../lib/utils'

export function VBucks({
  amount,
  className,
}: {
  amount: number
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex gap-1 items-center tabular-nums',
        className
      )}
    >
      <img
        src={assets('currency_mtxswap')}
        className="shrink-0 size-4"
        alt="V-Bucks"
      />
      {numberWithCommaSeparator(amount)}
    </span>
  )
}
