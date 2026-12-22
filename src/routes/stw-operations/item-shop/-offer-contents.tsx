import type { ItemShopOfferItem } from '../../../types/item-shop'

import { Music, Package } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '../../../components/ui/popover'

import { cn } from '../../../lib/utils'

const PREVIEW_ITEMS = 4

export function OfferContents({
  items,
}: {
  items: Array<ItemShopOfferItem>
}) {
  const { t } = useTranslation(['stw-operations'])
  const title = t('item-shop.includes', { total: items.length })

  return (
    <Popover>
      <PopoverTrigger
        className="flex gap-1 items-center -mx-1 p-1 rounded-md hover:bg-accent"
        title={title}
        aria-label={title}
      >
        {items.slice(0, PREVIEW_ITEMS).map((item, index) => (
          <ItemIcon
            key={index}
            className="size-7"
            item={item}
          />
        ))}
        {items.length > PREVIEW_ITEMS && (
          <span className="text-[11px] text-muted-foreground">
            +{items.length - PREVIEW_ITEMS}
          </span>
        )}
      </PopoverTrigger>
      <PopoverContent className="max-h-72 overflow-y-auto p-3 space-y-2">
        <div className="font-medium text-sm">{title}</div>
        <ul className="space-y-1.5">
          {items.map((item, index) => (
            <li
              key={index}
              className="flex gap-2 items-center"
            >
              <ItemIcon
                className="size-9"
                item={item}
              />
              <div className="leading-tight min-w-0">
                <div className="text-sm truncate">{item.name}</div>
                <div className="text-[11px] text-muted-foreground">
                  {item.type}
                </div>
              </div>
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  )
}

function ItemIcon({
  className,
  item,
}: {
  className: string
  item: ItemShopOfferItem
}) {
  const Fallback = item.type === 'Jam Track' ? Music : Package

  return (
    <span
      className={cn(
        'bg-black/40 border flex items-center justify-center overflow-hidden rounded shrink-0',
        className
      )}
    >
      {item.imageUrl ? (
        <img
          src={item.imageUrl}
          alt=""
          className="object-contain size-full"
          loading="lazy"
          referrerPolicy="no-referrer"
        />
      ) : (
        <Fallback className="size-1/2 text-muted-foreground" />
      )}
    </span>
  )
}
