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
        8 tests
      ayah
        19 tests
      full-surah
        13 tests
      mushaf
        8 tests
      quran-search
        4 tests
      khatm
        3 tests
      hifz-plan
        2 tests
      tajweed-checker
        4 tests
      collections
        6 tests
      audio
        13 tests
    Hadith and duas
      hadith
        46 tests
      hadith-search
        4 tests
      dua
        9 tests
      bookmarks
        2 tests
    Prayer
      namaz
        15 tests
      attendance
        6 tests
      reminders
        1 tests
      mosque-finder
        4 tests
      jamaat-times
        1 tests
      qibla
        2 tests
      tasbih
        5 tests
    Year
      calendars
        3 tests
      zakat
        2 tests
    App
      home
        26 tests
      settings
        16 tests
      storage
        9 tests
      offline-backup
        4 tests
      routes
        15 tests
```

| Page (`--page`) | Tests |
|---|---|
| home | t38 t47 t61 t65 t66 t67 t68 t69 t90 t91 t92 t100 t107 t109 t112 t114 t115 t117 t119 t120 t121 t124 t126 t127 t128 t131 |
| quran-list | t103 t104 t105 t109 t113 t120 t128 t131 |
| ayah | t41 t59 t102 t103 t104 t109 t110 t113 t114 t118 t119 t120 t121 t123 t124 t125 t126 t127 t131 |
| full-surah | t102 t103 t104 t110 t111 t114 t118 t120 t123 t124 t125 t126 t127 |
| mushaf | t109 t110 t118 t120 t124 t125 t126 t127 |
| tajweed-checker | t118 t121 t123 t128 |
| hadith | t46 t48 t49 t50 t51 t52 t53 t54 t55 t56 t57 t58 t60 t61 t62 t63 t64 t65 t66 t67 t68 t72 t73 t74 t75 t76 t77 t78 t79 t80 t81 t83 t84 t85 t86 t95 t96 t97 t98 t99 t101 t106 t119 t121 t130 t131 |
| hadith-search | t106 t107 t113 t121 |
| quran-search | t107 t113 t118 t121 |
| dua | t39 t40 t41 t45 t72 t108 t120 t128 t131 |
| namaz | t38 t39 t40 t41 t42 t43 t44 t45 t59 t100 t112 t119 t123 t128 t131 |
| attendance | t38 t100 t112 t119 t128 t131 |
| mosque-finder | t115 t117 t119 t131 |
| jamaat-times | t117 |
| collections | t103 t104 t105 t107 t120 t127 |
| bookmarks | t108 t110 |
| tasbih | t38 t39 t111 t112 t131 |
| calendars | t119 t128 t131 |
| zakat | t109 t131 |
| qibla | t115 t131 |
| storage | t107 t115 t117 t119 t121 t126 t127 t128 t131 |
| khatm | t126 t128 t131 |
| hifz-plan | t128 t131 |
| audio | t102 t103 t104 t105 t110 t111 t113 t114 t118 t119 t120 t127 t131 |
| settings | t102 t103 t105 t107 t110 t112 t113 t115 t117 t118 t121 t124 t126 t127 t128 t130 |
| offline-backup | t69 t107 t117 t127 |
| reminders | t107 |
| routes | t38 t40 t73 t76 t77 t78 t79 t87 t107 t113 t115 t117 t126 t128 t131 |

## Code → tests

Tests that use at least one function of the file beyond what every page runs at start-up.

| File | Tests |
|---|---|
| `js/app/backup.js` | 1: t107 |
| `js/app/helpers.js` | 21: t46 t72 t102 t103 t105 t106 t109 t110 t112 t113 t114 t115 t117 t118 t121 t124 t126 t127 t128 t130 t131 |
| `js/app/loading.js` | 73: most of them; --touched picks by function |
| `js/app/location.js` | 1: t115 |
| `js/app/offline.js` | 5: t47 t69 t90 t91 t117 |
| `js/app/reference-links.js` | 68: most of them; --touched picks by function |
| `js/app/routes.js` | 19: t73 t79 t102 t103 t104 t109 t110 t113 t114 t118 t119 t120 t121 t124 t125 t126 t127 t128 t131 |
| `js/app/settings-sheet.js` | 28: t39 t41 t45 t46 t72 t87 t88 t102 t103 t105 t106 t108 t110 t111 t112 t113 t114 t115 t117 t118 t120 t121 t124 t126 t127 t128 t130 t131 |
| `js/app/share.js` | 46: most of them; --touched picks by function |
| `js/app/storage.js` | 78: most of them; --touched picks by function |
| `js/audio/floating-player.js` | 9: t102 t103 t104 t105 t110 t114 t119 t120 t127 |
| `js/audio/keep-playing.js` | 43: most of them; --touched picks by function |
| `js/audio/play-buttons.js` | 2: t121 t123 |
| `js/audio/play-clip.js` | 11: t103 t104 t105 t110 t113 t114 t119 t120 t126 t127 t128 |
| `js/audio/qari-urls.js` | 8: t103 t104 t105 t110 t113 t119 t120 t127 |
| `js/audio/saved-audio.js` | 43: most of them; --touched picks by function |
| `js/audio/translation-voice.js` | 4: t110 t113 t114 t120 |
| `js/audio/voices.js` | 75: most of them; --touched picks by function |
| `js/checker/ayah-recording.js` | 1: t121 |
| `js/checker/engine.js` | 7: t102 t104 t119 t120 t121 t123 t127 |
| `js/checker/hifz.js` | 3: t121 t123 t128 |
| `js/checker/microphone.js` | 2: t121 t123 |
| `js/checker/practise-sheet.js` | 75: most of them; --touched picks by function |
| `js/checker/recorder.js` | 7: t102 t104 t120 t121 t123 t127 t128 |
| `js/checker/revision.js` | 43: most of them; --touched picks by function |
| `js/collections/bookmarks.js` | 4: t103 t108 t110 t121 |
| `js/collections/collection-page.js` | 43: most of them; --touched picks by function |
| `js/collections/collections-data.js` | 7: t102 t103 t104 t105 t107 t120 t127 |
| `js/dua/dua-player.js` | 63: most of them; --touched picks by function |
| `js/dua/dua-sections.js` | 20: t38 t39 t40 t41 t42 t43 t44 t45 t59 t72 t87 t88 t108 t110 t111 t112 t120 t123 t128 t131 |
| `js/dua/dua-text.js` | 8: t41 t42 t43 t44 t45 t59 t87 t88 |
| `js/guides/guide-page.js` | 47: most of them; --touched picks by function |
| `js/guides/pillars.js` | 3: t108 t120 t128 |
| `js/hadith/card-settings.js` | 43: most of them; --touched picks by function |
| `js/hadith/card.js` | 44: most of them; --touched picks by function |
| `js/hadith/dorar.js` | 24: t48 t49 t50 t51 t52 t53 t54 t56 t61 t62 t63 t65 t66 t67 t68 t72 t83 t85 t96 t99 t101 t106 t130 t131 |
| `js/hadith/gradings.js` | 44: most of them; --touched picks by function |
| `js/hadith/languages.js` | 45: most of them; --touched picks by function |
| `js/hadith/loading.js` | 71: most of them; --touched picks by function |
| `js/hadith/sources.js` | 45: most of them; --touched picks by function |
| `js/home/customize.js` | 2: t115 t131 |
| `js/home/drag-items.js` | 46: most of them; --touched picks by function |
| `js/home/releases.js` | 2: t109 t131 |
| `js/home/widgets.js` | 50: most of them; --touched picks by function |
| `js/mosques/finder-page.js` | 4: t115 t117 t119 t131 |
| `js/mosques/mosque-list.js` | 9: t107 t115 t117 t119 t121 t126 t127 t128 t131 |
| `js/mosques/shared-times.js` | 4: t115 t117 t119 t131 |
| `js/prayer/attendance.js` | 9: t38 t100 t112 t115 t117 t119 t126 t128 t131 |
| `js/prayer/how-to-pray.js` | 64: most of them; --touched picks by function |
| `js/prayer/owed.js` | 44: most of them; --touched picks by function |
| `js/prayer/place-and-day.js` | 9: t38 t100 t112 t115 t117 t119 t126 t128 t131 |
| `js/prayer/prayer-times.js` | 20: t38 t39 t40 t41 t42 t43 t44 t45 t59 t87 t88 t100 t112 t115 t117 t119 t123 t126 t128 t131 |
| `js/prayer/reminders.js` | 27: t38 t39 t40 t41 t42 t43 t44 t45 t47 t59 t69 t87 t88 t90 t91 t100 t107 t112 t115 t117 t119 t121 t123 t126 t127 t128 t131 |
| `js/reader/ayah-marks.js` | 21: t73 t79 t102 t103 t104 t105 t109 t110 t113 t114 t118 t119 t120 t121 t123 t124 t125 t126 t127 t128 t131 |
| `js/reader/ayah-player.js` | 13: t102 t103 t104 t105 t110 t111 t114 t118 t119 t120 t121 t126 t127 |
| `js/reader/full-surah.js` | 13: t102 t103 t104 t110 t114 t118 t120 t123 t124 t125 t126 t127 t128 |
| `js/reader/khatm.js` | 82: most of them; --touched picks by function |
| `js/reader/mushaf-settings.js` | 3: t110 t118 t124 |
| `js/reader/mushaf.js` | 9: t109 t110 t118 t120 t124 t125 t126 t127 t131 |
| `js/reader/reader-settings.js` | 70: most of them; --touched picks by function |
| `js/reader/reading-highlight.js` | 8: t102 t104 t110 t113 t114 t120 t123 t127 |
| `js/reader/script-and-text.js` | 9: t103 t104 t105 t110 t113 t118 t119 t120 t127 |
| `js/reader/surah-filter.js` | 18: t102 t103 t104 t105 t108 t109 t110 t113 t114 t118 t119 t120 t121 t124 t125 t127 t128 t131 |
| `js/reader/surah-list.js` | 65: most of them; --touched picks by function |
| `js/reader/surah-tools.js` | 3: t102 t126 t127 |
| `js/reader/tafsir.js` | 7: t41 t42 t43 t44 t45 t59 t119 |
| `js/reader/text-size.js` | 6: t102 t110 t113 t114 t118 t124 |
| `js/reader/translation-audio.js` | 11: t102 t103 t104 t105 t110 t113 t114 t118 t119 t120 t127 |
| `js/reader/views-and-playback.js` | 6: t102 t104 t110 t114 t120 t127 |
| `js/search/hadith-search.js` | 50: most of them; --touched picks by function |
| `js/search/quran-search.js` | 79: most of them; --touched picks by function |
| `js/search/roman-urdu.js` | 3: t106 t113 t121 |
| `js/search/scholars.js` | 43: most of them; --touched picks by function |
| `js/search/search-page.js` | 6: t106 t113 t118 t121 t130 t131 |
| `js/tools/hijri.js` | 48: most of them; --touched picks by function |
| `js/tools/qibla.js` | 60: most of them; --touched picks by function |
| `js/tools/ramadan-calendar.js` | 2: t119 t128 |
| `js/tools/tasbih.js` | 13: t38 t111 t112 t113 t115 t117 t118 t119 t121 t126 t127 t128 t131 |
| `js/tools/zakat.js` | 2: t109 t131 |
