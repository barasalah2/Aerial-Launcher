import { z } from 'zod'

import {
  accountBasicInformationSchema,
  accountDataSchema,
  accountListSchema,
} from '../lib/validations/schemas/accounts'

export type AccountBasicInfo = z.infer<
  typeof accountBasicInformationSchema
>
/** Safe to send to the renderer, the credentials stay in the main process */
export type AccountData = Omit<
  z.infer<typeof accountDataSchema>,
  'accessToken' | 'secret'
>
export type AccountCredentials = Pick<
  z.infer<typeof accountDataSchema>,
  'accessToken' | 'accountId' | 'deviceId' | 'secret'
>
export type AccountList = z.infer<typeof accountListSchema>
export type AccountDataList = Array<AccountData>
export type AccountDataRecord = Record<string, AccountData>

export type SyncAccountDataResponse = {
  accountId: string
  data: Partial<AccountData>
}
