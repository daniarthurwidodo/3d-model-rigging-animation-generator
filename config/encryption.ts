import env from '#start/env'
import { defineConfig, drivers } from '@adonisjs/core/encryption'

/**
 * Encrypts cookies and signs URLs. Keep APP_KEY secret. If it is lost or changed,
 * encrypted data cannot be read.
 */
const encryptionConfig = defineConfig({
  default: 'chacha',
  list: {
    chacha: drivers.chacha20({
      id: 'chacha',
      keys: [env.get('APP_KEY')],
    }),
  },
})

export default encryptionConfig
