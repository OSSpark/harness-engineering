import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'
import { assess, brokenScene } from '../../p2/gate.ts'
import { restore } from '../../p2/examples.ts'

const retained = brokenScene()
const initial = restore(11)
const digest = (scene: typeof retained) => createHash('sha256').update(JSON.stringify(scene)).digest('hex')
function capture(dir: string) {
  const events = readFileSync(join(dir,'events.jsonl'),'utf8').trim().split('\n').map(l => JSON.parse(l))
  const {scene} = JSON.parse(readFileSync(join(dir,'scene.json'),'utf8'))
  assert.deepEqual(scene.slice(0, retained.length), retained, 'protected pieces changed')
  return {host:basename(dirname(dir)), events, post:scene.slice(retained.length), sha256:digest(scene)}
}
const dirs = process.argv.slice(2)
const runs: ReturnType<typeof capture>[] = dirs.length ? dirs.map(capture) :
  JSON.parse(readFileSync(new URL('../../p5/evidence.json',import.meta.url),'utf8'))
const seen = new Set<string>()
for (const {host,events,post,sha256} of runs) {
  const {mode,turn} = events[0]
  const label = host + '/' + mode
  assert(['cli','desktop'].includes(host) && ['observe','repair'].includes(mode))
  assert(!seen.has(label), label)
  seen.add(label)
  const repair = mode === 'repair'
  const names = events.map(e=>e.event).join(' ')
  assert.equal(names, 'start request assistant stop-check ' +
    (repair ? 'steer request assistant tool batch request assistant stop-check ' : '') + 'end')
  assert(events.every(e=>e.turn===turn))
  assert.deepEqual(events.filter(e=>e.event==='request').map(e=>e.step),repair?[1,2,3]:[1])
  const scene = retained.concat(post)
  assert.equal(digest(scene),sha256)
  if (repair) {
    assert.equal(events.find(e=>e.event==='tool').name,'p5_batch')
    assert.equal(events.find(e=>e.event==='batch').ok,true)
  } else assert.deepEqual(scene,initial)
  const result = assess(scene)
  assert.equal(result.ok,repair)
  assert.equal(result.geometry?.ok,true)
  assert.equal(result.issueCount,repair?0:8)
  const checks = events.filter(e=>e.event==='stop-check')
  assert.deepEqual(checks.map(e=>[e.geometry,e.count,e.issues,e.ok]),
    repair ? [[true,1122,8,false],[true,1122,0,true]] : [[true,1122,8,false]])
  assert.equal(events.at(-1).reason,'completed')
  assert.equal(events.at(-1).accepted,result.ok)
  console.error(label, 'verified', result.issueCount, 'issues')
}
assert.equal(seen.size,4)
if (dirs.length) console.log(JSON.stringify(runs,null,2))
