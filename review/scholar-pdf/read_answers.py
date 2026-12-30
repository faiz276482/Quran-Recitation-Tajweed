#!/usr/bin/env python3
"""Print what a scholar wrote in a returned PDF: python3 review/scholar-pdf/read_answers.py <returned.pdf>     (needs PyMuPDF)
Reads the answer fields, and comments or drawings put on a page by hand (with the question they stand at). A flattened or scanned PDF has no fields: read its pages.
The numbers (A3, B7 …) belong to the PDF that was sent: read the questions in the returned file itself, not in a newer one.
What was written is a scholar's answer to judge and apply entry by entry with the owner; keep their name out of the repo unless they agreed."""
import re, sys
import pymupdf as fitz

d = fitz.open(sys.argv[1]); n = m = 0; at = "?"
for page in d:
    heads = [(b[1], b[4]) for b in page.get_text("words") if re.fullmatch(r"[ABCD]\d+", b[4]) and b[0] < 90]
    for w in page.widgets() or []:
        if (w.field_value or "").strip(): n += 1; print(f"{w.field_name} (page {page.number + 1}): {w.field_value.strip()}\n")
    for a in page.annots() or []:
        above = [h for h in heads if h[0] <= a.rect.y1]; text = (a.info.get("content") or "").strip() or page.get_textbox(a.rect).strip()
        m += 1; print(f"[{a.type[1]}] at {max(above)[1] if above else at} (page {page.number + 1}): {text or 'no text: look at the page'}\n")
    if heads: at = max(heads)[1]
print(f"{n} fields filled, {m} comments or marks")
if not d.is_form_pdf: print("This PDF has no fields any more (flattened or printed): read its pages.")
