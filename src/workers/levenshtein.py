"""Pure-Python stand-in for the `Levenshtein` package (distance, opcodes, editops, ratio)."""


def _matrix(a, b):
    n, m = len(a), len(b)
    D = [list(range(m + 1))] + [[i] + [0] * m for i in range(1, n + 1)]
    for i in range(1, n + 1):
        ai, Di, Dp = a[i - 1], D[i], D[i - 1]
        for j in range(1, m + 1):
            c = Dp[j - 1] + (ai != b[j - 1])
            d = Dp[j] + 1
            e = Di[j - 1] + 1
            Di[j] = c if c <= d and c <= e else (d if d <= e else e)
    return D


def distance(a, b, *args, **kw):
    """Edit distance by Myers' bit-vector algorithm (Hyyro's form), using Python's big integers:
    one pass over b with a few whole-word operations, instead of filling an n x m table."""
    if len(a) < len(b):
        a, b = b, a
    m = len(b)
    if not m:
        return len(a)
    peq = {}
    for i, ch in enumerate(b):
        peq[ch] = peq.get(ch, 0) | (1 << i)
    mask = (1 << m) - 1
    high = 1 << (m - 1)
    pv, mv, score = mask, 0, m
    for ch in a:
        eq = peq.get(ch, 0)
        xv = eq | mv
        xh = (((eq & pv) + pv) ^ pv) | eq
        ph = (mv | ~(xh | pv)) & mask
        mh = pv & xh
        if ph & high:
            score += 1
        elif mh & high:
            score -= 1
        ph = ((ph << 1) | 1) & mask
        mh = (mh << 1) & mask
        pv = (mh | ~(xv | ph)) & mask
        mv = ph & xv
    return score


def _core(a, b):
    D = _matrix(a, b)
    i, j, ops = len(a), len(b), []
    while i > 0 or j > 0:  # tie order delete > replace > insert > match (matches rapidfuzz)
        if i > 0 and D[i][j] == D[i - 1][j] + 1:
            ops.append(("delete", i - 1, j)); i -= 1
        elif i > 0 and j > 0 and a[i - 1] != b[j - 1] and D[i][j] == D[i - 1][j - 1] + 1:
            ops.append(("replace", i - 1, j - 1)); i -= 1; j -= 1
        elif j > 0 and D[i][j] == D[i][j - 1] + 1:
            ops.append(("insert", i, j - 1)); j -= 1
        else:
            i -= 1; j -= 1
    ops.reverse()
    return ops


def editops(a, b):
    p = 0
    while p < min(len(a), len(b)) and a[p] == b[p]:
        p += 1
    s = 0
    while s < min(len(a), len(b)) - p and a[len(a) - 1 - s] == b[len(b) - 1 - s]:
        s += 1
    return [(t, x + p, y + p) for t, x, y in _core(a[p:len(a) - s], b[p:len(b) - s])]


def opcodes(a, b):
    ops = editops(a, b)
    res, i, j = [], 0, 0
    for tag, si, dj in ops:
        if si > i or dj > j:
            res.append(("equal", i, si, j, dj)); i, j = si, dj
        if tag == "replace":
            ni, nj = i + 1, j + 1
        elif tag == "delete":
            ni, nj = i + 1, j
        else:
            ni, nj = i, j + 1
        if res and res[-1][0] == tag and res[-1][2] == i and res[-1][4] == j:
            res[-1] = (tag, res[-1][1], ni, res[-1][3], nj)
        else:
            res.append((tag, i, ni, j, nj))
        i, j = ni, nj
    if i < len(a) or j < len(b) or (not res and (a or b)):
        res.append(("equal", i, len(a), j, len(b)))
    return res


def ratio(a, b):
    t = len(a) + len(b)
    if not t:
        return 1.0
    D = _matrix(a, b)  # indel distance for ratio
    n, m = len(a), len(b)
    L = [[0] * (m + 1) for _ in range(n + 1)]
    for i in range(1, n + 1):
        for j in range(1, m + 1):
            L[i][j] = L[i - 1][j - 1] + 1 if a[i - 1] == b[j - 1] else max(L[i - 1][j], L[i][j - 1])
    return 2 * L[n][m] / t

