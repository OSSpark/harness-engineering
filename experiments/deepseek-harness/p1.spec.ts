import { it, expect } from 'vitest'
import { Context } from '@deepseek-ai/cordis'
import { brandString } from '@deepseek-ai/dsh-brand'
import { createUserMessage, type ContextFormed } from '@deepseek-ai/dsh-llm'
import type { SessionId } from '@deepseek-ai/dsh-session'
import type { Agent } from '@deepseek-ai/dsh-agent'
import { mountAgentLoopTestDependencies, mountAgentLoopTestHarness } from '@deepseek-ai/dsh-agent-loop-testkit'
import { defineContentToolFixture } from '@deepseek-ai/dsh-tool-testkit'
import { MockAdapter, textResponse, toolCallResponse, maxTokensResponse } from './packages/core/agent-loop/tests/mock-adapter.ts'

declare module '@deepseek-ai/dsh-llm' {
  interface MessageSourceMap {
    'p1-gate': { kind: 'p1-gate' } & ContextFormed
  }
}

// One fresh plugin and one task per case. The receipt is produced only by tool execution.
function gate(target: Agent, retries: number, cancel: boolean, trace: string[]) {
  const state = { receipt: false, stops: 0, steers: 0, passed: false }
  const plugin = {
    name: 'p1-stop-check',
    inject: ['tools'],
    apply(ctx: Context) {
      trace.push('mounted')
      ctx.tools.register(defineContentToolFixture({
        name: 'probe_read', description: 'Read a local constant', parameters: {},
        async execute(_args, exec) {
          state.receipt = true
          trace.push('probe_read')
          exec.concludeTurn()
          return [{ type: 'text', text: 'local sample' }]
        },
      }))
      ctx.on('agent/turn-stopping', ({ agent, signal }) => {
        if (agent !== target || signal.aborted) return
        state.stops++
        trace.push(state.receipt ? 'stop:pass' : 'stop:missing')
        if (cancel) {
          agent.cancel({ kind: 'user' })
          return
        }
        if (state.receipt) {
          state.passed = true
          return
        }
        if (state.steers >= retries) return
        const text = 'P1_MISSING_RECEIPT_' + ++state.steers
        agent.steer(createUserMessage({ content: [{ type: 'text', text }], source: { kind: 'p1-gate' } }))
        trace.push('steer')
      })
    },
  }
  return { state, plugin }
}

const cases = [
  // The same first reply and tool capability, with different continuation budgets.
  { id: 'unmounted', budget: 2, calls: 1, steers: 0, reason: 'completed', pass: false },
  { id: 'observe', budget: 0, calls: 1, steers: 0, reason: 'completed', pass: false },
  { id: 'recover', budget: 2, calls: 2, steers: 1, reason: 'completed', pass: true },
  { id: 'first', budget: 2, calls: 1, steers: 0, reason: 'completed', pass: true },
  { id: 'exhaust', budget: 2, calls: 3, steers: 2, reason: 'completed', pass: false },
  { id: 'cancel', budget: 2, calls: 1, steers: 0, reason: 'aborted', pass: false },
  { id: 'truncated', budget: 2, calls: 2, steers: 1, reason: 'max-tokens', pass: false },
]

it.each(cases)('$id', async ({ id, budget, calls, steers, reason, pass }) => {
  const ctx = new Context()
  const trace: string[] = []
  try {
    await mountAgentLoopTestDependencies(ctx)
    const loop = await mountAgentLoopTestHarness(ctx)
    const adapter = new MockAdapter(Array.from({ length: 3 }, (_, index) => options => {
      trace.push('request')
      const feedback = JSON.stringify(options.messages).includes('P1_MISSING_RECEIPT_' + index)
      if (id === 'truncated' && index === 0) return maxTokensResponse('partial')
      if (id === 'first' || (feedback && id !== 'exhaust')) return toolCallResponse('p1', 'probe_read', {})
      return textResponse('done')
    }))
    ctx.llm.registerAdapter(['mock'], adapter)
    const agent = await loop.create(brandString<SessionId>('p1-' + id), { provider: 'mock', model: 'mock' })
    const { plugin, state } = gate(agent, budget, id === 'cancel', trace)
    const fiber = ctx.plugin(plugin)
    await fiber
    if (id === 'unmounted') {
      await fiber.dispose()
      trace.push('unmounted')
    }
    const idle = new Promise<void>(resolve => {
      ctx.on('agent/status', event => {
        if (event.agent === agent && event.status === 'idle') resolve()
      })
    })
    agent.followup(createUserMessage({ content: [{ type: 'text', text: 'start' }], source: { kind: 'user' } }))
    await idle
    const events = agent.session.snapshotEvents()
    const ends = events.filter(e => e.type === 'turn/end')
    const end = ends[0]?.data.reason.kind
    const accepted = state.passed && end === 'completed'
    console.log(JSON.stringify({ id, trace, end, accepted }))
    expect(trace[0]).toBe('mounted')
    expect(events.filter(e => e.type === 'turn/start')).toHaveLength(1)
    expect(ends).toHaveLength(1)
    expect(end).toBe(reason)
    expect(adapter.requests).toHaveLength(calls)
    expect(events.filter(e => e.type === 'step/end')).toHaveLength(calls)
    expect(events.filter(e => e.type === 'tool/result')).toHaveLength(pass || id === 'truncated' ? 1 : 0)
    expect(state.stops).toBe(id === 'unmounted' ? 0 : calls)
    expect(state.steers).toBe(steers)
    for (let n = 1; n <= steers; n++) {
      expect(JSON.stringify(adapter.requests[n]?.messages)).toContain('P1_MISSING_RECEIPT_' + n)
    }
    expect(accepted).toBe(pass)
  } finally {
    await ctx.fiber.dispose()
  }
})
