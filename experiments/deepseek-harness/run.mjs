import { execFileSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const pin = '9e7a0955611d0ce6ad198b8b750cbb90ee1d120b'
const url = 'https://github.com/deepseek-ai/deepseek-harness.git'
const cwd = '.p1/upstream'
const [major, minor, patch] = process.versions.node.split('.').map(Number)
if (!(
  (major === 24 && (minor > 22 || (minor === 22 && patch >= 3))) ||
  major > 26 ||
  (major === 26 && (minor > 13 || (minor === 13 && patch >= 1)))
)) {
  throw Error('请使用符合官方版本范围的 Node，推荐 24.22.3')
}
mkdirSync(cwd, { recursive: true })
const git = (...args) => execFileSync('git', args, { cwd, encoding: 'utf8', timeout: 180000 }).trim()
if (!existsSync(cwd + '/.git')) git('init', '-q')
if (!git('rev-parse', '--revs-only', 'HEAD')) {
  git('fetch', '--depth=1', url, pin)
  git('checkout', '-q', '--detach', pin)
}
if (git('rev-parse', 'HEAD') !== pin || git('status', '--porcelain', '--untracked-files=no')) {
  throw Error('实验缓存版本或源码不匹配，请移走 .p1 后重试')
}
const p3 = process.argv[2] === 'p3'
console.log(
  'DeepSeek Harness',
  pin,
  'Node',
  process.version,
  p3 ? 'P3 · local Messages fixture' : 'MockAdapter',
)
for (const file of ['p1.config.ts', 'p1.spec.ts']) copyFileSync(file, cwd + '/' + file)
const config = p3 ? 'p3.config.ts' : 'p1.config.ts'
function run(env) {
  execFileSync(process.execPath, ['../../node_modules/vitest/vitest.mjs', 'run', '--config', config], {
    cwd,
    env,
    stdio: 'inherit',
    timeout: 300000,
  })
}
if (p3) {
  for (const file of ['p3.config.ts', 'p3.spec.ts', 'brick-plugin.ts']) {
    copyFileSync('p3/' + file, cwd + '/' + file)
  }
  const { port, stop, cwd: work } = await import('../codex-integration/world.mjs')
  try {
    run({ ...process.env, P3_PORT: String(port), P3_WORK: work })
  } finally {
    stop()
  }
} else run(process.env)
