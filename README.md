# KaalChakra for rabbit r1

**Planner · Journal · Life** — KaalChakra 1.6.0 for Android, rebuilt as an r1 creation (240×282 screen, scroll wheel, side button).
Vrishali Labs · support@vrishalilabs.com

## Same data as the phone
- Same key → text storage and the same keys as the Android app (`core/Keys.kt`), so nothing is converted.
- Same backup file (`KAALCHAKRA-BACKUP 1`, also Rojana Planner backups). A phone backup imports as-is, and an r1 export imports back on the phone.
- Panchang and festivals are a line-for-line port of `Panchang.kt` and `HolidayCalendar.kt`.

## Pages
Cover (wheel of the year, sankalp, motto) · Index · Year · Quarter · Month (date boxes, festivals) · Week ·
Day — 1 Plan (intention, linked to-dos, schedule, calls & errands, notes), 2 Focus (priority matrix, shopping, 13 decision models
including the weighted matrix), 3 Life (challenges, habits, exercise, reading, water, sleep, steps, mood, energy, meals, expenses,
self-care), 4 Reflect (gratitude, best thing, learned, log, top 3 for tomorrow, more notes, journal) ·
Week plan (to-do, meals, gym, budget, travel, calls, shopping) · Festivals & Tithi · Challenges · Summaries · Notes Index (105) ·
Journal · Search · Settings (16 themes, writing font and size, habits, water goal, currency, hours, panchang, years, backup).

Not on the r1 (they stay on the phone): Google Calendar/Tasks/Drive sync, app lock, Wear OS watch sync, voice assistant.
Text formatting made on the phone is kept in the data but shown as plain text; editing a box removes that box's formatting.

## Controls
Tap to tick and to write · scroll wheel: scroll · side button: today (or close the keyboard / a dialog) · hold the side button: back ·
swipe ← / →: previous / next page · ↩ ‹ › ◉ ☰ in the top bar: back, previous, next, today, menu.

## Files
`index.html` · `style.css` · `panchang.js` (sun/moon, tithi, festivals) · `core.js` (storage, calendar, checklists, summaries,
decisions, week planner, search, backup) · `app.js` (screens) · `icon.png` · `qr.html` (install QR) · `tests/`

## Install
Host this folder on HTTPS (GitHub Pages), open `qr.html` there and scan the code with the r1.

## Your phone data (locked)
`kaalchakra-backup.lock` on the site is your phone backup locked with a passphrase (AES-256-GCM, PBKDF2-SHA256 600,000 rounds),
so it is unreadable without the passphrase. On the r1: ☰ → Settings → **Import phone backup** → type the passphrase.
To lock a newer backup: `node tools/lock_backup.js KaalChakra-backup.txt "<passphrase>"`, then replace `kaalchakra-backup.lock`.
The plain backup stays on your PC only (`*backup*.txt` is never committed).

## Import your phone data
Phone: KaalChakra → Settings → Backup → Export. Then on the r1: ☰ → Settings → **Import from link…** (any https link to the file),
or name it `kaalchakra-backup.txt`, put it next to `index.html` on the host and use **Import phone backup**. Importing replaces
everything on the r1. Your backup holds your journal — don't leave it on a public site after importing.

## Tests (node)
`node tests/panchang_test.js` — Meeus examples, Diwali/Holi/Adhik checks, 48 of 49 Government of India holiday dates (same as Android).
`node tests/core_test.js` — calendar, periods, linked to-dos, backup escaping, weighted matrix, budget, search.
`tests/summary_parity.js` — compares summaries, budget and search with the Kotlin code on a backup made by the Android code.
Verified during the build: every day's tithi, end time, month, Vikram Samvat, sunrise/sunset and every festival for 2026–2030
are identical to the Android app; a backup made by the Android app re-exports byte for byte.
