import {
  useInviteFriendsSelectorStore,
  usePartyFriendsStore,
} from '../../state/stw-operations/party'

export function useInviteFriendsForm() {
  const { setValue, value } = useInviteFriendsSelectorStore()
  const hasValues = value.length > 0

  return {
    hasValues,
    value,

    setValue,
  }
}

export function usePartyFriendsForm() {
  const { friends, increaseInvitations, syncFriends } =
    usePartyFriendsStore()

  return {
    friends,

    increaseInvitations,
    syncFriends,
  }
}
