import { assess, brokenScene } from '../../p2/gate.ts'
import { readFileSync } from 'node:fs'
const target = process.argv[2]
if (!['cli','desktop','baseline'].includes(target)) throw Error('expected cli, desktop or baseline')
const state = target === 'baseline' ? {scene:brokenScene(), logs:[]} :
  JSON.parse(readFileSync(new URL('../'+target+'-villa.json',import.meta.url),'utf8'))
const report = assess(state.scene)
console.log(JSON.stringify({target, actions:state.logs.map(x=>x.op).reverse(), ...report}))
if (!report.ok) process.exitCode = 1
