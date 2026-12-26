# Test map

Made by `python3 tests/run_all.py --map`; do not edit.

- Only what a change touched: `python3 tests/run_all.py --touched` (add `--list` to see it without running).
- One page: `python3 tests/run_all.py --page mushaf`.

## Pages → tests

```mermaid
mindmap
  root((Quran Tajweed Reader))
    Quran
      quran-list
        11 tests
      ayah
        20 tests
      full-surah
        14 tests
      mushaf
        9 tests
      quran-search
        4 tests
      khatm
        3 tests
      hifz-plan
        4 tests
      tajweed-checker
        4 tests
      collections
        7 tests
      audio
        13 tests
    Hadith and duas
      hadith
        49 tests
      hadith-search
        5 tests
      dua
        11 tests
      bookmarks
        3 tests
    Prayer
      namaz
        9 tests
      attendance
        11 tests
      reminders
        3 tests
      mosque-finder
        6 tests
      jamaat-times
        1 tests
      qibla
        3 tests
      tasbih
        4 tests
    Year
      calendars
        5 tests
      zakat
        5 tests
    App
      home
        31 tests
      settings
        21 tests
      storage
        10 tests
      offline-backup
        5 tests
      routes
        20 tests
```

| Page (`--page`) | Tests |
|---|---|
| home | t38 t47 t61 t65 t66 t67 t68 t69 t90 t91 t92 t100 t107 t109 t112 t114 t115 t117 t119 t120 t121 t124 t126 t127 t128 t131 t132 t133 t134 t137 t138 |
| quran-list | t103 t104 t105 t109 t113 t120 t128 t131 t132 t134 t135 |
| ayah | t102 t103 t104 t109 t110 t113 t114 t118 t119 t120 t121 t123 t124 t125 t126 t127 t131 t132 t135 t137 |
| full-surah | t102 t103 t104 t110 t111 t114 t118 t120 t123 t124 t125 t126 t127 t135 |
| mushaf | t109 t110 t118 t120 t124 t125 t126 t127 t135 |
| tajweed-checker | t118 t121 t123 t128 |
| hadith | t46 t48 t49 t50 t51 t52 t53 t54 t55 t56 t57 t58 t60 t61 t62 t63 t64 t65 t66 t67 t68 t72 t73 t74 t75 t76 t77 t78 t79 t80 t81 t83 t84 t85 t86 t95 t96 t97 t98 t99 t101 t106 t119 t121 t130 t131 t132 t135 t136 |
| hadith-search | t106 t107 t113 t121 t133 |
| quran-search | t107 t113 t118 t121 |
| dua | t38 t72 t108 t112 t120 t123 t128 t131 t132 t136 t137 |
| namaz | t38 t100 t112 t119 t128 t131 t132 t133 t137 |
| attendance | t38 t100 t112 t119 t128 t131 t132 t133 t134 t135 t137 |
| mosque-finder | t115 t117 t119 t131 t133 t135 |
| jamaat-times | t117 |
| collections | t103 t104 t105 t107 t120 t127 t135 |
| bookmarks | t108 t110 t135 |
| tasbih | t38 t111 t112 t131 |
| calendars | t119 t128 t131 t132 t135 |
| zakat | t109 t131 t132 t133 t138 |
| qibla | t115 t131 t134 |
| storage | t107 t115 t117 t119 t121 t126 t127 t128 t131 t133 |
| khatm | t126 t128 t131 |
| hifz-plan | t128 t131 t133 t135 |
| audio | t102 t103 t104 t105 t110 t111 t113 t114 t118 t119 t120 t127 t131 |
| settings | t102 t103 t105 t107 t110 t111 t112 t113 t115 t117 t118 t121 t124 t126 t127 t128 t130 t133 t134 t135 t137 |
| offline-backup | t69 t107 t117 t127 t134 |
| reminders | t107 t133 t137 |
| routes | t38 t73 t76 t77 t78 t79 t87 t107 t113 t115 t117 t126 t128 t131 t132 t133 t135 t136 t137 t138 |

## Code → tests

Tests that use at least one function of the file beyond what every page runs at start-up.

| File | Tests |
|---|---|
| `js/app/backup.js` | 1: t107 |
| `js/app/helpers.js` | 25: t46 t102 t103 t105 t106 t109 t110 t111 t112 t113 t114 t115 t117 t118 t121 t124 t126 t127 t128 t130 t131 t133 t134 t135 t137 |
| `js/app/loading.js` | 69: most of them; --touched picks by function |
| `js/app/location.js` | 2: t115 t134 |
| `js/app/look.js` | 70: most of them; --touched picks by function |
| `js/app/offline.js` | 42: most of them; --touched picks by function |
| `js/app/reference-links.js` | 71: most of them; --touched picks by function |
| `js/app/routes.js` | 22: t73 t79 t102 t103 t104 t109 t110 t113 t114 t118 t119 t120 t121 t124 t125 t126 t127 t128 t131 t132 t135 t136 |
| `js/app/settings-sheet.js` | 24: t46 t102 t103 t105 t106 t110 t111 t112 t113 t114 t115 t117 t118 t121 t124 t126 t127 t128 t130 t131 t133 t134 t135 t137 |
| `js/app/share.js` | 53: most of them; --touched picks by function |
| `js/app/storage.js` | 80: most of them; --touched picks by function |
| `js/audio/floating-player.js` | 9: t102 t103 t104 t105 t110 t114 t119 t120 t127 |
| `js/audio/keep-playing.js` | 48: most of them; --touched picks by function |
| `js/audio/play-buttons.js` | 1: t123 |
| `js/audio/play-clip.js` | 14: t103 t104 t105 t110 t113 t114 t119 t120 t126 t127 t128 t133 t135 t136 |
| `js/audio/qari-urls.js` | 9: t103 t104 t105 t110 t113 t119 t120 t127 t136 |
| `js/audio/saved-audio.js` | 50: most of them; --touched picks by function |
| `js/audio/translation-voice.js` | 4: t110 t113 t114 t120 |
| `js/audio/voices.js` | 77: most of them; --touched picks by function |
| `js/checker/ayah-recording.js` | 1: t121 |
| `js/checker/engine.js` | 6: t102 t104 t120 t121 t123 t127 |
| `js/checker/hifz.js` | 2: t123 t128 |
| `js/checker/microphone.js` | 2: t121 t123 |
| `js/checker/practise-sheet.js` | 77: most of them; --touched picks by function |
| `js/checker/recorder.js` | 6: t102 t104 t120 t123 t127 t128 |
| `js/checker/revision.js` | 50: most of them; --touched picks by function |
| `js/collections/bookmarks.js` | 80: most of them; --touched picks by function |
| `js/collections/collection-page.js` | 50: most of them; --touched picks by function |
| `js/collections/collections-data.js` | 8: t102 t103 t104 t105 t107 t120 t127 t135 |
| `js/dua/dua-cards.js` | 53: most of them; --touched picks by function |
| `js/dua/dua-player.js` | 64: most of them; --touched picks by function |
| `js/dua/dua-sections.js` | 15: t38 t72 t87 t88 t108 t110 t112 t120 t123 t128 t131 t132 t135 t136 t137 |
| `js/dua/dua-text.js` | 1: t137 |
| `js/guides/guide-page.js` | 51: most of them; --touched picks by function |
| `js/guides/pillars.js` | 5: t108 t120 t128 t132 t135 |
| `js/hadith/card-settings.js` | 50: most of them; --touched picks by function |
| `js/hadith/card.js` | 44: most of them; --touched picks by function |
| `js/hadith/dorar.js` | 25: t48 t49 t50 t51 t52 t53 t54 t56 t61 t62 t63 t65 t66 t67 t68 t72 t83 t85 t96 t99 t101 t106 t130 t131 t135 |
| `js/hadith/gradings.js` | 44: most of them; --touched picks by function |
| `js/hadith/languages.js` | 46: most of them; --touched picks by function |
| `js/hadith/loading.js` | 78: most of them; --touched picks by function |
| `js/hadith/sources.js` | 46: most of them; --touched picks by function |
| `js/home/customize.js` | 3: t115 t131 t134 |
| `js/home/drag-items.js` | 53: most of them; --touched picks by function |
| `js/home/releases.js` | 3: t109 t131 t134 |
| `js/home/widgets.js` | 58: most of them; --touched picks by function |
| `js/mosques/finder-page.js` | 6: t115 t117 t119 t131 t133 t135 |
| `js/mosques/mosque-list.js` | 11: t107 t115 t117 t119 t121 t126 t127 t128 t131 t133 t135 |
| `js/mosques/shared-times.js` | 6: t115 t117 t119 t131 t133 t135 |
| `js/planner/planner-page.js` | 50: most of them; --touched picks by function |
| `js/planner/planner.js` | 2: t133 t137 |
| `js/planner/sunnah.js` | 1: t133 |
| `js/planner/zakat-dates.js` | 1: t133 |
| `js/prayer/attendance.js` | 14: t38 t100 t112 t115 t117 t119 t126 t128 t131 t132 t133 t134 t135 t137 |
| `js/prayer/how-to-pray.js` | 63: most of them; --touched picks by function |
| `js/prayer/owed.js` | 51: most of them; --touched picks by function |
| `js/prayer/place-and-day.js` | 14: t38 t100 t112 t115 t117 t119 t126 t128 t131 t132 t133 t134 t135 t137 |
| `js/prayer/prayer-times.js` | 17: t38 t87 t88 t100 t112 t115 t117 t119 t123 t126 t128 t131 t132 t133 t134 t135 t137 |
| `js/prayer/reminders.js` | 16: t47 t69 t90 t91 t107 t115 t117 t119 t121 t126 t127 t128 t131 t133 t135 t137 |
| `js/reader/ayah-marks.js` | 23: t73 t79 t102 t103 t104 t105 t109 t110 t113 t114 t118 t119 t120 t121 t123 t124 t125 t126 t127 t128 t131 t134 t135 |
| `js/reader/ayah-player.js` | 13: t102 t103 t104 t105 t110 t111 t114 t118 t119 t120 t121 t126 t127 |
| `js/reader/full-surah.js` | 14: t102 t103 t104 t110 t114 t118 t120 t123 t124 t125 t126 t127 t128 t135 |
| `js/reader/khatm.js` | 84: most of them; --touched picks by function |
| `js/reader/mushaf-settings.js` | 3: t110 t118 t124 |
| `js/reader/mushaf.js` | 10: t109 t110 t118 t120 t124 t125 t126 t127 t131 t135 |
| `js/reader/reader-bar.js` | 20: t73 t79 t102 t103 t104 t109 t110 t114 t118 t119 t120 t121 t123 t124 t125 t126 t127 t128 t131 t135 |
| `js/reader/reader-settings.js` | 85: most of them; --touched picks by function |
| `js/reader/reading-highlight.js` | 9: t102 t104 t110 t113 t114 t120 t123 t127 t136 |
| `js/reader/script-and-text.js` | 13: t103 t104 t105 t110 t113 t118 t119 t120 t127 t128 t132 t135 t136 |
| `js/reader/surah-filter.js` | 21: t102 t103 t104 t105 t108 t109 t110 t112 t113 t114 t118 t119 t120 t121 t124 t125 t127 t128 t131 t134 t135 |
| `js/reader/surah-list.js` | 67: most of them; --touched picks by function |
| `js/reader/surah-menu.js` | 19: t102 t103 t104 t105 t109 t110 t113 t114 t118 t119 t120 t121 t124 t125 t127 t128 t131 t134 t135 |
| `js/reader/surah-tools.js` | 21: t73 t79 t102 t103 t104 t109 t110 t114 t118 t119 t120 t121 t123 t124 t125 t126 t127 t128 t131 t133 t135 |
| `js/reader/tafsir.js` | 1: t119 |
| `js/reader/text-size.js` | 8: t102 t110 t113 t114 t118 t124 t135 t137 |
| `js/reader/translation-audio.js` | 11: t102 t103 t104 t105 t110 t113 t114 t118 t119 t120 t127 |
| `js/reader/views-and-playback.js` | 73: most of them; --touched picks by function |
| `js/search/hadith-search.js` | 51: most of them; --touched picks by function |
| `js/search/quran-search.js` | 81: most of them; --touched picks by function |
| `js/search/roman-urdu.js` | 4: t106 t113 t121 t133 |
| `js/search/scholars.js` | 50: most of them; --touched picks by function |
| `js/search/search-page.js` | 8: t106 t113 t118 t121 t130 t131 t133 t135 |
| `js/tools/hijri.js` | 55: most of them; --touched picks by function |
| `js/tools/qibla.js` | 62: most of them; --touched picks by function |
| `js/tools/ramadan-calendar.js` | 3: t119 t128 t135 |
| `js/tools/tasbih.js` | 13: t38 t111 t112 t113 t115 t117 t118 t121 t126 t128 t131 t133 t135 |
| `js/tools/zakat.js` | 5: t109 t131 t133 t135 t138 |
