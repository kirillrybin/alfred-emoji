var run;
/******/ (() => { // webpackBootstrap
/******/ 	var __webpack_modules__ = ([
/* 0 */
/***/ ((module, __unused_webpack_exports, __webpack_require__) => {

"use strict";
/* eslint-disable no-undef */


const search = __webpack_require__(1)
const { getRandomSkinTone } = __webpack_require__(3)
const pasteByDefault = getenv('snippetapp')
const skinTone = getSkinTone()

function getenv (name) {
  if (typeof $ === 'undefined') return process.env[name]

  ObjC.import('stdlib')
  try {
    return $.getenv(name)
  } catch (e) {
    return null
  }
}

function getSkinTone () {
  const skinTone = getenv('skin_tone')

  if (skinTone === 'random') {
    return getRandomSkinTone()
  }

  return skinTone
}

// JXA: JavaScript for Automation Interface (`osascript -l JavaScript`)
// Note: In JXA, console.log writes to stderr instead of stdout
function run (argv) {
  if (argv[0] === '--card') {
    console.log(search.card(argv[1], skinTone))
    return
  }

  const query = argv[0]
  const found = search(query, skinTone, pasteByDefault)
  console.log(JSON.stringify(found))
}

module.exports = run

// Node.js Testing Interface
// IMPORTANT: keep this commented out unless manually testing
// run(process.argv.slice(2))


/***/ }),
/* 1 */
/***/ ((module, __unused_webpack_exports, __webpack_require__) => {

"use strict";


const emojiData = __webpack_require__(2)
const {
  keywords: emojiKeywords,
  emoji: emojiInfo,
  orderedEmoji,
  emojiComponents
} = emojiData
const searchTerms = Object.keys(emojiKeywords)

// compatability layer:
const modifiers = [
  emojiComponents.light_skin_tone,
  emojiComponents.medium_light_skin_tone,
  emojiComponents.medium_skin_tone,
  emojiComponents.medium_dark_skin_tone,
  emojiComponents.dark_skin_tone
]

let skinTone
let modifier

const translations = {
  en: {
    copy: { verb: 'Copy', preposition: 'to clipboard' },
    paste: { verb: 'Paste', preposition: 'as snippet' }
  },
  ru: {
    copy: { verb: 'Скопировать', preposition: 'в буфер обмена' },
    paste: { verb: 'Вставить', preposition: 'как сниппет' }
  }
}

let language = 'en'
let verb = 'Copy'
let preposition = 'to clipboard'

const normalizeTerm = (term) => term.toLowerCase().replace(/ё/g, 'е')

const isRussian = (text) => /[а-яё]/i.test(text || '')

const russianNames = new Set(
  Object.values(emojiInfo)
    .map(info => info.ru_name)
    .filter(Boolean)
    .map(name => normalizeTerm(name).trim())
)

const setLanguage = (query, pasteByDefault) => {
  const text = query || ''
  const useRussian = isRussian(text) || russianNames.has(normalizeTerm(text).trim())
  language = useRussian ? 'ru' : 'en'
  const words = translations[language][pasteByDefault ? 'paste' : 'copy']
  verb = words.verb
  preposition = words.preposition
}

// Simple Russian suffix stripping to make inflected queries (e.g. "сердца",
// "кота", "красивая") find emoji tagged with their base form.
const russianEndings = [
  'иями', 'ями', 'ами', 'ого', 'его', 'ому', 'ему', 'ыми', 'ими',
  'ых', 'их', 'ах', 'ях', 'ою', 'ею', 'ую', 'юю', 'ая', 'яя',
  'ое', 'ее', 'ый', 'ий', 'ой', 'ей', 'ом', 'ем', 'ам', 'ям',
  'ов', 'ев', 'ия', 'ие', 'ии', 'ию', 'ью', 'ья', 'ье', 'ьи',
  'ешь', 'ишь', 'ете', 'ите', 'ать', 'ять', 'еть', 'ить', 'оть',
  'уть', 'ыть', 'ть', 'ет', 'ут', 'ют', 'ит', 'ат', 'ят',
  'а', 'я', 'о', 'е', 'ы', 'и', 'у', 'ю', 'ь', 'й'
]

const stemRussianWord = (word) => {
  if (!/^[а-я-]+$/.test(word)) return word
  for (const ending of russianEndings) {
    if (word.endsWith(ending) && word.length - ending.length >= 3) {
      return word.slice(0, -ending.length)
    }
  }
  return word
}

// Categories from emoji-data.json. Aliases are matched after normalizeTerm,
// so "ё" -> "е" and case differences are handled automatically.
const groups = {
  'Smileys & Emotion': {
    ru: 'Смайлы и эмоции',
    aliases: ['смайлы', 'смайлики', 'эмоции', 'smileys', 'smiley', 'smile', 'emotions', 'emotion']
  },
  'People & Body': {
    ru: 'Люди и тело',
    aliases: ['люди', 'тело', 'people', 'person', 'body']
  },
  'Animals & Nature': {
    ru: 'Животные и природа',
    aliases: ['животные', 'природа', 'animals', 'animal', 'nature']
  },
  'Food & Drink': {
    ru: 'Еда и напитки',
    aliases: ['еда', 'еды', 'напитки', 'food', 'drink', 'drinks', 'food & drink']
  },
  'Travel & Places': {
    ru: 'Путешествия и места',
    aliases: ['путешествия', 'места', 'транспорт', 'travel', 'places', 'place']
  },
  Activities: {
    ru: 'Занятия',
    aliases: ['занятия', 'активности', 'спорт', 'activities', 'activity', 'sport']
  },
  Objects: {
    ru: 'Предметы',
    aliases: ['предметы', 'объекты', 'objects', 'object']
  },
  Symbols: {
    ru: 'Символы',
    aliases: ['символы', 'знаки', 'symbols', 'symbol', 'signs']
  },
  Flags: {
    ru: 'Флаги',
    aliases: ['флаги', 'страны', 'flags', 'flag', 'countries']
  }
}

const groupByName = new Map()
for (const [group, info] of Object.entries(groups)) {
  groupByName.set(normalizeTerm(group), group)
  groupByName.set(normalizeTerm(info.ru), group)
  for (const alias of info.aliases) groupByName.set(normalizeTerm(alias), group)
}

const resolveGroup = (text) => groupByName.get(normalizeTerm((text || '').trim())) || null

const emojisInGroup = (group) => orderedEmoji.filter(char => {
  return emojiInfo[char] !== undefined && emojiInfo[char].group === group
})

const groupTitle = (group, lang) => {
  return lang === 'ru' && groups[group] ? groups[group].ru : group
}

const groupCommands = new Set(['group', 'category', 'группа', 'категория'])
const randomCommands = new Set(['random', 'рандом', 'случайный', 'случайная', 'случайное', 'случайные'])

const setSkinToneModifier = (tone) => {
  skinTone = tone
  modifier = skinTone ? modifiers[skinTone] : null
}

const addModifier = (emoji, char, modifier) => {
  if (!modifier || !emoji.skin_tone_support) return char

  /*
  * There are some emojis categorized as a sequence of emojis
  * Emoji ZWJ Sequence is a combination of multiple emojis which display as a single emoji
  * on supported platforms. These sequences are joined with a Zero Width Joiner character.
  *
  * https://emojipedia.org/emoji-zwj-sequence/
  */

  const zwj = '\u200D'
  const withTone = (part) => part.replace(/\uFE0F/g, '') + modifier
  if (!char.includes(zwj)) return withTone(char)

  return char.split(zwj).map(part => {
    const partInfo = emojiInfo[part]
    if (partInfo && partInfo.skin_tone_support && partInfo.slug !== 'handshake') {
      return withTone(part)
    }
    return part
  }).join(zwj)
}

const getIconName = (emoji) => {
  if (emoji.skin_tone_support && skinTone && skinTone >= 0 && skinTone < 5) {
    return `${emoji.slug}_${skinTone}`
  }
  return emoji.slug
}

const alfredItem = (emojiDetails, emojiSymbol) => {
  if (emojiDetails === undefined) {
    // Can happen when `char` references an emoji the system does not
    // recognize. This happens with newer Unicode data sets being used on
    // older macOS releases.
    return
  }
  const modifiedEmoji = addModifier(emojiDetails, emojiSymbol, modifier)
  const icon = getIconName(emojiDetails)
  const name = language === 'ru' && emojiDetails.ru_name
    ? emojiDetails.ru_name
    : emojiDetails.name
  return {
    uid: name,
    title: name,
    subtitle: `${verb} "${modifiedEmoji}" (${name}) ${preposition}`,
    arg: modifiedEmoji,
    autocomplete: name,
    icon: { path: `./icons/${icon}.png` },
    mods: {
      // copy a code for the emoji, e.g. :thumbs_down:
      alt: {
        subtitle: `${verb} ":${emojiDetails.slug}:" (${emojiSymbol}) ${preposition}`,
        arg: `:${emojiDetails.slug}:`,
        icon: { path: `./icons/${emojiDetails.slug}.png` }
      },
      // copy the default symbol for the emoji, without skin tones
      shift: {
        subtitle: `${verb} "${emojiSymbol}" (${name}) ${preposition}`,
        arg: emojiSymbol,
        icon: { path: `./icons/${emojiDetails.slug}.png` }
      },
      // copy the codepoint for the emoji
      ctrl: {
        subtitle: `${verb} "U+${emojiDetails.codepoint}" (${emojiSymbol}) ${preposition}`,
        arg: `U+${emojiDetails.codepoint}`,
        icon: { path: `./icons/${emojiDetails.slug}.png` }
      },
      // show a detailed card in Alfred's Text View
      fn: {
        subtitle: `${language === 'ru' ? 'Показать карточку' : 'Show card'} "${emojiSymbol}"`,
        arg: `card:${emojiSymbol}`,
        icon: { path: `./icons/${emojiDetails.slug}.png` }
      }
    }
  }
}

const alfredItems = (chars) => {
  const items = []
  for (const char of chars) {
    const item = alfredItem(emojiInfo[char], char)
    if (item == null) {
      // If the host system being used to build the workflow has emoji
      // available that emojilib hasn't incorporated yet, then we will hit
      // this path. For example, as of 2025-02-14 Unicode 16.0 defines an
      // emoji "face with bags under eyes" (0x01fae9) that is not present
      // in the emojilib data. If we add `null` to the search results list,
      // Alfred will not understand what to do with that result and will not
      // display any search results for the set that includes the `null` value.
      // Therefore, we have to omit it.
      /*
      const hex = [...char].map(c => c.codePointAt(0).toString(16)).join('')
      console.log(`${char} (${hex}) is missing`)
      */
      continue
    }
    items.push(item)
  }
  return { items }
}

const all = () => alfredItems(orderedEmoji)

const normalizedSearchTerms = searchTerms.map(searchTerm => {
  const normalized = normalizeTerm(searchTerm)
  return [
    searchTerm,
    normalized,
    normalized.split(/[^0-9a-zа-я]+/).filter(Boolean)
  ]
})

const matches = (terms) => {
  const result = []
  const addMatches = (predicate) => {
    normalizedSearchTerms.forEach(([searchTerm, normalizedTerm]) => {
      if (predicate(normalizedTerm)) {
        Array.prototype.push.apply(result, emojiKeywords[searchTerm])
      }
    })
  }
  if (language !== 'ru') {
    for (const rawTerm of terms) {
      const term = normalizeTerm(rawTerm)
      if (!term) continue
      addMatches(normalizedTerm => normalizedTerm.includes(term))
    }
    return new Set(result)
  }

  // Russian queries are ranked: exact word matches first, then word prefixes,
  // then inflected forms matched via the stem. Emoji matching more query words
  // are shown before emoji matching fewer words.
  const scores = new Map()
  const order = new Map()
  let nextOrder = 0

  for (const rawTerm of terms) {
    const term = normalizeTerm(rawTerm)
    if (!term) continue
    const termScores = new Map()
    const setTermScore = (emoji, score) => {
      if (!termScores.has(emoji) || score > termScores.get(emoji)) {
        termScores.set(emoji, score)
      }
    }

    if (/^[0-9a-zа-я-]+$/.test(term)) {
      const cyrillic = isRussian(term)
      const stem = cyrillic ? stemRussianWord(term) : term
      const useStem = cyrillic && stem !== term && stem.length >= 3
      normalizedSearchTerms.forEach(([searchTerm, normalizedTerm, words]) => {
        let best = 0
        for (const word of words) {
          if (word === term) {
            best = 3
            break
          }
          if (word.startsWith(term)) best = 2
        }
        if (best === 0 && term.includes('-') && normalizedTerm.includes(term)) {
          best = 3
        }
        if (best === 0 && useStem && words.some(word => word.startsWith(stem))) {
          best = 1
        }
        if (best > 0) {
          emojiKeywords[searchTerm].forEach(emoji => setTermScore(emoji, best))
        }
      })
    } else {
      normalizedSearchTerms.forEach(([searchTerm, normalizedTerm]) => {
        if (normalizedTerm.includes(term)) {
          emojiKeywords[searchTerm].forEach(emoji => setTermScore(emoji, 2))
        }
      })
    }

    for (const [emoji, score] of termScores) {
      if (!scores.has(emoji)) {
        scores.set(emoji, 0)
        order.set(emoji, nextOrder++)
      }
      scores.set(emoji, scores.get(emoji) + score)
    }
  }

  return new Set([...scores.keys()].sort((a, b) => {
    return (scores.get(b) - scores.get(a)) || (order.get(a) - order.get(b))
  }))
}

// :thumbs up: => ['thumbs', 'up']
const parse = query => query.replace(/[:]/g, '').split(/\s+/).filter(Boolean)

const categoryHint = () => {
  const names = Object.keys(groups).map(group => groupTitle(group, language))
  return {
    valid: false,
    title: language === 'ru' ? 'Категория не найдена' : 'Category not found',
    subtitle: `${language === 'ru' ? 'Доступные категории' : 'Available categories'}: ${names.join(', ')}`,
    icon: { path: './icon.png' }
  }
}

// Picks a single random emoji from all emoji, from a category, or from the
// regular search results for the remaining query tokens.
const randomEmoji = (restTokens) => {
  let candidates
  let tokens = restTokens
  if (tokens.length === 0) {
    candidates = orderedEmoji
  } else {
    if (groupCommands.has(normalizeTerm(tokens[0]))) tokens = tokens.slice(1)
    const group = resolveGroup(tokens.join(' '))
    candidates = group ? emojisInGroup(group) : [...matches(parse(tokens.join(' ')))]
  }
  if (candidates.length === 0) return { items: [] }
  const picked = candidates[Math.floor(Math.random() * candidates.length)]
  return alfredItems([picked])
}

const skinToneNames = ['светлый', 'средне-светлый', 'средний', 'средне-тёмный', 'тёмный']

const buildCard = (arg, tone) => {
  const marker = 'card:'
  let text = typeof arg === 'string' ? arg : ''
  if (text.startsWith(marker)) text = text.slice(marker.length)

  let symbol = text
  let emojiDetails = emojiInfo[symbol]
  if (!emojiDetails) {
    const normalized = symbol.replace(/\uFE0F/g, '')
    for (const char of orderedEmoji) {
      if (char.replace(/\uFE0F/g, '') === normalized) {
        symbol = char
        emojiDetails = emojiInfo[char]
        break
      }
    }
  }
  if (!emojiDetails) {
    return `# ${text}\n\nЭмодзи не найден.`
  }

  setSkinToneModifier(tone)
  const displayEmoji = addModifier(emojiDetails, symbol, modifier)
  const toneNumber = Number(tone)
  const hasTone = tone !== '' && tone !== null && tone !== undefined &&
    !Number.isNaN(toneNumber) && toneNumber >= 0 && toneNumber < modifiers.length

  const lines = [
    `# ${displayEmoji}`,
    '',
    `**Название:** ${emojiDetails.ru_name || emojiDetails.name}`,
    `**English:** ${emojiDetails.name}`,
    `**Shortcode:** \`:${emojiDetails.slug}:\``,
    `**Codepoint:** \`U+${emojiDetails.codepoint}\``,
    `**HTML:** \`&#x${emojiDetails.codepoint};\``,
    `**Категория:** ${groupTitle(emojiDetails.group, 'ru')}`,
    `**Версия Unicode:** ${emojiDetails.unicode_version}`
  ]

  if (emojiDetails.skin_tone_support) {
    const selected = hasTone ? ` (выбран: ${skinToneNames[toneNumber]})` : ''
    lines.push(`**Тон кожи:** поддерживается${selected}`)
  } else {
    lines.push('**Тон кожи:** не поддерживается')
  }

  return lines.join('\n')
}

module.exports = function search (query, skinTone, pasteByDefault = false) {
  setLanguage(query, pasteByDefault)

  setSkinToneModifier(skinTone)

  const rawQuery = (query || '').trim()
  if (!rawQuery) return all()

  const tokens = rawQuery.split(/\s+/).filter(Boolean)
  const firstWord = normalizeTerm(tokens[0])

  if (randomCommands.has(firstWord)) {
    return randomEmoji(tokens.slice(1))
  }

  if (groupCommands.has(firstWord)) {
    const group = resolveGroup(tokens.slice(1).join(' '))
    if (!group) return { items: [categoryHint()] }
    return alfredItems(emojisInGroup(group))
  }

  const terms = parse(query)

  return alfredItems(matches(terms))
}

module.exports.card = buildCard
module.exports.internals = {
  alfredItem
}


/***/ }),
/* 2 */
/***/ ((module) => {

"use strict";

// Data lives in emoji-data.json so JXA does not have to compile and parse a
// ~1 MB JavaScript string literal on every invocation.
const loadEmojiData = () => {
  if (typeof $ !== 'undefined') {
    ObjC.import('Foundation')
    const raw = $.NSString.stringWithContentsOfFileEncodingError('emoji-data.json', $.NSUTF8StringEncoding, null)
    if (!raw) throw new Error('Cannot read emoji-data.json')
    return JSON.parse(raw.js)
  }
  const fs = require('fs')
  const path = require('path')
  return JSON.parse(fs.readFileSync(path.join(__dirname, 'emoji-data.json'), 'utf8'))
}

module.exports = loadEmojiData()

/***/ }),
/* 3 */
/***/ ((module) => {

const NUM_SKIN_TONES = 5

module.exports = {
  NUM_SKIN_TONES,
  getRandomSkinTone () {
    return Math.round(Math.random() * (NUM_SKIN_TONES - 1))
  }
}


/***/ })
/******/ 	]);
/************************************************************************/
/******/ 	// The module cache
/******/ 	var __webpack_module_cache__ = {};
/******/ 	
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		var cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = __webpack_module_cache__[moduleId] = {
/******/ 			// no module.id needed
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/ 	
/******/ 		// Execute the module function
/******/ 		__webpack_modules__[moduleId](module, module.exports, __webpack_require__);
/******/ 	
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/ 	
/************************************************************************/
/******/ 	
/******/ 	// startup
/******/ 	// Load entry module and return exports
/******/ 	// This entry module is referenced by other modules so it can't be inlined
/******/ 	var __webpack_exports__ = __webpack_require__(0);
/******/ 	run = __webpack_exports__;
/******/ 	
/******/ })()
;