import { defineTool } from '@deepseek-ai/dsh-tools'
import { createWorld } from '@bricklab/apps/server/scene.ts'
import { brickPlugin } from '../../p3/brick-plugin.ts'
import { assess, brokenScene } from '../../p2/gate.ts'
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import type { Context } from '@deepseek-ai/cordis'

declare const STATE_FILE: string, WEB_DIST: string
export const name = 'bricklab-villa'
export const inject = ['tools', 'attachments']

export async function apply(ctx: Context) {
  const world = createWorld(STATE_FILE, brokenScene())
  // Serve only the build's static renderer. Playwright intercepts /snapshot in memory.
  const server = createServer(async (req, res) => {
    const path = req.url?.split('?')[0]
    const file = path === '/' ? 'index.html' : path?.match(/^\/assets\/[\w.-]+\.(js|css)$/)?.[0]
    try {
      if (!file) throw Error()
      const data = await readFile(join(WEB_DIST, file))
      res.setHeader('Content-Type', file.endsWith('.js') ? 'text/javascript' : file.endsWith('.css') ? 'text/css' : 'text/html')
      res.end(data)
    } catch { res.writeHead(404).end() }
  })
  await new Promise<void>((resolve, reject) => {
    server.once('error', reject)
    server.listen(0, '127.0.0.1', resolve)
  })
  server.unref()
  ctx.on('dispose', () => { server.close() })
  const address = server.address()
  if (!address || typeof address === 'string') throw Error('静态渲染器启动失败')
  brickPlugin(world, 'http://127.0.0.1:' + address.port).apply(ctx)
  ctx.tools.register(defineTool({
    name: 'brick_accept',
    description: '验收别墅凉棚修复任务，检查立柱、原有件保护、额外件和几何错误。只读。',
    parameters: {},
    output: { schema: {type: 'string'}, render: (_, text) => [{type:'text', text}] },
    async execute() { return JSON.stringify(assess(world.state.scene)) },
  }))
}
