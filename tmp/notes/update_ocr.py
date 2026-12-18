from pathlib import Path
from docx import Document
from docx.oxml import OxmlElement
from docx.text.paragraph import Paragraph

root = Path(__file__).resolve().parents[2]
d = Document(root / 'notes.docx')
for p in d.paragraphs:
    for r in p.runs:
        r.text = r.text.replace('Version 6 — updated December 18, 2026', 'Version 7 — updated December 18, 2026')
anchor = next(p for p in d.paragraphs if p.text.startswith('Import sequence:'))
items = [
('OCR idea: evaluate after seeing the records', 'Heading 2'),
('Possible future aid, not committed scope: photograph a document, extract its fields, suggest product matches, and have authorized staff review a draft before saving. Inspect representative documents first: handwritten/printed, languages, layouts, image quality, volume, and current encoding time. Prefer existing digital exports where usable.', 'Normal'),
('For pipes, match size, class, length, unit, and product code as well as name. Flag ambiguity and unknown products for review; never create a new SKU solely because OCR found no match. Review quantities, prices, customer identity, totals, and duplicate documents before posting. No automatic stock, balance, or payment changes from an unreviewed image.', 'Normal'),
('Tonight’s decision: who collects samples and what would justify a small prototype. Evaluate correction time and material field errors against manual entry; confirm document-handling permissions and processing costs before choosing a service. Do not add OCR to the January promise before evaluating it.', 'Normal')
]
for text, style in items:
    el = OxmlElement('w:p'); anchor._p.addprevious(el)
    p = Paragraph(el, anchor._parent); p.style = style; p.add_run(text)
anchor = next(p for p in d.paragraphs if p.text.startswith('2. Our current position'))
items = [
('Additional decisions for tonight', 'Heading 2'),
('Select one initial workflow and define evidence of success. Name who at Lamtex can approve company-policy changes when staff disagree. Set a weekly review for feedback and distinguish launch blockers, later improvements, and separately scoped additions.', 'Normal'),
('Agree what to do when a request exceeds the teammate’s authority or capacity during January: document it, avoid promising a date on the spot, and defer or seek the designated decision-maker. Set a discovery review where we can narrow scope, revise timing, or pause.', 'Normal'),
('Ask Lamtex what must be retained: printed forms, signatures, document numbers, approvals, and existing accounting records. These may be part of the workflow even after ERP adoption. Collect examples rather than assuming everything becomes paperless.', 'Normal')
]
for text, style in items:
    el = OxmlElement('w:p'); anchor._p.addprevious(el)
    p = Paragraph(el, anchor._parent); p.style = style; p.add_run(text)
d.save(root / 'notes.docx')
