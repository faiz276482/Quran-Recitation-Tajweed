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
        13 tests
      ayah
        24 tests
      full-surah
        16 tests
      mushaf
        9 tests
      quran-search
        4 tests
      khatm
        3 tests
      hifz-plan
        4 tests
      tajweed-checker
        5 tests
      swipe-cards
        6 tests
      collections
        7 tests
      audio
        13 tests
    Hadith and duas
      hadith
        52 tests
      hadith-search
        5 tests
      dua
        14 tests
      bookmarks
        3 tests
    Prayer
      namaz
        11 tests
      attendance
        12 tests
      reminders
        3 tests
      mosque-finder
        6 tests
      jamaat-times
        1 tests
      qibla
        3 tests
      tasbih
        5 tests
    Year
      calendars
        5 tests
      zakat
        5 tests
    App
      home
        34 tests
      settings
        24 tests
      theme
        3 tests
      storage
        11 tests
      offline-backup
        5 tests
      routes
        21 tests
```

| Page (`--page`) | Tests |
|---|---|
| home | t38 t47 t61 t65 t66 t67 t68 t69 t90 t91 t92 t100 t102 t107 t109 t112 t114 t115 t117 t119 t120 t121 t124 t126 t127 t128 t131 t132 t133 t134 t137 t138 t139 t140 |
| quran-list | t102 t103 t104 t105 t109 t113 t120 t128 t131 t132 t134 t135 t139 |
| ayah | t102 t103 t104 t109 t110 t113 t114 t118 t119 t120 t121 t123 t124 t125 t126 t127 t131 t132 t135 t137 t139 t140 t141 t142 |
| full-surah | t102 t103 t104 t110 t111 t114 t118 t120 t123 t124 t125 t126 t127 t135 t141 t142 |
| mushaf | t109 t110 t118 t120 t124 t125 t126 t127 t135 |
| tajweed-checker | t118 t121 t123 t128 t142 |
| swipe-cards | t123 t136 t137 t140 t141 t142 |
| theme | t133 t139 t141 |
| hadith | t46 t48 t49 t50 t51 t52 t53 t54 t55 t56 t57 t58 t60 t61 t62 t63 t64 t65 t66 t67 t68 t72 t73 t74 t75 t76 t77 t78 t79 t80 t81 t83 t84 t85 t86 t95 t96 t97 t98 t99 t101 t106 t115 t119 t121 t130 t131 t132 t135 t136 t139 t140 |
| hadith-search | t106 t107 t113 t121 t133 |
| quran-search | t107 t113 t118 t121 |
| dua | t38 t72 t108 t112 t120 t123 t128 t131 t132 t136 t137 t139 t140 t142 |
| namaz | t38 t100 t112 t119 t128 t131 t132 t133 t137 t139 t140 |
| attendance | t38 t100 t112 t119 t128 t131 t132 t133 t134 t135 t137 t139 |
| mosque-finder | t115 t117 t119 t131 t133 t135 |
| jamaat-times | t117 |
| collections | t103 t104 t105 t107 t120 t127 t135 |
| bookmarks | t108 t110 t135 |
| tasbih | t38 t111 t112 t131 t140 |
| calendars | t119 t128 t131 t132 t135 |
| zakat | t109 t131 t132 t133 t138 |
| qibla | t115 t131 t134 |
| storage | t107 t115 t117 t119 t121 t126 t127 t128 t131 t133 t139 |
| khatm | t126 t128 t131 |
| hifz-plan | t128 t131 t133 t135 |
| audio | t102 t103 t104 t105 t110 t111 t113 t114 t118 t119 t120 t127 t131 |
| settings | t102 t103 t105 t107 t110 t111 t112 t113 t115 t117 t118 t121 t124 t126 t127 t128 t130 t133 t134 t135 t137 t140 t141 t142 |
| offline-backup | t69 t107 t117 t127 t134 |
| reminders | t107 t133 t137 |
| routes | t38 t73 t76 t77 t78 t79 t87 t107 t113 t115 t117 t126 t128 t131 t132 t133 t135 t136 t137 t138 t140 |

## Code → tests

Tests that use at least one function of the file beyond what every page runs at start-up.

| File | Tests |
|---|---|
| `js/app/backup.js` | 1: t107 |
| `js/app/helpers.js` | 29: t46 t102 t103 t105 t106 t109 t110 t111 t112 t113 t114 t115 t117 t118 t121 t124 t126 t127 t128 t130 t131 t133 t134 t135 t137 t139 t140 t141 t142 |
| `js/app/loading.js` | 72: most of them; --touched picks by function |
| `js/app/location.js` | 2: t115 t134 |
| `js/app/look.js` | 73: most of them; --touched picks by function |
| `js/app/offline.js` | 43: most of them; --touched picks by function |
| `js/app/reference-links.js` | 75: most of them; --touched picks by function |
| `js/app/routes.js` | 27: t73 t79 t102 t103 t104 t109 t110 t113 t114 t118 t119 t120 t121 t123 t124 t125 t126 t127 t128 t131 t132 t135 t136 t139 t140 t141 t142 |
| `js/app/settings-sheet.js` | 27: t46 t102 t103 t105 t106 t110 t111 t112 t113 t114 t115 t117 t118 t121 t124 t126 t127 t128 t130 t131 t133 t134 t135 t137 t140 t141 t142 |
| `js/app/share.js` | 57: most of them; --touched picks by function |
| `js/app/storage.js` | 84: most of them; --touched picks by function |
| `js/audio/floating-player.js` | 9: t102 t103 t104 t105 t110 t114 t119 t120 t127 |
| `js/audio/keep-playing.js` | 52: most of them; --touched picks by function |
| `js/audio/play-buttons.js` | 3: t121 t123 t142 |
| `js/audio/play-clip.js` | 14: t103 t104 t105 t110 t113 t114 t119 t120 t126 t127 t128 t133 t135 t136 |
| `js/audio/qari-urls.js` | 9: t103 t104 t105 t110 t113 t119 t120 t127 t136 |
| `js/audio/saved-audio.js` | 54: most of them; --touched picks by function |
| `js/audio/translation-voice.js` | 4: t110 t113 t114 t120 |
| `js/audio/voices.js` | 81: most of them; --touched picks by function |
| `js/checker/ayah-recording.js` | 2: t121 t142 |
| `js/checker/checker-help.js` | 4: t121 t123 t141 t142 |
| `js/checker/engine.js` | 8: t102 t104 t119 t120 t121 t123 t127 t142 |
| `js/checker/hifz.js` | 4: t121 t123 t128 t142 |
| `js/checker/microphone.js` | 3: t121 t123 t142 |
| `js/checker/practise-sheet.js` | 81: most of them; --touched picks by function |
| `js/checker/recite-look.js` | 5: t121 t123 t128 t141 t142 |
| `js/checker/recorder.js` | 8: t102 t104 t120 t121 t123 t127 t128 t142 |
| `js/checker/revision.js` | 54: most of them; --touched picks by function |
| `js/collections/bookmarks.js` | 5: t103 t108 t110 t121 t135 |
| `js/collections/collection-page.js` | 54: most of them; --touched picks by function |
| `js/collections/collections-data.js` | 8: t102 t103 t104 t105 t107 t120 t127 t135 |
| `js/dua/dua-cards.js` | 57: most of them; --touched picks by function |
| `js/dua/dua-player.js` | 69: most of them; --touched picks by function |
| `js/dua/dua-sections.js` | 18: t38 t72 t87 t88 t108 t110 t112 t120 t123 t128 t131 t132 t135 t136 t137 t139 t140 t142 |
| `js/dua/dua-text.js` | 2: t137 t140 |
| `js/guides/guide-page.js` | 55: most of them; --touched picks by function |
| `js/guides/pillars.js` | 5: t108 t120 t128 t132 t135 |
| `js/hadith/card-settings.js` | 54: most of them; --touched picks by function |
| `js/hadith/card.js` | 45: most of them; --touched picks by function |
| `js/hadith/dorar.js` | 27: t48 t49 t50 t51 t52 t53 t54 t56 t61 t62 t63 t65 t66 t67 t68 t72 t83 t85 t96 t99 t101 t106 t130 t131 t135 t139 t140 |
| `js/hadith/gradings.js` | 45: most of them; --touched picks by function |
| `js/hadith/languages.js` | 47: most of them; --touched picks by function |
| `js/hadith/loading.js` | 82: most of them; --touched picks by function |
| `js/hadith/sources.js` | 47: most of them; --touched picks by function |
| `js/home/customize.js` | 4: t115 t131 t134 t139 |
| `js/home/drag-items.js` | 57: most of them; --touched picks by function |
| `js/home/releases.js` | 4: t109 t131 t134 t139 |
| `js/home/widgets.js` | 62: most of them; --touched picks by function |
| `js/mosques/finder-page.js` | 6: t115 t117 t119 t131 t133 t135 |
| `js/mosques/mosque-list.js` | 12: t107 t115 t117 t119 t121 t126 t127 t128 t131 t133 t135 t139 |
| `js/mosques/shared-times.js` | 6: t115 t117 t119 t131 t133 t135 |
| `js/planner/planner-page.js` | 54: most of them; --touched picks by function |
| `js/planner/planner.js` | 2: t133 t137 |
| `js/planner/sunnah.js` | 1: t133 |
| `js/planner/zakat-dates.js` | 1: t133 |
| `js/prayer/attendance.js` | 15: t38 t100 t112 t115 t117 t119 t126 t128 t131 t132 t133 t134 t135 t137 t139 |
| `js/prayer/how-to-pray.js` | 67: most of them; --touched picks by function |
| `js/prayer/owed.js` | 55: most of them; --touched picks by function |
| `js/prayer/place-and-day.js` | 15: t38 t100 t112 t115 t117 t119 t126 t128 t131 t132 t133 t134 t135 t137 t139 |
| `js/prayer/prayer-times.js` | 18: t38 t87 t88 t100 t112 t115 t117 t119 t126 t128 t131 t132 t133 t134 t135 t137 t139 t140 |
| `js/prayer/reminders.js` | 17: t47 t69 t90 t91 t107 t115 t117 t119 t121 t126 t127 t128 t131 t133 t135 t137 t139 |
| `js/reader/ayah-cards.js` | 8: t119 t121 t123 t128 t139 t140 t141 t142 |
| `js/reader/ayah-marks.js` | 27: t73 t79 t102 t103 t104 t105 t109 t110 t113 t114 t118 t119 t120 t121 t123 t124 t125 t126 t127 t128 t131 t134 t135 t139 t140 t141 t142 |
| `js/reader/ayah-player.js` | 15: t102 t103 t104 t105 t110 t111 t114 t118 t119 t120 t121 t126 t127 t141 t142 |
| `js/reader/full-surah.js` | 16: t102 t103 t104 t110 t114 t118 t120 t123 t124 t125 t126 t127 t128 t135 t141 t142 |
| `js/reader/khatm.js` | 88: most of them; --touched picks by function |
| `js/reader/mushaf-settings.js` | 3: t110 t118 t124 |
| `js/reader/mushaf.js` | 17: t109 t110 t118 t119 t120 t121 t123 t124 t125 t126 t127 t128 t131 t135 t140 t141 t142 |
| `js/reader/reader-bar.js` | 24: t73 t79 t102 t103 t104 t109 t110 t114 t118 t119 t120 t121 t123 t124 t125 t126 t127 t128 t131 t135 t139 t140 t141 t142 |
| `js/reader/reader-settings.js` | 81: most of them; --touched picks by function |
| `js/reader/reading-highlight.js` | 10: t102 t104 t110 t113 t114 t120 t123 t127 t136 t142 |
| `js/reader/script-and-text.js` | 15: t103 t104 t105 t110 t113 t118 t119 t120 t127 t128 t132 t135 t136 t140 t141 |
| `js/reader/surah-filter.js` | 24: t102 t103 t104 t105 t108 t109 t110 t112 t113 t114 t118 t119 t120 t121 t124 t125 t127 t128 t131 t134 t135 t139 t141 t142 |
| `js/reader/surah-list.js` | 71: most of them; --touched picks by function |
| `js/reader/surah-menu.js` | 22: t102 t103 t104 t105 t109 t110 t113 t114 t118 t119 t120 t121 t124 t125 t127 t128 t131 t134 t135 t139 t141 t142 |
| `js/reader/surah-tools.js` | 25: t73 t79 t102 t103 t104 t109 t110 t114 t118 t119 t120 t121 t123 t124 t125 t126 t127 t128 t131 t133 t135 t139 t140 t141 t142 |
| `js/reader/tafsir.js` | 1: t119 |
| `js/reader/text-size.js` | 10: t102 t110 t113 t114 t118 t124 t135 t137 t141 t142 |
| `js/reader/translation-audio.js` | 12: t102 t103 t104 t105 t110 t113 t114 t118 t119 t120 t127 t141 |
| `js/reader/views-and-playback.js` | 6: t102 t104 t110 t114 t120 t127 |
| `js/search/hadith-search.js` | 55: most of them; --touched picks by function |
| `js/search/quran-search.js` | 85: most of them; --touched picks by function |
| `js/search/roman-urdu.js` | 4: t106 t113 t121 t133 |
| `js/search/scholars.js` | 54: most of them; --touched picks by function |
| `js/search/search-page.js` | 9: t106 t113 t118 t121 t130 t131 t133 t135 t139 |
| `js/tools/hijri.js` | 59: most of them; --touched picks by function |
| `js/tools/qibla.js` | 66: most of them; --touched picks by function |
| `js/tools/ramadan-calendar.js` | 3: t119 t128 t135 |
| `js/tools/tasbih.js` | 15: t38 t111 t112 t113 t115 t117 t118 t119 t121 t126 t128 t131 t133 t135 t140 |
| `js/tools/zakat.js` | 5: t109 t131 t133 t135 t138 |
