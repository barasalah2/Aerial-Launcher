import type { ItemShopOffer, ItemShopPhoto } from '../../../types/item-shop'

import { useState } from 'react'
import { useTranslation } from 'react-i18next'

import { ShopOfferImage } from '../../../components/item-shop/offer-image'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
} from '../../../components/ui/dialog'

import { cn } from '../../../lib/utils'

export function OfferPhotos({
  className,
  offer,
}: {
  className: string
  offer: ItemShopOffer
}) {
  const { t } = useTranslation(['stw-operations'])
  const image = (
    <ShopOfferImage
      src={offer.imageUrl}
      className={className}
    />
  )

  if (!offer.photos?.length) {
    return image
  }

  return (
    <Dialog>
      <DialogTrigger
        className="cursor-zoom-in"
        title={t('item-shop.view-photo')}
      >
        {image}
      </DialogTrigger>
      <DialogContent className="max-w-3xl">
        <Photos
          title={offer.title}
          photos={offer.photos}
        />
      </DialogContent>
    </Dialog>
  )
}

function Photos({
  photos,
  title,
}: {
  photos: Array<ItemShopPhoto>
  title: string
}) {
  const [selected, setSelected] = useState(photos[0])

  return (
    <>
      <div className="pr-6">
        <DialogTitle>{title}</DialogTitle>
        <DialogDescription>{selected.name}</DialogDescription>
      </div>
      <ShopOfferImage
        src={selected.url}
        className="h-[60vh] rounded-lg"
      />
      {photos.length > 1 && (
        <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto">
          {photos.map((photo) => (
            <button
              key={photo.url}
              type="button"
              title={photo.name}
              aria-pressed={photo === selected}
              onClick={() => setSelected(photo)}
            >
              <ShopOfferImage
                src={photo.url}
                className={cn(
                  'border-2 rounded-md size-16',
                  photo === selected
                    ? 'border-primary'
                    : 'border-transparent'
                )}
              />
            </button>
          ))}
        </div>
      )}
    </>
  )
}
