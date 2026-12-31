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
        15 tests
      ayah
        32 tests
      full-surah
        18 tests
      mushaf
        11 tests
      quran-search
        4 tests
      khatm
        3 tests
      hifz-plan
        4 tests
      tajweed-checker
        7 tests
      swipe-cards
        10 tests
      collections
        8 tests
      audio
        18 tests
    Hadith and duas
      hadith
        61 tests
      hadith-search
        6 tests
      dua
        26 tests
      guides
        10 tests
      bookmarks
        4 tests
    Prayer
      namaz
        15 tests
      attendance
        13 tests
      reminders
        3 tests
      mosque-finder
        7 tests
      jamaat-times
        1 tests
      qibla
        4 tests
      tasbih
        5 tests
    Year
      calendars
        8 tests
      zakat
        9 tests
    App
      home
        46 tests
      settings
        46 tests
      share
        13 tests
      list-or-cards
        6 tests
      counting
        5 tests
      theme
        9 tests
      storage
        11 tests
      offline-backup
        12 tests
      routes
        26 tests
```

| Page (`--page`) | Tests |
|---|---|
| home | t38 t47 t61 t65 t66 t67 t68 t69 t90 t91 t92 t100 t102 t107 t109 t112 t114 t115 t117 t119 t120 t121 t124 t126 t127 t128 t131 t132 t133 t134 t137 t138 t139 t140 t143 t145 t146 t148 t151 t152 t153 t154 t155 t157 t158 t159 |
| quran-list | t102 t103 t104 t105 t109 t113 t120 t128 t131 t132 t134 t135 t139 t146 t152 |
| ayah | t102 t103 t104 t109 t110 t113 t114 t118 t119 t120 t121 t123 t124 t125 t126 t127 t131 t132 t135 t137 t139 t140 t141 t142 t143 t145 t148 t151 t152 t158 t161 t162 |
| full-surah | t102 t103 t104 t110 t111 t114 t118 t120 t123 t124 t125 t126 t127 t135 t141 t142 t151 t158 |
| mushaf | t109 t110 t118 t120 t124 t125 t126 t127 t135 t148 t151 |
| tajweed-checker | t118 t121 t123 t128 t142 t151 t156 |
| swipe-cards | t123 t136 t137 t140 t141 t142 t149 t150 t154 t156 |
| theme | t133 t139 t141 t152 t153 t156 t158 t159 t162 |
| hadith | t46 t48 t49 t50 t51 t52 t53 t54 t55 t56 t57 t58 t60 t61 t62 t63 t64 t65 t66 t67 t68 t72 t73 t74 t75 t76 t77 t78 t79 t80 t81 t83 t84 t85 t86 t95 t96 t97 t98 t99 t101 t106 t115 t119 t121 t130 t131 t132 t135 t136 t139 t140 t146 t148 t149 t153 t154 t155 t162 t163 t164 |
| hadith-search | t106 t107 t113 t121 t133 t164 |
| quran-search | t107 t113 t118 t121 |
| guides | t108 t120 t128 t132 t135 t146 t147 t148 t152 t162 |
| dua | t38 t72 t108 t112 t120 t123 t128 t131 t132 t136 t137 t139 t140 t142 t146 t148 t149 t150 t152 t153 t154 t155 t156 t157 t159 t162 |
| namaz | t38 t100 t112 t119 t128 t131 t132 t133 t137 t139 t140 t146 t149 t150 t159 |
| attendance | t38 t100 t112 t119 t128 t131 t132 t133 t134 t135 t137 t139 t162 |
| mosque-finder | t115 t117 t119 t131 t133 t135 t160 |
| jamaat-times | t117 |
| collections | t103 t104 t105 t107 t120 t127 t135 t144 |
| bookmarks | t108 t110 t135 t146 |
| tasbih | t38 t111 t112 t131 t140 |
| calendars | t119 t128 t131 t132 t135 t146 t147 t153 |
| zakat | t109 t131 t132 t133 t138 t143 t146 t149 t159 |
| qibla | t115 t131 t134 t146 |
| storage | t107 t115 t117 t119 t121 t126 t127 t128 t131 t133 t139 |
| khatm | t126 t128 t131 |
| hifz-plan | t128 t131 t133 t135 |
| audio | t102 t103 t104 t105 t110 t111 t113 t114 t118 t119 t120 t127 t131 t151 t153 t154 t155 t157 |
| settings | t46 t50 t72 t81 t82 t83 t84 t85 t96 t101 t102 t103 t105 t107 t108 t110 t111 t112 t113 t115 t117 t118 t119 t121 t124 t126 t127 t128 t130 t133 t134 t135 t137 t140 t141 t142 t143 t148 t150 t154 t157 t160 t161 t162 t164 t166 |
| offline-backup | t47 t69 t90 t91 t107 t117 t127 t134 t143 t145 t146 t162 |
| reminders | t107 t133 t137 |
| share | t46 t50 t72 t81 t82 t83 t84 t85 t101 t110 t148 t164 t166 |
| list-or-cards | t133 t137 t138 t146 t149 t150 |
| counting | t112 t136 t137 t149 t150 |
| routes | t38 t73 t76 t77 t78 t79 t87 t107 t113 t115 t117 t126 t128 t131 t132 t133 t135 t136 t137 t138 t140 t146 t149 t150 t159 t162 |

## Code → tests

Tests that use at least one function of the file beyond what every page runs at start-up.

| File | Tests |
|---|---|
| `js/app/backup.js` | 2: t107 t143 |
| `js/app/helpers.js` | 50: most of them; --touched picks by function |
| `js/app/list-or-cards.js` | 10: t148 t149 t150 t160 t161 t162 t163 t164 t165 t166 |
| `js/app/loading.js` | 84: most of them; --touched picks by function |
| `js/app/location.js` | 2: t115 t134 |
| `js/app/look.js` | 84: most of them; --touched picks by function |
| `js/app/nice-select.js` | 68: most of them; --touched picks by function |
| `js/app/note-sheet.js` | 1: t102 |
| `js/app/offline.js` | 6: t47 t69 t90 t91 t117 t145 |
| `js/app/reference-links.js` | 85: most of them; --touched picks by function |
| `js/app/report-form.js` | 1: t143 |
| `js/app/routes.js` | 36: t73 t79 t102 t103 t104 t109 t110 t112 t113 t114 t118 t119 t120 t121 t123 t124 t125 t126 t127 t128 t131 t132 t135 t136 t137 t139 t140 t141 t142 t143 t145 t146 t148 t149 t150 t161 |
| `js/app/settings-sheet.js` | 47: most of them; --touched picks by function |
| `js/app/share-picture.js` | 3: t148 t164 t166 |
| `js/app/share.js` | 68: most of them; --touched picks by function |
| `js/app/sheet-fold.js` | 39: t38 t73 t79 t100 t102 t103 t104 t107 t109 t110 t112 t114 t115 t118 t119 t120 t121 t123 t124 t125 t126 t127 t128 t131 t132 t133 t135 t137 t138 t139 t140 t141 t142 t143 t145 t146 t148 t149 t161 |
| `js/app/storage.js` | 97: most of them; --touched picks by function |
| `js/audio/floating-player.js` | 15: t102 t103 t104 t105 t110 t114 t119 t120 t127 t160 t162 t163 t164 t165 t166 |
| `js/audio/keep-playing.js` | 61: most of them; --touched picks by function |
| `js/audio/play-buttons.js` | 3: t121 t123 t142 |
| `js/audio/play-clip.js` | 18: t103 t104 t105 t108 t110 t113 t114 t119 t120 t126 t127 t128 t133 t135 t136 t149 t160 t162 |
| `js/audio/qari-urls.js` | 10: t103 t104 t105 t110 t113 t119 t120 t127 t136 t149 |
| `js/audio/saved-audio.js` | 69: most of them; --touched picks by function |
| `js/audio/translation-voice.js` | 4: t110 t113 t114 t120 |
| `js/audio/voices.js` | 92: most of them; --touched picks by function |
| `js/checker/ayah-recording.js` | 2: t121 t142 |
| `js/checker/checker-help.js` | 11: t102 t110 t114 t118 t121 t123 t124 t135 t141 t142 t143 |
| `js/checker/engine.js` | 8: t102 t104 t119 t120 t121 t123 t127 t142 |
| `js/checker/hifz.js` | 4: t121 t123 t128 t142 |
| `js/checker/microphone.js` | 3: t121 t123 t142 |
| `js/checker/practise-sheet.js` | 94: most of them; --touched picks by function |
| `js/checker/recite-look.js` | 5: t121 t123 t128 t141 t142 |
| `js/checker/recorder.js` | 8: t102 t104 t120 t121 t123 t127 t128 t142 |
| `js/checker/revision.js` | 68: most of them; --touched picks by function |
| `js/collections/bookmarks.js` | 6: t103 t108 t110 t121 t135 t164 |
| `js/collections/collection-page.js` | 68: most of them; --touched picks by function |
| `js/collections/collections-data.js` | 8: t102 t103 t104 t105 t107 t120 t127 t135 |
| `js/dua/dua-cards.js` | 96: most of them; --touched picks by function |
| `js/dua/dua-player.js` | 81: most of them; --touched picks by function |
| `js/dua/dua-sections.js` | 22: t38 t72 t87 t88 t108 t110 t112 t120 t123 t128 t131 t132 t135 t136 t137 t139 t140 t142 t146 t148 t149 t150 |
| `js/dua/dua-text.js` | 3: t87 t137 t140 |
| `js/guides/guide-cards.js` | 2: t146 t149 |
| `js/guides/guide-family.js` | 1: t146 |
| `js/guides/guide-page.js` | 68: most of them; --touched picks by function |
| `js/guides/guide-share.js` | 6: t160 t161 t162 t164 t165 t166 |
| `js/guides/inheritance.js` | 1: t146 |
| `js/guides/pillars.js` | 6: t108 t120 t128 t132 t135 t146 |
| `js/hadith/albani-lookup.js` | 4: t163 t164 t165 t166 |
| `js/hadith/card-settings.js` | 68: most of them; --touched picks by function |
| `js/hadith/card.js` | 50: most of them; --touched picks by function |
| `js/hadith/dorar.js` | 27: t48 t49 t50 t51 t52 t53 t54 t56 t66 t67 t68 t72 t83 t85 t96 t99 t101 t106 t130 t131 t135 t139 t140 t163 t164 t165 t166 |
| `js/hadith/gradings.js` | 50: most of them; --touched picks by function |
| `js/hadith/languages.js` | 56: most of them; --touched picks by function |
| `js/hadith/loading.js` | 94: most of them; --touched picks by function |
| `js/hadith/own-books.js` | 3: t163 t164 t166 |
| `js/hadith/sources.js` | 54: most of them; --touched picks by function |
| `js/home/customize.js` | 4: t115 t131 t134 t139 |
| `js/home/drag-items.js` | 68: most of them; --touched picks by function |
| `js/home/releases.js` | 4: t109 t131 t134 t139 |
| `js/home/widgets.js` | 76: most of them; --touched picks by function |
| `js/mosques/finder-page.js` | 8: t115 t117 t119 t131 t133 t135 t160 t162 |
| `js/mosques/mosque-list.js` | 14: t107 t115 t117 t119 t121 t126 t127 t128 t131 t133 t135 t139 t160 t162 |
| `js/mosques/shared-times.js` | 8: t115 t117 t119 t131 t133 t135 t160 t162 |
| `js/planner/hajj-savings.js` | 1: t162 |
| `js/planner/my-week.js` | 1: t162 |
| `js/planner/planner-page.js` | 68: most of them; --touched picks by function |
| `js/planner/planner-year.js` | 1: t162 |
| `js/planner/planner.js` | 4: t133 t137 t160 t162 |
| `js/planner/sunnah.js` | 3: t133 t160 t162 |
| `js/planner/zakat-dates.js` | 2: t133 t162 |
| `js/prayer/attendance.js` | 18: t38 t100 t112 t115 t117 t119 t126 t128 t131 t132 t133 t134 t135 t137 t139 t146 t160 t162 |
| `js/prayer/how-to-pray.js` | 78: most of them; --touched picks by function |
| `js/prayer/owed.js` | 12: t38 t100 t108 t112 t120 t128 t131 t132 t135 t137 t146 t162 |
| `js/prayer/place-and-day.js` | 19: t38 t88 t100 t112 t115 t117 t119 t126 t128 t131 t132 t133 t134 t135 t137 t139 t150 t160 t162 |
| `js/prayer/prayer-times.js` | 23: t38 t87 t88 t100 t112 t115 t117 t119 t126 t128 t131 t132 t133 t134 t135 t137 t139 t140 t146 t149 t150 t160 t162 |
| `js/prayer/reminders.js` | 19: t47 t69 t90 t91 t107 t115 t117 t119 t121 t126 t127 t128 t131 t133 t135 t137 t139 t145 t162 |
| `js/reader/ayah-cards.js` | 31: t73 t79 t102 t103 t104 t109 t110 t111 t113 t114 t118 t119 t120 t121 t123 t124 t125 t126 t127 t128 t131 t132 t135 t139 t140 t141 t142 t143 t145 t148 t161 |
| `js/reader/ayah-marks.js` | 32: t73 t79 t102 t103 t104 t105 t109 t110 t113 t114 t118 t119 t120 t121 t123 t124 t125 t126 t127 t128 t131 t132 t134 t135 t139 t140 t141 t142 t143 t145 t148 t161 |
| `js/reader/ayah-player.js` | 16: t102 t103 t104 t105 t110 t111 t114 t118 t119 t120 t121 t126 t127 t141 t142 t143 |
| `js/reader/full-surah.js` | 17: t102 t103 t104 t110 t114 t118 t120 t123 t124 t125 t126 t127 t128 t135 t141 t142 t143 |
| `js/reader/khatm.js` | 97: most of them; --touched picks by function |
| `js/reader/mushaf-settings.js` | 3: t110 t118 t124 |
| `js/reader/mushaf.js` | 26: t73 t79 t102 t103 t104 t109 t110 t114 t118 t119 t120 t121 t123 t124 t125 t126 t127 t128 t131 t135 t140 t141 t142 t143 t148 t161 |
| `js/reader/reader-bar.js` | 29: t73 t79 t102 t103 t104 t109 t110 t114 t118 t119 t120 t121 t123 t124 t125 t126 t127 t128 t131 t132 t135 t139 t140 t141 t142 t143 t145 t148 t161 |
| `js/reader/reader-settings.js` | 68: most of them; --touched picks by function |
| `js/reader/reading-highlight.js` | 9: t104 t110 t113 t114 t120 t123 t127 t136 t142 |
| `js/reader/script-and-text.js` | 22: t103 t104 t105 t110 t112 t113 t118 t119 t120 t127 t128 t132 t135 t136 t137 t140 t141 t143 t146 t148 t149 t150 |
| `js/reader/surah-filter.js` | 29: t102 t103 t104 t105 t108 t109 t110 t112 t113 t114 t118 t119 t120 t121 t124 t125 t127 t128 t131 t132 t134 t135 t139 t141 t142 t143 t148 t161 t164 |
| `js/reader/surah-list.js` | 84: most of them; --touched picks by function |
| `js/reader/surah-menu.js` | 26: t102 t103 t104 t105 t109 t110 t113 t114 t118 t119 t120 t121 t124 t125 t127 t128 t131 t132 t134 t135 t139 t141 t142 t143 t148 t161 |
| `js/reader/surah-tools.js` | 30: t73 t79 t102 t103 t104 t109 t110 t114 t118 t119 t120 t121 t123 t124 t125 t126 t127 t128 t131 t132 t133 t135 t139 t140 t141 t142 t143 t145 t148 t161 |
| `js/reader/tafsir.js` | 68: most of them; --touched picks by function |
| `js/reader/text-size.js` | 13: t46 t102 t110 t113 t114 t118 t124 t135 t137 t141 t142 t143 t150 |
| `js/reader/translation-audio.js` | 14: t102 t103 t104 t105 t108 t110 t113 t114 t118 t119 t120 t127 t141 t150 |
| `js/reader/views-and-playback.js` | 6: t102 t104 t110 t114 t120 t127 |
| `js/search/hadith-search.js` | 13: t106 t113 t118 t121 t130 t131 t133 t135 t139 t163 t164 t165 t166 |
| `js/search/quran-search.js` | 98: most of them; --touched picks by function |
| `js/search/roman-urdu.js` | 4: t106 t113 t121 t133 |
| `js/search/scholars.js` | 68: most of them; --touched picks by function |
| `js/search/search-page.js` | 13: t106 t113 t118 t121 t130 t131 t133 t135 t139 t163 t164 t165 t166 |
| `js/tools/hijri.js` | 73: most of them; --touched picks by function |
| `js/tools/qibla.js` | 77: most of them; --touched picks by function |
| `js/tools/ramadan-calendar.js` | 3: t119 t128 t135 |
| `js/tools/tasbih.js` | 18: t38 t111 t112 t113 t115 t117 t118 t119 t121 t126 t127 t128 t131 t133 t135 t140 t160 t162 |
| `js/tools/zakat.js` | 9: t109 t131 t132 t133 t135 t138 t143 t146 t149 |
