import { resolve } from 'node:path'
import base from './p1.config.ts'

// The runner stages these files under .p1/upstream, next to the pinned testkit.
export default {
  ...base,
  resolve: {
    alias: {
      '@bricklab': resolve('../../../bricklab'),
      '@p2': resolve('../../p2'),
    },
  },
  test: { ...base.test, include: ['p3.spec.ts'], testTimeout: 120000 },
}
