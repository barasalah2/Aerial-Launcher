import { useTranslation } from 'react-i18next'

import { LoadingMissions } from '../-components/-loading'
import { EndgameTwinePeaksSection } from './endgame-twine-peaks'
import { FreeGamesSection } from './free-games'
import { GiftRemindersSection } from './gift-reminders'
import { EndgameVenturesSection } from './endgame-ventures'
import { SurvivorsSection } from './survivors'
import { UncommonPerkUpSection } from './uncommon-perk-up'
import { UpgradeLlamaTokensSection } from './upgrade-llama-tokens'
import { VBucksSection } from './vbucks'

import { useAlertItemCounter } from '../-hooks'
import { useHomeData } from './-hooks'

import { numberWithCommaSeparator } from '../../../lib/parsers/numbers'
import { isLegendaryOrMythicSurvivor } from '../../../lib/validations/resources'
import { assets } from '../../../lib/repository'
import { cn } from '../../../lib/utils'

export function HomeAlerts() {
  const { t } = useTranslation(['alerts'])

  const {
    endgame,
    loading,
    survivors,
    uncommonPerks,
    upgradeLlamas,
    vbucks,
  } = useHomeData()
  const vbucksTotal = useAlertItemCounter({
    data: vbucks,
    key: 'currency_mtxswap',
  })
  const survivorsTotal = useAlertItemCounter({
    data: survivors,
    validationFn: isLegendaryOrMythicSurvivor,
  })
  const upgradeLlamasTotal = useAlertItemCounter({
    data: upgradeLlamas,
    key: 'voucher_cardpack_bronze',
  })
  const uncommonPerksTotal = useAlertItemCounter({
    data: uncommonPerks,
    key: 'alteration_upgrade_uc',
  })

  return (
    <>
      <ul className="gap-2 grid grid-cols-4">
        <PreviewItem
          imageUrl={assets('currency_mtxswap')}
          quantity={vbucksTotal}
          title={t('sections.vbucks.title')}
        />
        <PreviewItem
          imageUrl={assets('voucher_generic_worker_sr')}
          quantity={survivorsTotal}
          title={t('sections.survivors.title')}
        />
        <PreviewItem
          imageUrl={assets('voucher_cardpack_bronze')}
          quantity={upgradeLlamasTotal}
          title={t('sections.llamas.title')}
        />
        <PreviewItem
          imageUrl={assets('reagent_alteration_upgrade_uc')}
          quantity={uncommonPerksTotal}
          title={t('sections.uc-perk.title')}
        />
      </ul>

      <GiftRemindersSection />

      <div className="space-y-1">
        {loading.isFetching ? (
          <div className="mt-6 space-y-6">
            <LoadingMissions
              total={2}
              section
              showTitle
            />
            <LoadingMissions
              total={2}
              section
              showTitle
            />
          </div>
        ) : (
          <div className="gap-x-6 grid items-start xl:grid-cols-2">
            <div className="min-w-0">
              <VBucksSection data={vbucks} />
              <FreeGamesSection />
              <SurvivorsSection data={survivors} />
              <UpgradeLlamaTokensSection data={upgradeLlamas} />
              <UncommonPerkUpSection data={uncommonPerks} />
            </div>
            <div className="min-w-0">
              <EndgameTwinePeaksSection data={endgame.twinePeaks} />
              <EndgameVenturesSection data={endgame.ventures} />
            </div>
          </div>
        )}
      </div>
    </>
  )
}

function PreviewItem({
  imageUrl,
  quantity,
  title,
}: {
  imageUrl: string
  title: string
  quantity: number
}) {
  return (
    <li
      className={cn(
        'bg-muted/20 border flex gap-2 items-center p-2 rounded-lg',
        quantity <= 0 && 'opacity-50'
      )}
      title={title}
    >
      <img
        src={imageUrl}
        className="shrink-0 size-8"
        alt=""
      />
      <div className="leading-tight min-w-0">
        <div className="font-semibold tabular-nums">
          {numberWithCommaSeparator(quantity)}
        </div>
        <div className="text-[11px] text-muted-foreground truncate">
          {title}
        </div>
      </div>
    </li>
  )
}
