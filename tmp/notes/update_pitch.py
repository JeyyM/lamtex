from pathlib import Path
from docx import Document
from docx.oxml import OxmlElement
from docx.text.paragraph import Paragraph

root = Path(__file__).resolve().parents[2]
d = Document(root / 'notes.docx')
for p in d.paragraphs:
    for r in p.runs:
        r.text = r.text.replace('Version 7 — updated December 18, 2026', 'Version 8 — updated December 18, 2026')
anchor = next(p for p in d.paragraphs if p.text.startswith('4. Discovery:'))
items = [
('January 6 presentation: proposed teammate assignment', 'Heading 2'),
('Purpose: help management decide whether to authorize discovery and participate in the proposed rollout. Prepare an editable eight-slide deck for a 10–15 minute conversation, with a short demo and screenshots as backup. This is a suggested assignment, not yet accepted by the teammate. Confirm the meeting audience and available time with our sponsor first.', 'Normal'),
('Slide 1 — Purpose of today: confirm priorities, show the current system, and agree the next step. January 6 is a proposed kickoff, not a declared live launch.', 'List Bullet'),
('Slide 2 — Our understanding of Lamtex: orders, approvals, stock, deliveries, and collections across branches. Present pain points as questions to validate; avoid claiming measured savings or calling the boss a bottleneck.', 'List Bullet'),
('Slide 3 — One connected workflow: show a representative order moving through approval, warehouse preparation, delivery, and collection. Label demonstrated functionality versus unverified behavior. Use this as the point for a brief demo.', 'List Bullet'),
('Slide 4 — What we propose to deliver: concise scope groups, current system, discovery-led adjustments, training, and catalogue site. Distinguish minor changes from separately scoped major additions. OCR remains an optional idea to assess.', 'List Bullet'),
('Slide 5 — How implementation would work: discovery, data preparation, practice, controlled HQ pilot, and staged remote branches. State the January 10–30/31 internship constraint and proposed lighter January work. Intensive implementation follows return and readiness review.', 'List Bullet'),
('Slide 6 — What we need from Lamtex: sponsor or authorized delegate, coordinator, branch champions, data reviewers, and protected staff time. State each role’s actual contribution rather than listing titles alone.', 'List Bullet'),
('Slide 7 — Commercial proposal for discussion: setup and recurring charges, included locations/services, proposed trial start and duration, major-change/travel treatment, and acceptance process. Reconcile with our sponsor first. If retaining PHP 350,000 setup and PHP 50,000 monthly, label them proposed; do not present revised or earlier terms as accepted.', 'List Bullet'),
('Slide 8 — Decision and next steps: permission for bounded discovery, named coordinator, sample records, discovery dates, and the review meeting. Summarize what management is being asked to agree to today.', 'List Bullet'),
('Teammate owns the first slide draft, screenshot selection, short speaking notes, and demo rehearsal. The founder with deeper application knowledge reviews factual accuracy and technical claims. Both agree prices, scope, availability, and commitments before showing the deck. Set the draft deadline tonight, ahead of the joint rehearsal.', 'Normal'),
('Keep detailed module screenshots and FAQ material in an appendix. Use approved demo records, no credentials or identifiable customer/employee information. Check the room/display setup and bring a local PDF or screenshot backup in case connectivity fails. Avoid a feature-by-feature tour; leave time for management to speak.', 'Normal')
]
for text, style in items:
    el = OxmlElement('w:p'); anchor._p.addprevious(el)
    p = Paragraph(el, anchor._parent); p.style = style; p.add_run(text)
d.save(root / 'notes.docx')
