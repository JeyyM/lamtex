from pathlib import Path
from docx import Document
from docx.oxml import OxmlElement
from docx.text.paragraph import Paragraph

root = Path(__file__).resolve().parents[2]
d = Document(root / 'notes.docx')
replacements = {
'Version 4 — updated December 18, 2026': 'Version 5 — updated December 18, 2026',
'The planned third teammate, who lived near the site, has withdrawn.': 'The planned third teammate has withdrawn. He lived near the site, had startup experience, and teaches in warehouses in a similar industry; his departure removes relevant industry and training experience as well as local availability.',
'January conclusion remains unchanged: one available teammate with limited system knowledge is suitable for bounded discovery and preparation, not the originally envisaged full implementation. Do not recruit in a rush merely to preserve the January schedule. Confirm a workable February scope and client support before committing to additional staffing.': 'Updated capability assessment: both founders are computer science students who can use AI-assisted development. The teammate can investigate and implement fixes; the current gap is familiarity with this application and available delivery time, not an inability to code. January can include scoped fixes in the training environment alongside discovery, subject to handover and verification. Broad live rollout remains uncommitted while one founder is away.',
'Proposed division: the remaining teammate leads agreed discovery, scheduling, record collection, and issue documentation during the internship. The primary technical owner leads implementation after returning. Remote development or urgent support from Japan is not promised. Before departure, both should understand the demo and reporting process; independent production support requires demonstrated capability, not an assumed handover.': 'Proposed division: the remaining teammate can lead agreed discovery, coordination, and scoped development during the internship. The founder with deeper application knowledge prepares a handover before departure and resumes broader implementation after returning. Remote support from Japan is not promised. Assess application familiarity through representative fixes and workflow checks; do not classify the teammate as nontechnical. Protect time for testing rather than expecting simultaneous training, troubleshooting, and coding.',
}
for old, new in replacements.items():
    found = False
    for p in d.paragraphs:
        for r in p.runs:
            if old in r.text:
                r.text = r.text.replace(old, new); found = True
    if not found: raise RuntimeError(old)
anchor = next(p for p in d.paragraphs if p.text.startswith('Planning basis:'))
items = [
'December 18, 2026, update 5: Both founders confirmed as CS students capable of AI-assisted coding. Teammate may investigate and fix issues independently; application-specific knowledge transfer is the priority. Departed third member had startup and relevant warehouse-teaching experience. The missing capacity is especially training, industry knowledge, and local presence.',
'Practical handover exercise: have the teammate reproduce an issue, trace the affected workflow and data, implement a fix in training, check related behavior, and explain deployment/reversal. Quick interface fixes may be handled during a session; stock, payment, permission, or schema changes need checks before release. Ability to write a fix does not by itself establish that a live change is safe.'
]
for text in items:
    el = OxmlElement('w:p'); anchor._p.addprevious(el)
    p = Paragraph(el, anchor._parent); p.style = 'Normal'; p.add_run(text)
d.save(root / 'notes.docx')
