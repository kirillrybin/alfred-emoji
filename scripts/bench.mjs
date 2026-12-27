#!/usr/bin/env node
import { spawnSync } from 'node:child_process'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const queries = ['кот', 'cat', '']
const runs = 7
const env = { ...process.env, skin_tone: '', snippetapp: '' }

const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2
}

console.log(`osascript startup benchmark, ${runs} runs per query`)

for (const query of queries) {
  const timings = []
  for (let i = 0; i < runs; i++) {
    const started = process.hrtime.bigint()
    const result = spawnSync('/usr/bin/osascript', ['-l', 'JavaScript', 'emoji.js', query], {
      cwd: root,
      env,
      stdio: 'ignore'
    })
    if (result.status !== 0) throw new Error(`osascript failed for query "${query}"`)
    timings.push(Number(process.hrtime.bigint() - started) / 1e6)
  }
  const average = timings.reduce((sum, value) => sum + value, 0) / timings.length
  console.log(`${JSON.stringify(query).padEnd(8)} median ${median(timings).toFixed(1)} ms, average ${average.toFixed(1)} ms`)
}
