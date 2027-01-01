import json
import os
import re
import imam
from quran_transcript import Aya


def _words(surah, ayah):
    return Aya(int(surah), int(ayah)).get().uthmani.split(" ")


def _word_times(ref, heard, times):
    """[start, end] in seconds of each expected word inside the recording."""
    n = len(heard)
    try:
        b = imam._boundaries(ref.phonemes, heard)
    except Exception:
        return [None] * len(ref.words)
    out = []
    for a, z in ref.spans:
        s, e = b[a], b[z]
        if e <= s or not n:
            out.append(None); continue
        t0 = max(0.0, times[s] - 0.12)
        t1 = times[e] - 0.03 if e < n else times[n] + 0.08
        out.append([round(t0, 3), round(max(t1, t0 + 0.15), 3)])
    return out


QALQALAH = set("قطبجد")
HARAKAT = set("\u064e\u064f\u0650")


LP = None   # what the model thought of EVERY sound at every moment of the last recording: (log-probabilities [frame, sound], time of each frame)


def set_lp(lp, frame_times, sounds):
    """Called by the worker after each listen, before the judging: the written script keeps only the first guess."""
    global LP
    import numpy as np
    t = np.asarray(frame_times, dtype="float64")
    LP = (np.asarray(lp, dtype="float32").reshape(len(t), -1), t, {c: i + 1 for i, c in enumerate(sounds)}) if len(t) else None


def _fit(lp, ids):
    """log P(these sounds, in this order | this stretch of the recording): CTC forward pass (0 = no sound)"""
    import numpy as np
    L = np.zeros(2 * len(ids) + 1, dtype=int); L[1::2] = ids
    skip = np.zeros(len(L), bool); skip[2:] = (L[2:] != 0) & (L[2:] != L[:-2])
    a = np.full(len(L), -np.inf); a[:2] = lp[0, L[:2]]
    for f in lp[1:]:
        b = a.copy()
        b[1:] = np.logaddexp(b[1:], a[:-1])
        b[2:] = np.where(skip[2:], np.logaddexp(b[2:], a[:-2]), b[2:])
        a = b + f[L]
    return float(np.logaddexp.reduce(a[-2:]))


def _weigher(heard, times, margin, ctx=4):
    """For imam.listen: which reading of a rule fits the sound better, the right one or the mistake? Both are scored on the
    same short stretch with the same neighbours (`ctx` sounds each side). `margin`: how much better (natural log) the
    mistake must fit before it is called a mistake; anything less is left alone."""
    if LP is None:
        return None
    import numpy as np
    lp, ft, ids = LP

    def weigh(hs, he, right, wrong):
        a, z = max(0, hs - ctx), min(len(heard), he + ctx)
        if z <= a:
            return None
        f0 = int(np.searchsorted(ft, (times[a - 1] + times[a]) / 2 if a else times[a]))
        f1 = int(np.searchsorted(ft, (times[z - 1] + times[z]) / 2 if z < len(heard) else times[z] - 1e-6))
        for _ in range(12):   # at the edge of the recording (or of this ayah): the silence around it, never another sound
            if a == 0 and 0 < f0 and not lp[f0 - 1].argmax(): f0 -= 1
            if z == len(heard) and f1 < len(lp) and not lp[f1].argmax(): f1 += 1
        w = lp[f0:f1]
        if len(w) < 4:
            return None
        fit = lambda opts: max(_fit(w, [ids[c] for c in heard[a:hs] + o + heard[he:z]]) for o in opts)
        r, x = fit(right), fit(wrong)
        return None if max(r, x) == -np.inf else x - r > margin
    return weigh


def _is_echo(note, exp):
    """The bounce of a qalqalah letter at a stop is sometimes written as that letter again: not a mistake."""
    if note.get("rule") not in ("added", "letter"):
        return False
    got = "".join(c for c in str(note.get("heard") or "") if c not in HARAKAT and c != "ڇ")
    want = "".join(c for c in str(note.get("expected") or "") if c not in HARAKAT and c != "ڇ")
    if not got or set(got) - QALQALAH or len(set(got)) != 1:
        return False
    L = got[0]
    if note["rule"] == "letter" and want and want.replace(L, "") != "":
        return False
    return (L + "ڇ") in exp


def _sim(a, b):
    import difflib
    if not a or not b:
        return 0.0
    return difflib.SequenceMatcher(None, a, b, autojunk=False).ratio()


def follow(surah, ayah, start, heard, probs, times, strict=False):
    """Hifz mode: how far into the ayah (from word `start`) the audio so far has got."""
    start = int(start)
    allw = _words(surah, ayah)
    # context: the word just before `start` (or the previous ayah's last word) soaks up any leftover audio of it.
    ctx = allw[start - 1] if start > 0 else (_words(surah, int(ayah) - 1)[-1] if int(ayah) > 1 else None)
    return _follow_core(allw, start, ctx, heard, times, 0.5, 6.0)


def expected_ph(surah, first, last):
    """DEV: the expected phoneme string of each ayah (to compare with what the model heard)."""
    out = []
    for a in range(int(first), int(last) + 1):
        w = _words(int(surah), a)
        out.append({"ayah": a, "words": w, "ph": imam.expected(w).phonemes})
    return json.dumps(out, ensure_ascii=False)


def _follow_core(allw, start, ctx, heard, times, min_frac=0.0, max_rate=0.0):
    """How far into a list of words (from `start`) the audio so far has got.
    A word only counts as recited when what was heard there resembles it (similarity >= 0.5),
    so silence or noise never reveals words. Correctness is judged later on the whole text by check()."""
    words = allw[start:]
    empty = json.dumps({"words": [], "covered": 0, "total": len(words)})
    if not words or len(heard) < 2:
        return empty
    # The match is tried with and without the context word, and the one that recognises more words is kept.

    # Only the words the heard sound can plausibly reach are aligned. Matching a short stretch against the whole rest of a
    # long ayah scatters its sounds over later words (muddled word edges, stalls) and is slow.
    budget, n = 1.5 * len(heard) + 10, 0
    for w in words:
        if n >= 2 and budget <= 0:
            break
        budget -= 1.6 * sum(1 for c in w if c not in HARAKAT)
        n += 1
    words_used = words[:n]

    def _cover(cw):
        seq = list(cw) + words_used
        full = imam.expected(seq)
        try:
            b = imam._boundaries(full.phonemes, heard)
        except Exception:
            return 0, None, None, 0, []
        off = len(cw)
        spans = full.spans[off:]
        sims = [_sim(full.phonemes[a:z], heard[b[a]:b[z]]) for a, z in spans]
        # the ayah's last word is often held longer (madd at the stop), so it gets a lower bar
        good = [x >= (0.35 if k == len(sims) - 1 else 0.5) for k, x in enumerate(sims)]
        # anchor: the first word must match, or two words in a row must match, before anything is revealed
        anchored = good[0] or any(good[k] and good[k + 1] for k in range(len(good) - 1))
        cov = 0
        if anchored:
            run = 0
            a0 = good.index(True)   # words before the first match (a cut mid-word) don't count against the run
            for k, x in enumerate(good):
                if x:
                    run += 1
                    # a word far ahead only counts when most of the words since the first match matched too (not a chance match on a short tail)
                    if min_frac and run < min_frac * (k - a0 + 1):
                        continue
                    cov = k + 1
            # and nobody recites faster than max_rate words a second
            if max_rate and times:
                cov = min(cov, int(times[-1] * max_rate) + 1)
        return cov, full, sims, off, good

    tries = [_cover([ctx])] if ctx else []
    if not ctx or start > 0:   # the no-context try only mid-ayah, where leftover sound can only be from the same ayah
        tries.append(_cover([]))
    # When little matched, the audio may still begin with several words already revealed (the cut was made too early):
    # let those soak up the leftover sound by giving the alignment the last few words before `start` as context.
    if start > 1 and len(heard) >= 25 and max([t[0] for t in tries] or [0]) < 3:
        tries.append(_cover(allw[max(0, start - 5):start]))
        if start > 5 and max(t[0] for t in tries) < 3:
            tries.append(_cover(allw[max(0, start - 10):start]))
    covered, full, sims, off, good = max(tries, key=lambda x: x[0])
    if not covered:
        return empty
    wt = _word_times(full, heard, list(times))[off:]
    out = [{"word": words[k], "heard": sims[k] >= 0.5, "sim": round(sims[k], 2), "t": wt[k]} for k in range(covered)]
    nxt = wt[covered] if covered < len(wt) else None
    return json.dumps({"words": out, "covered": covered, "total": len(words), "next": nxt}, ensure_ascii=False)


def judge_many(surah, first, last, partial, heard, probs, times, strict=False):
    """Hifz mode, after Stop: one model pass over the whole session.
    The heard sounds are aligned against the expected sounds of ayat first..last (plus `partial` words of the next ayah),
    which gives each ayah its own stretch of the recording; each stretch is then checked like a single ayah."""
    surah, first, last, partial = int(surah), int(first), int(last), int(partial)
    seqs = [(a, _words(surah, a)) for a in range(first, last + 1)]
    if partial:
        seqs.append((last + 1, _words(surah, last + 1)[:partial]))
    refs = [imam.expected(w) for _, w in seqs]
    cat = "".join(r.phonemes for r in refs)
    times, probs = list(times), list(probs)
    try:
        b = imam._boundaries(cat, heard)
    except Exception:
        return json.dumps([{"ayah": a, "words": [], "score": 0} for a, _ in seqs])
    out, pos = [], 0
    for (a, w), r in zip(seqs, refs):
        A, Z = pos, pos + len(r.phonemes)
        pos = Z
        h0, h1 = b[A], b[Z]
        if h1 - h0 < 2:
            out.append({"ayah": a, "words": [], "score": 0})
            continue
        try:
            res = json.loads(_check_words(w, heard[h0:h1], probs[h0:h1], times[h0:h1 + 1], strict))
        except Exception:
            res = {"words": [], "score": 0}
        res["ayah"] = a
        res["span"] = [times[h0], times[min(h1, len(times) - 1)]]
        out.append(res)
    return json.dumps(out, ensure_ascii=False)


def check(surah, ayah, heard, probs, times, strict=False):
    return _check_words(_words(surah, ayah), heard, probs, times, strict)


def _joined_start(words, heard):
    """What to put back in front of a recording that starts inside the text with a hamzat wasl said joined (r-raheem, not
    ar-raheem): in the text that hamza is silent, so leaving it out is right; starting on it is right too."""
    if not (words and heard and words[0].startswith("\u0671")):
        return ""
    ph = imam.expected(words).phonemes
    if ph[:1] != "\u0621" or heard[0] == "\u0621":
        return ""
    return ph[:1] if heard[0] == ph[1:2] else ph[:2]


def _check_words(words, heard, probs, times, strict=False, jali_only=False, mid=False):
    """mid: the words start inside the text, not at its beginning"""
    times, said = list(times), heard
    pre = _joined_start(words, heard) if mid else ""
    if pre:
        heard, probs, times = pre + heard, [1.0] * len(pre) + list(probs), times[:1] * len(pre) + times
    imam.ONSET = 0 if strict else 3
    ref = imam.recited(words, heard, riwaya="hafs", times=times)
    try:
        res = imam.listen(ref, heard, heard_probs=list(probs), heard_times=times,
                          min_prob=0.2 if strict else 0.3, min_prob_jali=0.35 if strict else 0.7, langs=("en",),
                          weigh=None if jali_only else _weigher(heard, times, 1.0 if strict else 3.0))
    except (IndexError, KeyError, ValueError):   # a recording that stops part-way, or that is not this text, can leave the aligner without a match
        raise ValueError("Couldn’t line this recording up with the text. Recite from the first word, with nothing cut off, and try again.")
    if jali_only:   # text that is not from the Qur'an: only clear mistakes (a wrong, missing or added letter or vowel) count
        res = [dict(w, notes=[n for n in w["notes"] if n.get("severity") == "jali"]) for w in res]
        res = [dict(w, ok=not w["notes"]) for w in res]
    try:
        b = imam._boundaries(ref.phonemes, heard)
        spans = [(ref.phonemes[a:z], heard[b[a]:b[z]]) for a, z in ref.spans]
    except Exception:
        spans = [("", "")] * len(res)
    wt = _word_times(ref, heard, times)
    out = []
    for k, w in enumerate(res):
        exp, got = spans[k] if k < len(spans) else ("", "")
        if k == 0 and pre and got.startswith(pre):   # shown as it was said
            exp, got = exp[len(pre):], got[len(pre):]
        notes = [n for n in w["notes"] if not _is_echo(n, exp)]
        if len(notes) != len(w["notes"]):
            w = dict(w, notes=notes, ok=not notes)
        out.append({"word": w["word"], "ok": bool(w["ok"]), "expected": exp, "heard": got,
                    "t": wt[k] if k < len(wt) else None,
                    "madd": [{"name": m["name"]["en"], "heard": m["heard"]} for m in w["madd"]],
                    "notes": [n["msg"]["en"] for n in w["notes"]]})
    ok = sum(1 for w in out if w["ok"])
    return json.dumps({"words": out, "score": round(100 * ok / max(len(out), 1)), "heard": said,
                       "expected": ref.phonemes, "strict": bool(strict)}, ensure_ascii=False)


def check_window(surah, ayah, i0, i1, heard, probs, times, strict=False):
    """A few connected words of an ayah, heard on their own short stretch (the word before and after give the joined sounds)."""
    return _check_words(_words(int(surah), int(ayah))[int(i0):int(i1) + 1], heard, probs, times, strict, mid=int(i0) > 0)


def align(surah, ayah, heard, times):
    """Word timings of a reciter's recording of the whole ayah."""
    words = _words(surah, ayah)
    ref = imam.expected(words)
    return json.dumps(_word_times(ref, heard, list(times)))


def fractions(surah, ayah):
    """Fallback: each word's share of the ayah, by its length in the expected phonetic script."""
    ref = imam.expected(_words(surah, ayah))
    n = max(len(ref.phonemes), 1)
    return json.dumps([[a / n, z / n] for a, z in ref.spans])



# ---- duʿāʾ and hadith: the same engine on ordinary vowelled Arabic ----
_H = "\u064b-\u0652\u0670"          # harakat, shadda, sukun, dagger alif
_L = "\u0621-\u063a\u0641-\u064a\u0671"


LEX = {}


def _key(w):
    w = w.replace("\u0670", "").replace("\u06df", "").replace("\u06e1", "\u0652").replace("\u0640", "")
    w = re.sub("([\u064b-\u0650\u0652])(\u0651)", "\\2\\1", w)
    return w.replace("\u0671", "\u0627")


def to_words(text):
    """Best-effort: ordinary vowelled Arabic (as in the duʿāʾ and hadith data) → the Uthmani spelling the phonetiser reads."""
    t = text.replace("\u0640", "")
    t = re.sub("[\u06d6-\u06ed\u0615-\u061a]", "", t)
    t = re.sub("[^" + _L + _H + r"\s]", " ", t)           # punctuation, digits, Latin, ornaments
    out = []
    for w in t.split():
        if not re.search("[" + _L + "]", w):
            continue
        # a vowel written after a plain alif belongs to the letter before it:  لاَ → لَا
        w = re.sub("([" + _L + "])\u0627([\u064b-\u0652]+)", lambda m: m.group(1) + m.group(2) + "\u0627", w)
        w = re.sub("([\u064b-\u0650\u0652])(\u0651)", "\\2\\1", w)                    # shadda comes first: إِنَّا
        w = re.sub("\u064e?\u0627\u064b", "\u064b\u0627", w)                      # رَبَّاً → رَبًّا : the tanween sits on the letter
        w = re.sub("^([\u0648\u0641]\u064e?)?\u0628(?=\u0627\u0644)", lambda m: (m.group(1) or "") + "\u0628\u0650", w)   # بالإسلام : the bāʾ with no vowel is “bi”, never “ba”
        w = re.sub("([" + _L + "]\u0651?)\u0627", "\\1\u064e\u0627", w)                  # طانِ → طَانِ : a letter with no vowel before an alif
        w = re.sub("(\u064f\u0648)\u0627$", "\\1\u0627\u06df", w)                # the silent alif after the plural wāw: كَانُوا → كَانُوا۟
        if w.startswith("\u0627"):                       # a plain alif that starts a word is a hamzat wasl
            w = "\u0671" + w[1:]
        else:                                            # prefix + the article: بِالثَّلْجِ → بِٱلثَّلْجِ
            # (also two of them: وَبِالْإِسْلَامِ → وَبِٱلْإِسْلَـٰمِ)
            w = re.sub("^((?:[\u0648\u0641]\u064e)?[\u0628\u0643\u0641\u0648\u062a\u0633][\u064e\u0650\u064f]?)\u0627(\u0644\u0652?(?![\u064b-\u0651])|[" + _L + "]\u0652)", "\\1\u0671\\2", w)
        out.append(LEX.get(_key(w), w))      # the Qur'anic spelling of the same word, with its dagger alifs
    return out


_PTC = {}


def pt_lex(text):
    LEX.clear()
    LEX.update(json.loads(text))


def _pt(text):
    """The words of a text, each with its Uthmani-style spelling (n) and whether the engine can read it (ok)."""
    if text in _PTC:
        return _PTC[text]
    toks = []
    for tok in text.split():
        if not re.search("[\u0621-\u064a\u0671]", tok):
            continue
        n = to_words(tok)
        w = n[0] if n else ""
        ok = False
        if w:
            try:
                imam.expected([w]); ok = True
            except Exception:
                pass
        toks.append({"w": tok, "n": w, "ok": ok})
    if len(_PTC) > 20:
        _PTC.clear()
    _PTC[text] = toks
    return toks


def pt_prep(text):
    return json.dumps([{"w": x["w"], "ok": x["ok"]} for x in _pt(text)], ensure_ascii=False)


def pt_follow(text, start, heard, probs, times):
    toks = _pt(text)
    start = int(start)
    empty = json.dumps({"words": [], "covered": 0, "total": max(0, len(toks) - start)})
    ix = [k for k, x in enumerate(toks) if x["ok"]]
    pos = next((p for p, k in enumerate(ix) if k >= start), None)
    if pos is None or len(heard) < 2:
        return empty
    allw = [toks[k]["n"] for k in ix]
    r = json.loads(_follow_core(allw, pos, allw[pos - 1] if pos > 0 else None, heard, times, 0.5, 6.0))
    cov = r.get("covered", 0)
    if not cov:
        return empty
    last = ix[pos + cov - 1]
    words, j = [], 0
    for k in range(start, last + 1):
        if toks[k]["ok"]:
            x = r["words"][j]; j += 1
            words.append({"word": toks[k]["w"], "heard": x["heard"], "t": x["t"]})
        else:
            words.append({"word": toks[k]["w"], "heard": None, "t": None})
    return json.dumps({"words": words, "covered": last + 1 - start, "total": len(toks) - start, "next": r.get("next")}, ensure_ascii=False)


def pt_check(text, heard, probs, times, strict=False, mid=False):
    toks = _pt(text)
    ix = [k for k, x in enumerate(toks) if x["ok"]]
    res = json.loads(_check_words([toks[k]["n"] for k in ix], heard, probs, times, strict, True, mid))
    words, j = [], 0
    for x in toks:
        if x["ok"]:
            w = res["words"][j]; j += 1
            w["word"] = x["w"]
            words.append(w)
        else:
            words.append({"word": x["w"], "ok": None, "expected": "", "heard": "", "t": None, "madd": [], "notes": []})
    judged = [w for w in words if w["ok"] is not None]
    res["words"] = words
    res["score"] = round(100 * sum(1 for w in judged if w["ok"]) / max(len(judged), 1))
    return json.dumps(res, ensure_ascii=False)
