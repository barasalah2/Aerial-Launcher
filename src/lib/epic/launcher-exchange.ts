import { launcherAppClient2 } from '../../config/fortnite/clients'

import {
  getAccessTokenUsingExchangeCode,
  getExchangeCodeUsingAccessToken,
} from '../../services/endpoints/oauth'

export async function getLauncherAccessToken(
  accountAccessToken: string,
): Promise<string | null> {
  const accountExchange = await getExchangeCodeUsingAccessToken(accountAccessToken)
  if (!accountExchange.data.code) return null

  const launcherAccessToken = await getAccessTokenUsingExchangeCode(
    accountExchange.data.code,
    {
      headers: {
        Authorization: `basic ${launcherAppClient2.auth}`,
      },
    },
  )

  return launcherAccessToken.data.access_token ?? null
}

export async function getLauncherExchangeCode(
  accountAccessToken: string,
): Promise<string | null> {
  const launcherAccessToken = await getLauncherAccessToken(accountAccessToken)
  if (!launcherAccessToken) return null

  const launcherExchange =
    await getExchangeCodeUsingAccessToken(launcherAccessToken)

  return launcherExchange.data.code ?? null
}
