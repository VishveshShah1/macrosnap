"""Prints the text of a PDF (used by round2.js to check exported reports). Needs PyMuPDF."""
import sys

import fitz

sys.stdout.reconfigure(encoding='utf-8')
doc = fitz.open(sys.argv[1])
for page in doc:
    print(page.get_text())
