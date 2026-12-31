import type { Context } from '@deepseek-ai/cordis'
import { defineTool, type ParameterSchemaSpec } from '@deepseek-ai/dsh-tools'
import type { ImageAttachmentRef } from '@deepseek-ai/dsh-attachment'
import type { World } from '@bricklab/apps/server/scene.ts'
import { tools, executeTool } from '@bricklab/apps/server/studio/tools.ts'

// One plugin per isolated world. The caller owns the renderer and attachment store.
export function brickPlugin(world: World, renderer: string) {
  return {
    name: 'bricklab-domain',
    inject: ['tools', 'attachments'],
    apply(ctx: Context) {
      for (const { name, description, inputSchema } of tools) {
        const parameters = Object.fromEntries(
          Object.entries(inputSchema.properties).map(([key, spec]) => [
            key,
            inputSchema.required.includes(key) ? { ...(spec as object), required: true } : spec,
          ]),
        ) as ParameterSchemaSpec
        ctx.tools.register(
          defineTool({
            name,
            description,
            parameters,
            isConcurrencySafe: () => false,
            output: {
              schema: { type: 'string' },
              render(_args, value) {
                const { result, image } = JSON.parse(value) as { result: unknown; image?: ImageAttachmentRef }
                return [
                  { type: 'text', text: JSON.stringify(result) },
                  ...(image ? [{ type: 'image' as const, attachment: image }] : []),
                ]
              },
            },
            async execute(args, exec) {
              exec.signal.throwIfAborted()
              if (Object.keys(args).some((key) => !Object.hasOwn(parameters, key)))
                throw Error('未知工具参数')
              const { result, image } = await executeTool(world, renderer, name, args)
              exec.signal.throwIfAborted()
              if (!result.ok) throw Error(JSON.stringify(result))
              const attachment =
                image &&
                (await ctx.attachments.saveImage({
                  mediaType: 'image/png',
                  data: image,
                  name: 'bricklab-' + result.seq + '.png',
                }))
              exec.signal.throwIfAborted()
              return JSON.stringify({ result, image: attachment })
            },
          }),
        )
      }
    },
  }
}
