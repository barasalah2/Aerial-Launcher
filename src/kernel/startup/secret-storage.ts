import { safeStorage } from 'electron'

const ENCRYPTED_PREFIX = 'safeStorage:'

export function isEncryptedSecret(secret: string) {
  return secret.startsWith(ENCRYPTED_PREFIX)
}

/** Secrets that couldn't be decrypted are still encrypted: keep them as they are */
export async function encryptSecret(secret: string) {
  if (isEncryptedSecret(secret)) {
    return secret
  }

  const encrypted = await safeStorage.encryptStringAsync(secret)

  return `${ENCRYPTED_PREFIX}${encrypted.toString('base64')}`
}

/**
 * Returns the secret still encrypted when Windows can't decrypt it, so the
 * account stays in the file until the user logs in to it again
 */
export async function decryptSecret(secret: string) {
  if (!isEncryptedSecret(secret)) {
    return secret
  }

  try {
    const { result } = await safeStorage.decryptStringAsync(
      Buffer.from(secret.slice(ENCRYPTED_PREFIX.length), 'base64'),
    )

    return result
  } catch {
    return secret
  }
}
