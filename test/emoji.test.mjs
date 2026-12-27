import { spawnSync } from 'node:child_process'
import assert from 'node:assert/strict'
import path from 'node:path'
import test from 'node:test'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

// JXA's console.log writes to stderr, and the workflow redirects 2>&1.
const runRaw = (args, env = {}) => {
  const result = spawnSync('/usr/bin/osascript', ['-l', 'JavaScript', path.join(root, 'emoji.js'), ...args], {
    cwd: root,
    encoding: 'utf8',
    env: { ...process.env, skin_tone: '', snippetapp: '', ...env }
  })
  if (result.status !== 0) throw new Error(result.stderr || `osascript exited with ${result.status}`)
  return `${result.stdout}${result.stderr}`
}

const run = (args, env = {}) => JSON.parse(runRaw(args, env))

test('Russian search handles word forms and ё -> е', () => {
  const heart = run(['сердце']).items
  const hearts = run(['сердца']).items
  assert.ok(heart.some(item => item.arg === '❤️'))
  assert.ok(hearts.some(item => item.arg === '❤️'))
  assert.ok(heart.some(item => /[а-яё]/i.test(item.title)))

  const withYo = run(['ёлка']).items.map(item => item.arg)
  const withoutYo = run(['елка']).items.map(item => item.arg)
  assert.deepEqual(withYo, withoutYo)
  assert.ok(withYo.includes('🎄'))
})

test('English search and shortcode queries return rofl', () => {
  for (const query of ['rofl', ':rofl:']) {
    const items = run([query]).items
    assert.equal(items.length, 1)
    assert.equal(items[0].arg, '🤣')
    assert.equal(items[0].title, 'rolling on the floor laughing')
  }
})

test('modifier actions expose shortcode, codepoint, base symbol and card marker', () => {
  const item = run(['rofl']).items[0]
  assert.equal(item.mods.alt.arg, ':rolling_on_the_floor_laughing:')
  assert.equal(item.mods.ctrl.arg, 'U+1F923')
  assert.equal(item.mods.shift.arg, '🤣')
  assert.equal(item.mods.fn.arg, 'card:🤣')
})

test('skin tone modifies the symbol, icon and card', () => {
  const item = run(['thumbs up'], { skin_tone: '0' }).items[0]
  assert.equal(item.arg, '👍🏻')
  assert.equal(item.icon.path, './icons/thumbs_up_0.png')
  assert.equal(item.mods.alt.arg, ':thumbs_up:')
  assert.equal(item.mods.ctrl.arg, 'U+1F44D')
  assert.equal(item.mods.shift.arg, '👍')
  assert.equal(item.mods.fn.arg, 'card:👍')
})

test('random commands return exactly one emoji', () => {
  for (const query of ['random', 'рандом', 'случайный']) {
    const items = run([query]).items
    assert.equal(items.length, 1)
    assert.ok(items[0].arg)
    assert.ok(items[0].icon.path.startsWith('./icons/'))
  }
})

test('random accepts a search query or a category', () => {
  const cats = new Set(run(['кот']).items.map(item => item.arg))
  for (let i = 0; i < 5; i++) {
    const item = run(['random кот']).items
    assert.equal(item.length, 1)
    assert.ok(cats.has(item[0].arg))
  }

  const food = new Set(run(['group food']).items.map(item => item.arg))
  for (let i = 0; i < 5; i++) {
    const item = run(['рандом еда']).items
    assert.equal(item.length, 1)
    assert.ok(food.has(item[0].arg))
  }
})

test('category listing returns all emoji in the category', () => {
  const food = run(['group food']).items
  assert.equal(food.length, 131)
  assert.equal(food[0].title, 'grapes')
  assert.ok(food.some(item => item.arg === '🍕'))
  assert.ok(!food.some(item => item.arg === '😀'))

  const foodRu = run(['группа еда']).items
  assert.equal(foodRu.length, 131)
  assert.equal(foodRu[0].title, 'виноград')
  assert.ok(foodRu.every(item => /[а-яё]/i.test(item.title)))
})

test('unknown category returns a non-actionable hint', () => {
  const ru = run(['группа неизвестно']).items
  assert.equal(ru.length, 1)
  assert.equal(ru[0].valid, false)
  assert.equal(ru[0].title, 'Категория не найдена')
  assert.match(ru[0].subtitle, /Флаги/)

  const en = run(['group unknown']).items
  assert.equal(en[0].valid, false)
  assert.equal(en[0].title, 'Category not found')
  assert.match(en[0].subtitle, /Flags/)
})

test('card mode renders a detailed markdown card', () => {
  const card = runRaw(['--card', 'card:🤣'])
  assert.match(card, /^# 🤣/m)
  assert.match(card, /\*\*Название:\*\* катается со смеху/)
  assert.match(card, /\*\*English:\*\* rolling on the floor laughing/)
  assert.match(card, /\*\*Shortcode:\*\* `:rolling_on_the_floor_laughing:`/)
  assert.match(card, /\*\*Codepoint:\*\* `U\+1F923`/)
  assert.match(card, /\*\*HTML:\*\* `&#x1F923;`/)
  assert.match(card, /\*\*Категория:\*\* Смайлы и эмоции/)
  assert.match(card, /\*\*Тон кожи:\*\* не поддерживается/)

  const toned = runRaw(['--card', 'card:👍'], { skin_tone: '0' })
  assert.match(toned, /^# 👍🏻/m)
  assert.match(toned, /Тон кожи:\*\* поддерживается \(выбран: светлый\)/)
})
