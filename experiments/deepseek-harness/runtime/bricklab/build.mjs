import { rolldown } from 'rolldown'
import { copyFile, mkdir } from 'node:fs/promises'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
process.chdir(fileURLToPath(new URL('.', import.meta.url)))
const brick = resolve('../../../bricklab')
const local = resolve('../.local')
for (const target of ['cli', 'desktop', 'check']) {
  const dir = resolve(local, target + '-bundle')
  await mkdir(dir, { recursive:true })
  if (target !== 'check') for (const file of ['package.json','cordis.patch.yml'])
    await copyFile(file, resolve(dir, file))
  const bundle = await rolldown({
    input: target === 'check' ? 'check.ts' : 'index.ts',
    platform: 'node',
    resolve: { alias: { '@bricklab': brick, '@deepseek-ai/dsh-tools':resolve('../node_modules/@deepseek-ai/dsh-tools/lib/index.js') } },
    transform: {define: {
      STATE_FILE: JSON.stringify(resolve(local, target + '-villa.json')),
      WEB_DIST: JSON.stringify(resolve(brick, 'apps/web/dist'))
    }},
    plugins: [{ name:'local-render',resolveId(id){
      if(id==='@deepseek-ai/dsh-tools') return {id:resolve('../node_modules/@deepseek-ai/dsh-tools/lib/index.js'),external:true}; if(id==='playwright') return {id:resolve(brick,'node_modules/playwright/index.mjs'),external:true}
    }}],
    onLog(level,log,handler) {
      if (log.code === 'UNRESOLVED_IMPORT') throw Error(log.message)
      handler(level,log)
    }
  })
  await bundle.write({file:resolve(dir,'index.js'),format:'esm',codeSplitting:false})
  await bundle.close()
}
