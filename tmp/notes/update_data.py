from pathlib import Path
from docx import Document
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.opc.constants import RELATIONSHIP_TYPE as RT
from docx.text.paragraph import Paragraph

root = Path(__file__).resolve().parents[2]
d = Document(root / 'notes.docx')
for p in d.paragraphs:
    for r in p.runs:
        r.text = r.text.replace('Version 5 — updated December 18, 2026', 'Version 6 — updated December 18, 2026')
anchor = next(p for p in d.paragraphs if p.text.startswith('8. Keep practice'))
items = [
('Data ownership and migration: January 6 agenda', 'Heading 2'),
('Ask management to name a trusted data coordinator and departmental reviewers. The coordinator gathers records and resolves missing information; authorized sales, warehouse, and finance staff verify their own data. One person need not know or approve everything. Give access appropriate to the task rather than blanket database administration.', 'Normal'),
('Start with master records: products/SKUs, units and specifications, current prices and branch/customer exceptions, customers and terms, suppliers, and relevant staff/branch assignments. Include materials and BOMs where production is in scope.', 'List Bullet'),
('Prepare opening operational records at an agreed cutoff: verified stock, outstanding customer balances, open orders, undelivered quantities, open purchases, and active production/transfers where relevant. Preserve links so opening balances and imported orders are not counted twice.', 'List Bullet'),
('Scope closed history separately: ask how many years/orders exist, whether records are digital or paper, and what reports or lookups need them. Do not promise to encode every historical order. Agree a useful period or preserve older records in an accessible archive. Reports must state their historical coverage.', 'List Bullet'),
('Division of work: Lamtex prepares and approves business records; we supply templates, field mapping, validation, and a tested import process. Review a small representative sample before bulk collection. Do not assume bulk import already exists or ask staff to retype usable spreadsheets.', 'Normal'),
('Import sequence: sample review, cleaned templates, trial import into training, departmental checks of counts/quantities/totals, correction and approval, then scheduled production import. Identify records by stable source IDs, retain originals, and capture transactions after the cutoff. Historical loads must not resend emails, deduct stock again, reopen paid balances, or release commissions.', 'Normal'),
('Useful January work during the internship: identify owners and sources, collect authorized samples, clean master records, and test mappings within the teammate’s capacity. Official opening balances are verified near the actual pilot date; they are not frozen weeks early.', 'Normal'),
('Reference: Microsoft distinguishes master data and open transactions and emphasizes planned testing and validation. ', 'Normal')
]
for text, style in items:
    el = OxmlElement('w:p'); anchor._p.addprevious(el)
    p = Paragraph(el, anchor._parent); p.style = style; p.add_run(text)
url = 'https://learn.microsoft.com/en-us/dynamics365/guidance/implementation-guide/data-management-configuration-data-migration/'
link = OxmlElement('w:hyperlink'); link.set(qn('r:id'),d.part.relate_to(url,RT.HYPERLINK,is_external=True))
r = OxmlElement('w:r'); t = OxmlElement('w:t'); t.text = 'Data migration guidance'; r.append(t); link.append(r); p._p.append(link)
anchor = next(p for p in d.paragraphs if p.text.startswith('Planning basis:'))
el = OxmlElement('w:p'); anchor._p.addprevious(el)
p = Paragraph(el, anchor._parent); p.style = 'Normal'; p.add_run('December 18, 2026, update 6: Added data coordinator and reviewer responsibilities, initial versus historical migration scope, trial imports, cutoff/reconciliation, and January preparation tasks. No full-history import has been promised.')
d.save(root / 'notes.docx')
