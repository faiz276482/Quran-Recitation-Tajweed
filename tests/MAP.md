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
        9 tests
      audio
        18 tests
    Hadith and duas
      hadith
        63 tests
      hadith-search
        6 tests
      dua
        28 tests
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
        6 tests
    Year
      calendars
        8 tests
      zakat
        9 tests
    App
      home
        48 tests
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
| home | t38 t47 t61 t65 t66 t67 t68 t69 t90 t91 t92 t100 t102 t107 t109 t112 t114 t115 t117 t119 t120 t121 t124 t126 t127 t128 t131 t132 t133 t134 t137 t138 t139 t140 t143 t145 t146 t148 t151 t152 t153 t154 t155 t157 t158 t159 t169 t170 |
| quran-list | t102 t103 t104 t105 t109 t113 t120 t128 t131 t132 t134 t135 t139 t146 t152 |
| ayah | t102 t103 t104 t109 t110 t113 t114 t118 t119 t120 t121 t123 t124 t125 t126 t127 t131 t132 t135 t137 t139 t140 t141 t142 t143 t145 t148 t151 t152 t158 t161 t162 |
| full-surah | t102 t103 t104 t110 t111 t114 t118 t120 t123 t124 t125 t126 t127 t135 t141 t142 t151 t158 |
| mushaf | t109 t110 t118 t120 t124 t125 t126 t127 t135 t148 t151 |
| tajweed-checker | t118 t121 t123 t128 t142 t151 t156 |
| swipe-cards | t123 t136 t137 t140 t141 t142 t149 t150 t154 t156 |
| theme | t133 t139 t141 t152 t153 t156 t158 t159 t162 |
| hadith | t46 t48 t49 t50 t51 t52 t53 t54 t55 t56 t57 t58 t60 t61 t62 t63 t64 t65 t66 t67 t68 t72 t73 t74 t75 t76 t77 t78 t79 t80 t81 t83 t84 t85 t86 t95 t96 t97 t98 t99 t101 t106 t115 t119 t121 t130 t131 t132 t135 t136 t139 t140 t146 t148 t149 t153 t154 t155 t162 t163 t164 t165 t171 |
| hadith-search | t106 t107 t113 t121 t133 t164 |
| quran-search | t107 t113 t118 t121 |
| guides | t108 t120 t128 t132 t135 t146 t147 t148 t152 t162 |
| dua | t38 t72 t108 t112 t120 t123 t128 t131 t132 t136 t137 t139 t140 t142 t146 t148 t149 t150 t152 t153 t154 t155 t156 t157 t159 t162 t170 t171 |
| namaz | t38 t100 t112 t119 t128 t131 t132 t133 t137 t139 t140 t146 t149 t150 t159 |
| attendance | t38 t100 t112 t119 t128 t131 t132 t133 t134 t135 t137 t139 t162 |
| mosque-finder | t115 t117 t119 t131 t133 t135 t160 |
| jamaat-times | t117 |
| collections | t103 t104 t105 t107 t120 t127 t135 t144 t164 |
| bookmarks | t108 t110 t135 t146 |
| tasbih | t38 t111 t112 t131 t140 t170 |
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
| `js/app/helpers.js` | 54: most of them; --touched picks by function |
| `js/app/list-or-cards.js` | 108: most of them; --touched picks by function |
| `js/app/loading.js` | 106: most of them; --touched picks by function |
| `js/app/location.js` | 2: t115 t134 |
| `js/app/look.js` | 94: most of them; --touched picks by function |
| `js/app/nice-select.js` | 80: most of them; --touched picks by function |
| `js/app/note-sheet.js` | 1: t102 |
| `js/app/offline.js` | 7: t47 t69 t90 t91 t117 t145 t169 |
| `js/app/reference-links.js` | 94: most of them; --touched picks by function |
| `js/app/report-form.js` | 1: t143 |
| `js/app/routes.js` | 43: most of them; --touched picks by function |
| `js/app/settings-sheet.js` | 51: most of them; --touched picks by function |
| `js/app/share-picture.js` | 15: t46 t50 t72 t81 t82 t83 t84 t85 t101 t110 t148 t153 t159 t164 t166 |
| `js/app/share.js` | 79: most of them; --touched picks by function |
| `js/app/sheet-fold.js` | 44: most of them; --touched picks by function |
| `js/app/storage.js` | 109: most of them; --touched picks by function |
| `js/audio/floating-player.js` | 92: most of them; --touched picks by function |
| `js/audio/keep-playing.js` | 72: most of them; --touched picks by function |
| `js/audio/play-buttons.js` | 3: t121 t123 t142 |
| `js/audio/play-clip.js` | 23: t103 t104 t105 t108 t110 t113 t114 t119 t120 t126 t127 t128 t133 t135 t136 t149 t151 t153 t154 t155 t157 t160 t162 |
| `js/audio/qari-urls.js` | 14: t103 t104 t105 t110 t113 t119 t120 t127 t136 t149 t151 t153 t155 t157 |
| `js/audio/saved-audio.js` | 81: most of them; --touched picks by function |
| `js/audio/translation-voice.js` | 9: t110 t113 t114 t120 t151 t153 t154 t155 t168 |
| `js/audio/voices.js` | 103: most of them; --touched picks by function |
| `js/checker/ayah-recording.js` | 2: t121 t142 |
| `js/checker/checker-help.js` | 14: t102 t110 t114 t118 t121 t123 t124 t135 t141 t142 t143 t154 t157 t158 |
| `js/checker/engine.js` | 15: t102 t104 t113 t119 t120 t121 t123 t127 t136 t142 t151 t153 t155 t156 t157 |
| `js/checker/hifz.js` | 9: t121 t123 t128 t142 t153 t154 t156 t157 t158 |
| `js/checker/microphone.js` | 4: t121 t123 t142 t156 |
| `js/checker/practise-sheet.js` | 106: most of them; --touched picks by function |
| `js/checker/recite-look.js` | 6: t121 t123 t128 t141 t142 t158 |
| `js/checker/recorder.js` | 15: t102 t104 t113 t120 t121 t123 t127 t128 t142 t151 t153 t155 t156 t157 t158 |
| `js/checker/revision.js` | 79: most of them; --touched picks by function |
| `js/collections/bookmarks.js` | 6: t103 t108 t110 t121 t135 t164 |
| `js/collections/collection-page.js` | 80: most of them; --touched picks by function |
| `js/collections/collections-data.js` | 8: t102 t103 t104 t105 t107 t120 t127 t135 |
| `js/dua/dua-cards.js` | 107: most of them; --touched picks by function |
| `js/dua/dua-player.js` | 89: most of them; --touched picks by function |
| `js/dua/dua-search.js` | 1: t170 |
| `js/dua/dua-sections.js` | 31: t38 t72 t87 t88 t108 t110 t112 t120 t123 t128 t131 t132 t135 t136 t137 t139 t140 t142 t146 t148 t149 t150 t152 t153 t154 t155 t156 t157 t159 t170 t171 |
| `js/dua/dua-text.js` | 3: t87 t137 t140 |
| `js/guides/guide-cards.js` | 26: t38 t87 t88 t100 t108 t109 t112 t119 t120 t128 t131 t132 t133 t135 t137 t138 t139 t140 t143 t146 t148 t149 t150 t152 t153 t159 |
| `js/guides/guide-family.js` | 3: t146 t152 t153 |
| `js/guides/guide-page.js` | 82: most of them; --touched picks by function |
| `js/guides/guide-share.js` | 81: most of them; --touched picks by function |
| `js/guides/inheritance.js` | 3: t146 t152 t153 |
| `js/guides/pillars.js` | 7: t120 t128 t132 t146 t149 t152 t159 |
| `js/hadith/albani-lookup.js` | 81: most of them; --touched picks by function |
| `js/hadith/card-settings.js` | 79: most of them; --touched picks by function |
| `js/hadith/card.js` | 55: most of them; --touched picks by function |
| `js/hadith/dorar.js` | 28: t48 t49 t50 t51 t52 t53 t54 t56 t66 t67 t68 t72 t83 t85 t96 t99 t101 t106 t130 t131 t135 t139 t140 t152 t163 t164 t165 t166 |
| `js/hadith/gradings.js` | 55: most of them; --touched picks by function |
| `js/hadith/languages.js` | 61: most of them; --touched picks by function |
| `js/hadith/loading.js` | 105: most of them; --touched picks by function |
| `js/hadith/own-books.js` | 60: most of them; --touched picks by function |
| `js/hadith/sources.js` | 59: most of them; --touched picks by function |
| `js/home/customize.js` | 5: t115 t131 t134 t139 t146 |
| `js/home/drag-items.js` | 79: most of them; --touched picks by function |
| `js/home/releases.js` | 4: t109 t131 t134 t139 |
| `js/home/widgets.js` | 88: most of them; --touched picks by function |
| `js/mosques/finder-page.js` | 9: t115 t117 t119 t131 t133 t135 t152 t160 t162 |
| `js/mosques/mosque-list.js` | 15: t107 t115 t117 t119 t121 t126 t127 t128 t131 t133 t135 t139 t152 t160 t162 |
| `js/mosques/shared-times.js` | 9: t115 t117 t119 t131 t133 t135 t152 t160 t162 |
| `js/planner/hajj-savings.js` | 80: most of them; --touched picks by function |
| `js/planner/my-week.js` | 80: most of them; --touched picks by function |
| `js/planner/planner-page.js` | 80: most of them; --touched picks by function |
| `js/planner/planner-year.js` | 79: most of them; --touched picks by function |
| `js/planner/planner.js` | 5: t133 t137 t152 t160 t162 |
| `js/planner/sunnah.js` | 3: t133 t160 t162 |
| `js/planner/zakat-dates.js` | 2: t133 t162 |
| `js/prayer/attendance.js` | 19: t38 t100 t112 t115 t117 t119 t126 t128 t131 t132 t133 t134 t135 t137 t139 t146 t153 t160 t162 |
| `js/prayer/how-to-pray.js` | 87: most of them; --touched picks by function |
| `js/prayer/owed.js` | 15: t38 t100 t108 t112 t120 t128 t131 t132 t135 t137 t146 t148 t152 t153 t162 |
| `js/prayer/place-and-day.js` | 21: t38 t88 t100 t112 t115 t117 t119 t126 t128 t131 t132 t133 t134 t135 t137 t139 t150 t152 t159 t160 t162 |
| `js/prayer/prayer-times.js` | 26: t38 t87 t88 t100 t112 t115 t117 t119 t126 t128 t131 t132 t133 t134 t135 t137 t139 t140 t146 t149 t150 t152 t153 t159 t160 t162 |
| `js/prayer/reminders.js` | 20: t47 t69 t90 t91 t107 t115 t117 t119 t121 t126 t127 t128 t131 t133 t135 t137 t139 t145 t162 t169 |
| `js/reader/ayah-cards.js` | 34: t73 t79 t102 t103 t104 t109 t110 t111 t113 t114 t118 t119 t120 t121 t123 t124 t125 t126 t127 t128 t131 t132 t135 t139 t140 t141 t142 t143 t145 t148 t151 t152 t158 t161 |
| `js/reader/ayah-marks.js` | 35: t73 t79 t102 t103 t104 t105 t109 t110 t113 t114 t118 t119 t120 t121 t123 t124 t125 t126 t127 t128 t131 t132 t134 t135 t139 t140 t141 t142 t143 t145 t148 t151 t152 t158 t161 |
| `js/reader/ayah-player.js` | 17: t102 t103 t104 t105 t110 t111 t114 t118 t119 t120 t121 t126 t127 t141 t142 t143 t151 |
| `js/reader/full-surah.js` | 19: t102 t103 t104 t110 t114 t118 t120 t123 t124 t125 t126 t127 t128 t135 t141 t142 t143 t151 t158 |
| `js/reader/khatm.js` | 109: most of them; --touched picks by function |
| `js/reader/mushaf-settings.js` | 3: t110 t118 t124 |
| `js/reader/mushaf.js` | 28: t73 t102 t103 t104 t109 t110 t114 t118 t119 t120 t121 t123 t124 t125 t126 t127 t128 t131 t135 t140 t141 t142 t143 t148 t151 t152 t158 t161 |
| `js/reader/reader-bar.js` | 32: t73 t79 t102 t103 t104 t109 t110 t114 t118 t119 t120 t121 t123 t124 t125 t126 t127 t128 t131 t132 t135 t139 t140 t141 t142 t143 t145 t148 t151 t152 t158 t161 |
| `js/reader/reader-settings.js` | 80: most of them; --touched picks by function |
| `js/reader/reading-highlight.js` | 21: t102 t103 t104 t105 t110 t113 t114 t120 t123 t124 t127 t136 t141 t142 t149 t151 t153 t154 t155 t157 t168 |
| `js/reader/script-and-text.js` | 30: t72 t103 t104 t105 t110 t112 t113 t118 t119 t120 t127 t128 t132 t135 t136 t137 t140 t141 t143 t146 t148 t149 t150 t151 t152 t153 t155 t157 t158 t171 |
| `js/reader/surah-filter.js` | 32: t102 t103 t104 t105 t108 t109 t110 t112 t113 t114 t118 t119 t120 t121 t124 t125 t127 t128 t131 t132 t134 t135 t139 t141 t142 t143 t148 t151 t152 t158 t161 t164 |
| `js/reader/surah-list.js` | 92: most of them; --touched picks by function |
| `js/reader/surah-menu.js` | 29: t102 t103 t104 t105 t109 t110 t113 t114 t118 t119 t120 t121 t124 t125 t127 t128 t131 t132 t134 t135 t139 t141 t142 t143 t148 t151 t152 t158 t161 |
| `js/reader/surah-tools.js` | 33: t73 t79 t102 t103 t104 t109 t110 t114 t118 t119 t120 t121 t123 t124 t125 t126 t127 t128 t131 t132 t133 t135 t139 t140 t141 t142 t143 t145 t148 t151 t152 t158 t161 |
| `js/reader/tafsir.js` | 79: most of them; --touched picks by function |
| `js/reader/text-size.js` | 14: t46 t102 t110 t113 t114 t118 t124 t135 t137 t141 t142 t143 t150 t154 |
| `js/reader/translation-audio.js` | 26: t102 t103 t104 t105 t108 t110 t112 t113 t114 t118 t119 t120 t127 t136 t137 t141 t148 t149 t150 t151 t153 t154 t155 t157 t158 t168 |
| `js/reader/views-and-playback.js` | 7: t102 t104 t110 t114 t120 t127 t151 |
| `js/search/hadith-search.js` | 14: t106 t113 t118 t121 t130 t131 t133 t135 t139 t152 t163 t164 t165 t166 |
| `js/search/quran-search.js` | 110: most of them; --touched picks by function |
| `js/search/roman-urdu.js` | 5: t106 t113 t121 t133 t170 |
| `js/search/scholars.js` | 79: most of them; --touched picks by function |
| `js/search/search-page.js` | 14: t106 t113 t118 t121 t130 t131 t133 t135 t139 t152 t163 t164 t165 t166 |
| `js/tools/hijri.js` | 85: most of them; --touched picks by function |
| `js/tools/qibla.js` | 83: most of them; --touched picks by function |
| `js/tools/ramadan-calendar.js` | 3: t119 t128 t135 |
| `js/tools/tasbih.js` | 19: t38 t111 t112 t113 t115 t117 t118 t119 t121 t126 t127 t128 t131 t133 t135 t140 t160 t162 t170 |
| `js/tools/zakat.js` | 10: t109 t131 t132 t133 t135 t138 t143 t146 t149 t159 |
