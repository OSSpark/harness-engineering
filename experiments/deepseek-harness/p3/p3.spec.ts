import { it, expect } from 'vitest'
import sharp from 'sharp'
import { join } from 'node:path'
import { Context } from '@deepseek-ai/cordis'
import { brandString } from '@deepseek-ai/dsh-brand'
import type { SessionId } from '@deepseek-ai/dsh-session'
import LocalAttachments from '@deepseek-ai/dsh-attachment-local'
import {
  mountAgentLoopTestDependencies,
  mountAgentLoopTestHarness,
} from '@deepseek-ai/dsh-agent-loop-testkit'
import {
  adapter,
  server,
  sse,
  start,
  end,
  textEvents,
  user,
} from './packages/llm/llm-deepseek/tests/helpers.ts'
import { createWorld } from '@bricklab/apps/server/scene.ts'
import { assess, brokenScene, task } from '@p2/gate.ts'
import { brickPlugin } from './brick-plugin.ts'

const model = 'deepseek-flash'
const provider = 'deepseek-official'
const repair = [
  ['brick_catalog', {}],
  ['brick_inspect', { prefix: 'arbor_' }],
  ['brick_validate', {}],
  ['brick_batch', { lines: ['place rejected 1x1 tan 24 7 12 0 1 4 1', 'place collision 1x1 tan 24 7 12 0'] }],
  ['brick_batch', { lines: ['place restored 1x1 tan 24 7 12 0 1 4 1'] }],
  ['brick_validate', {}],
  ['brick_render', {}],
] as const

const invalid = [
  ['brick_batch', {}],
  ['brick_batch', { lines: 'invalid' }],
  ['brick_batch', { lines: ['place outside 1x1 tan 24 7 12 0 1 4 1'], unexpected: true }],
  ['brick_reset', {}],
  ['brick_inspect', { prefix: 'arbor_1879' }],
] as const
type Script = typeof repair | typeof invalid

// Only the model's replies are scripted. The official adapter sends real HTTP requests to loopback.
function response(n: number, calls: Script) {
  const call = calls[n - 1]
  const first = { ...start, message: { ...start.message, model, id: 'msg_' + n } }
  if (!call) return sse([first, ...textEvents.slice(1)])
  return sse([
    first,
    {
      type: 'content_block_start',
      index: 0,
      content_block: { type: 'tool_use', id: 'call_' + n, name: call[0], input: {} },
    },
    {
      type: 'content_block_delta',
      index: 0,
      delta: { type: 'input_json_delta', partial_json: JSON.stringify(call[1]) },
    },
    { type: 'content_block_stop', index: 0 },
    ...end('tool_use'),
  ])
}

it.each([
  { id: 'repair', calls: repair },
  { id: 'invalid', calls: invalid },
])('$id through native tools and local Messages', async ({ id, calls }) => {
  const root = process.env.P3_WORK!
  const world = createWorld(join(root, id + '.json'))
  expect(world.execute({ op: 'import', scene: brokenScene(), diagnostic: true }).ok).toBe(true)
  const ctx = new Context()
  const endpoint = await server((res, n) => res.end(response(n, calls)))
  try {
    await mountAgentLoopTestDependencies(ctx)
    await ctx.plugin(LocalAttachments, { dshHome: root })
    const loop = await mountAgentLoopTestHarness(ctx)
    const plugin = ctx.plugin(brickPlugin(world, 'http://127.0.0.1:' + process.env.P3_PORT))
    await plugin
    ctx.llm.registerAdapter(
      [provider],
      adapter({ baseURL: endpoint.url, maxTokens: 1024 }, { resolveAttachments: () => ctx.attachments }),
    )
    const agent = await loop.create(brandString<SessionId>('p3'), { provider, model })
    const idle = new Promise<void>((resolve) =>
      ctx.on('agent/status', (e) => {
        if (e.agent === agent && e.status === 'idle') resolve()
      }),
    )
    agent.followup(user(task.prompt))
    await idle
    const events = agent.session.snapshotEvents()
    const reason = events.find((e) => e.type === 'turn/end')?.data.reason
    expect(events.filter((e) => e.type === 'turn/start')).toHaveLength(1)
    if (reason?.kind === 'error') throw Error(reason.error.message.slice(0, 500))
    expect(reason?.kind).toBe('completed')
    expect(endpoint.requests).toHaveLength(calls.length + 1)
    expect(events.filter((e) => e.type === 'tool/result')).toHaveLength(calls.length)
    const names = (endpoint.requests[0].body.tools as { name: string }[]).map((t) => t.name).sort()
    expect(names).toEqual([...new Set(repair.map((c) => c[0]))].sort())
    const receipts = endpoint.requests.slice(1).map(({ body, path }, i) => {
      const msgs = body.messages as {
        content: Array<{
          type: string
          tool_use_id: string
          is_error: boolean
          content: Array<{ type: string; text?: string; source?: { type: string; data: string } }>
        }>
      }[]
      const entry = msgs.flatMap((m) => m.content).find((b) => b.tool_use_id === 'call_' + (i + 1))!
      const text = entry.content.find((b) => b.type === 'text')?.text ?? ''
      expect(path).toBe('/anthropic/v1/messages')
      expect(body.model).toBe(model)
      return { text, error: entry.is_error, blocks: entry.content }
    })
    const log = world.state.logs
      .slice()
      .reverse()
      .map(({ seq, op, ok }) => ({ seq, op, ok }))
    const report = assess(world.state.scene)
    const summary = {
      id,
      transport: 'loopback',
      requests: endpoint.requests.length,
      log,
      errors: receipts.map((r, i) => (r.error ? calls[i][0] : null)).filter(Boolean),
      turn: reason?.kind,
      count: world.state.scene.length,
      accepted: report.ok,
    }
    await plugin.dispose()
    expect(ctx.tools.getAll(agent)).toHaveLength(0)
    if (id === 'invalid') {
      expect(receipts.map((r) => r.error)).toEqual([true, true, true, true, false])
      expect(log.map((e) => e.op)).toEqual(['import', 'inspect'])
      expect(JSON.parse(receipts[4].text).matched).toBe(1)
      expect(world.state.scene).toEqual(brokenScene())
      expect(report.ok).toBe(false)
      console.log(JSON.stringify(summary))
      return
    }
    expect(receipts[0].text).toContain('shapes')
    expect(JSON.parse(receipts[1].text).matched).toBe(16)
    expect(receipts[2].text).toContain('UNSUPPORTED')
    expect(receipts[3].text).toContain('COLLISION')
    expect(receipts.map((r) => r.error)).toEqual([false, false, true, true, false, false, false])
    expect(JSON.parse(receipts[4].text)).toMatchObject({ count: 1122, delta: 4 })
    expect(JSON.parse(receipts[5].text).errorCount).toBe(0)
    const image = receipts[6].blocks.find((b) => b.type === 'image')?.source
    expect(image?.type).toBe('base64')
    const { width, height, format } = await sharp(Buffer.from(image!.data, 'base64')).metadata()
    expect([width, height]).toEqual([1440, 1000])
    expect(report.ok).toBe(true)
    expect(world.state.scene.filter((b) => b.id.startsWith('restored_'))).toHaveLength(4)
    console.log(JSON.stringify({ ...summary, image: { width, height, format } }))
  } finally {
    await endpoint.close()
    await ctx.fiber.dispose()
  }
})
