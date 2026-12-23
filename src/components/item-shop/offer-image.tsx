import { ShoppingBag } from 'lucide-react'

import { cn } from '../../lib/utils'

export function ShopOfferImage({
  src,
  className,
}: {
  src: string | null
  className?: string
}) {
  return (
    <div
      className={cn(
        'bg-black/40 flex items-center justify-center overflow-hidden',
        className
      )}
    >
      {src ? (
        <img
          src={src}
          alt=""
          className="object-contain size-full"
          loading="lazy"
          decoding="async"
          referrerPolicy="no-referrer"
        />
      ) : (
        <ShoppingBag className="size-8 text-muted-foreground" />
      )}
    </div>
  )
}
