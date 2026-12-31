import { defineConfig } from 'vitest/config'
import tsconfigPaths from 'vite-tsconfig-paths'
import { standardDecoratorPlugin, vitestExecArgv } from './vitest.shared.ts'

export default defineConfig({
  plugins: [standardDecoratorPlugin(), tsconfigPaths({ projects: ['./tsconfig.base.json'] })],
  test: {
    include: ['packages/core/agent-loop/tests/loop.spec.ts', 'p1.spec.ts'],
    disableConsoleIntercept: true,
    execArgv: vitestExecArgv, testTimeout: 8000, maxWorkers: 1 },
})
