import type { PartyPlayerLookupData } from '../../types/party'

import { useTranslation } from 'react-i18next'

import { relativeTime } from '../../lib/dates'
import { assets } from '../../lib/repository'

const PLATFORM_LABELS: Record<string, string> = {
  psn: 'PSN',
  xbl: 'Xbox',
  nintendo: 'Nintendo',
  steam: 'Steam',
  twitch: 'Twitch',
  google: 'Google',
}

export function GiftReceiverInfo({ data }: { data: PartyPlayerLookupData }) {
  const { t } = useTranslation(['stw-operations'])
  const extraMutual = data.mutualFriendsTotal - data.mutualFriends.length

  return (
    <div className="bg-muted/20 border p-3 rounded-lg space-y-2">
      <div>
        <div className="flex gap-2 items-center">
          <PlatformIcon type={data.lookup.externalAuthType} />
          <span className="font-semibold text-[#e9c4cc] truncate">
            {data.lookup.displayName}
          </span>
          {data.lastOnline && (
            <span className="ml-auto shrink-0 text-muted-foreground text-xs">
              {relativeTime(data.lastOnline)}
            </span>
          )}
        </div>
        <div className="break-all mt-1 text-muted-foreground text-xs">
          {data.lookup.id}
        </div>
      </div>
      {data.lookup.externalAuths.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {data.lookup.externalAuths.map((auth) => (
            <span
              className="border gap-1 inline-flex items-center px-2 py-0.5 rounded-full text-[11px]"
              key={`${auth.type}-${auth.displayName}`}
            >
              <PlatformIcon type={auth.type} />
              {PLATFORM_LABELS[auth.type] ?? auth.type} {auth.displayName}
            </span>
          ))}
        </div>
      )}
      {data.mutualFriends.length > 0 && (
        <div className="text-muted-foreground text-xs">
          {t('party.friend-requests.sheet.mutual-friends')}:{' '}
          {data.mutualFriends.map((friend) => friend.displayName).join(', ')}
          {extraMutual > 0 && ` +${extraMutual}`}
        </div>
      )}
    </div>
  )
}

function PlatformIcon({ type }: { type?: string }) {
  const iconType = type === 'psn' || type === 'xbl' ? type : 'epicgames'

  return (
    <img
      src={assets(iconType)}
      className="flex-shrink-0 size-4"
      alt=""
    />
  )
}
