from pathlib import Path
from docx import Document
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.opc.constants import RELATIONSHIP_TYPE as RT
from docx.text.paragraph import Paragraph

root = Path(__file__).resolve().parents[2]
path = root / 'notes.docx'
d = Document(path)
for p in d.paragraphs:
    for r in p.runs:
        r.text = r.text.replace('Version 3 — updated December 18, 2026', 'Version 4 — updated December 18, 2026')

anchor = next(p for p in d.paragraphs if p.text.startswith('10. Divide the work'))
items = [
('Staffing recommendation for discussion', 'Heading 2'),
('Planning judgment, not an industry headcount benchmark: three core delivery people would be a healthier target for this staged six-location rollout. Two can support a narrower, slower HQ-first plan with strong client participation. A fourth person can help with data, testing, or overlapping branch training if workload warrants it. We do not yet know user counts, transaction volume, data quality, or branch differences well enough for a final staffing estimate.', 'Normal'),
('Technical lead: system behavior, fixes, deployment, imports, access controls, and recovery. AI-assisted development does not remove the need to verify business rules and support failures.', 'List Bullet'),
('Implementation lead: workflow discovery, priorities, client coordination, decision tracking, and rollout planning. This person needs business-process understanding, not just software familiarity.', 'List Bullet'),
('Training and support coordinator: hands-on exercises, guides, issue reproduction, staff follow-up, and branch champions. This role can be temporary or part-time during rollout; proximity alone does not qualify someone for it.', 'List Bullet'),
('Lamtex provides an executive sponsor or empowered delegate, one internal coordinator, a champion per site, and departmental experts who validate records and workflows. These are assigned responsibilities, not necessarily new full-time hires; one employee may cover multiple roles. Our team implements the software; Lamtex manages its staff and daily operations.', 'Normal'),
('Capacity matters more than names: three people available 10 hours each supply fewer hours than two available 25 hours each. Record actual weekly hours and backup coverage. A nominal third member cannot compensate for the absent primary technical owner unless they can independently perform the required technical work.', 'Normal'),
('January conclusion remains unchanged: one available teammate with limited system knowledge is suitable for bounded discovery and preparation, not the originally envisaged full implementation. Do not recruit in a rush merely to preserve the January schedule. Confirm a workable February scope and client support before committing to additional staffing.', 'Normal'),
('Tonight: map each responsibility to a named person, weekly capacity, backup, and the evidence they can perform it. Mark uncovered work and reduce or reschedule it. Consider a practical implementation/training person before another general coder if delivery capacity is the main gap.', 'Normal'),
('Reference: Microsoft’s project-team guidance describes leadership and business/technical responsibilities rather than a universal team size. The headcount recommendation above is specific to our planning assumptions. ', 'Normal')
]
for text, style in items:
    el = OxmlElement('w:p'); anchor._p.addprevious(el)
    p = Paragraph(el, anchor._parent); p.style = style; p.add_run(text)
url = 'https://learn.microsoft.com/en-us/dynamics365/guidance/implementation-guide/project-governance-project-organization'
link = OxmlElement('w:hyperlink'); link.set(qn('r:id'), d.part.relate_to(url, RT.HYPERLINK, is_external=True))
r = OxmlElement('w:r'); props = OxmlElement('w:rPr'); u = OxmlElement('w:u'); u.set(qn('w:val'),'single'); props.append(u); r.append(props)
t = OxmlElement('w:t'); t.text = 'Microsoft project organization guidance'; r.append(t); link.append(r); p._p.append(link)

anchor = next(p for p in d.paragraphs if p.text.startswith('Planning basis:'))
el = OxmlElement('w:p'); anchor._p.addprevious(el)
p = Paragraph(el, anchor._parent); p.style = 'Normal'; p.add_run('December 18, 2026, update 4: Added a provisional three-person delivery model, Lamtex-side responsibilities, capacity and backup checks, and the distinction between implementation staffing and day-to-day business management. No hiring decision has been made.')
d.save(path)
print(path)
