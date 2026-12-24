# slugify - Spec
Status: approved

## Goal
A `slugify(text)` helper that turns a title into a URL slug.

## Non-goals
- Transliteration of non-Latin letters.
- Length limits.

## Acceptance criteria
- AC-1 The `slugify` helper shall return the text in lower case.
- AC-2 When the text contains runs of characters other than a-z and 0-9, `slugify` shall replace each run with one "-".
- AC-3 The `slugify` helper shall not return a leading or trailing "-".

## Verification hints
- `slugify('Hello, World!')` is `'hello-world'`.
- `slugify('  A  b ')` is `'a-b'`.
