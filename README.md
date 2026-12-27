# Alfred Emoji Search

[Русский](README.ru.md) | English

An [Alfred](https://www.alfredapp.com/) workflow for searching emoji in Russian and English and copying them to the clipboard.

## Features

- Search by Russian and English names and keywords.
- Case-insensitive queries, `ё` -> `е` normalization, and simple word forms (`сердце` / `сердца`, `кота`, `ёлка` / `елка`).
- 1907 emoji supported by the Apple Color Emoji system font on current macOS.
- Skin tone support for emoji that provide skin tone modifiers.
- Random emoji and browsing emoji by category.
- A detailed emoji card with name, shortcode, codepoint, HTML entity, and category.
- Three trigger keywords: `emoji`, `em`, and `emj`.

## Installation

1. Download `alfred-emoji.alfredworkflow` from [Releases](https://github.com/kirillrybin/alfred-emoji/releases/latest).
2. Open it and Alfred will offer to import the workflow.

## Usage

```
emoji [query]   # main keyword
em [query]      # short alias
emj [query]     # short alias
```

| Action | Keys |
|---|---|
| Copy the selected emoji symbol | `Return` (↵) |
| Copy the code like `:rofl:` | `Option + Return` (⌥↵) |
| Paste the symbol into the frontmost app | `Command + Return` (⌘↵) |
| Copy the codepoint like `U+1F923` | `Control + Return` (⌃↵) |
| Copy the symbol without the selected skin tone | `Shift + Return` (⇧↵) |
| Show the emoji card | `Fn + Return` |

### Skin tone

The skin tone is selected in the workflow settings (the "Configure Workflow..." button in Alfred) and is applied to emoji that support skin tone modifiers.

### Random emoji and categories

```
emoji random             # a random emoji from all emoji
emoji рандом кот         # a random emoji from the "кот" search results
emoji случайный еда      # a random emoji from the "Еда и напитки" category
emoji группа еда         # all emoji in the "Еда и напитки" category
emoji group food         # the same in English
```

`random`, `рандом`, and `случайный` are recognised as the first word of the query. They accept either a category (`emoji рандом флаги`) or a regular search query (`emoji random кот`).

Available categories and aliases:

- `смайлы`, `эмоции`, `smileys` - Smileys & Emotion
- `люди`, `тело`, `people`, `body` - People & Body
- `животные`, `природа`, `animals`, `nature` - Animals & Nature
- `еда`, `напитки`, `food`, `drink` - Food & Drink
- `путешествия`, `места`, `транспорт`, `travel`, `places` - Travel & Places
- `занятия`, `активности`, `спорт`, `activities`, `sport` - Activities
- `предметы`, `объекты`, `objects` - Objects
- `символы`, `знаки`, `symbols` - Symbols
- `флаги`, `страны`, `flags`, `countries` - Flags

The card shown by `Fn + Return` displays the emoji with the selected skin tone, its Russian and English names, shortcode, codepoint, HTML entity, category, Unicode version, and skin tone support.

## Build

The workflow does not require a build to run: `emoji.js`, `emoji-data.json`, `info.plist`, `icon.png`, and the `icons/` directory are ready-to-use Alfred files.

Packaging and checks require Node.js and the system `zip` and `plutil` tools:

```
npm test        # automated tests via the Node.js test runner
npm run build   # dist/alfred-emoji.alfredworkflow
npm run bench   # startup timing benchmark
```

## Credits

Based on [alfred-emoji](https://github.com/jsumners/alfred-emoji) by James Sumners.

## License

[MIT](LICENSE) © kiriyo
