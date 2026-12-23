import { Heart } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import { GiftReminderList } from '../../../components/item-shop/gift-reminder-list'
import { TitleSection } from '../-components/-title'

import { useGiftRemindersStore } from '../../../state/stw-operations/gift-reminders'

export function GiftRemindersSection() {
  const { t } = useTranslation(['stw-operations'])
  const total = useGiftRemindersStore((state) => state.reminders.length)

  if (total <= 0) {
    return null
  }

  return (
    <section aria-labelledby="title-gift-reminders">
      <TitleSection
        deps={total}
        id="title-gift-reminders"
      >
        <Heart className="fill-current size-4 text-rose-400" />
        {t('item-shop.gift-reminders.home-title')}
      </TitleSection>
      <GiftReminderList />
    </section>
  )
}
