#!/usr/bin/env node
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const infoPlist = path.join(root, 'info.plist')

execFileSync('plutil', ['-lint', infoPlist], { stdio: 'inherit' })

const files = [
  'info.plist',
  'emoji.js',
  'emoji-data.json',
  'icon.png',
  'icons',
  'README.md',
  'README.ru.md',
  'CHANGELOG.md',
  'LICENSE'
]

for (const file of files) {
  if (!fs.existsSync(path.join(root, file))) {
    throw new Error(`Missing file: ${file}`)
  }
}

const distDir = path.join(root, 'dist')
fs.mkdirSync(distDir, { recursive: true })
const output = path.join(distDir, 'alfred-emoji.alfredworkflow')
fs.rmSync(output, { force: true })

execFileSync(
  'zip',
  ['-r', '-q', '-X', output, ...files, '-x', '*.DS_Store', '*/.DS_Store'],
  { cwd: root, stdio: 'inherit' }
)

const size = fs.statSync(output).size
console.log(`Built ${path.relative(root, output)} (${Math.round(size / 1024)} KB)`)
