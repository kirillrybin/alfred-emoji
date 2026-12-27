# Alfred Emoji Search

[Русский](README.ru.md) | English

An [Alfred](https://www.alfredapp.com/) workflow for searching emoji in Russian and English and copying them to the clipboard.

## Features

- Search by Russian and English names and keywords.
- Case-insensitive queries, `ё` -> `е` normalization, and simple word forms (`сердце` / `сердца`, `кота`, `ёлка` / `елка`).
- 1907 emoji supported by the Apple Color Emoji system font on current macOS.
- Skin tone support for emoji that provide skin tone modifiers.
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

### Skin tone

The skin tone is selected in the workflow settings (the "Configure Workflow..." button in Alfred) and is applied to emoji that support skin tone modifiers.

## Build

The workflow does not require a build: `emoji.js`, `info.plist`, `icon.png`, and the `icons/` directory are ready-to-use Alfred files.

## Credits

Based on [alfred-emoji](https://github.com/jsumners/alfred-emoji) by James Sumners.

## License

[MIT](LICENSE) © kiriyo
