from pathlib import Path
from docx import Document
from docx.oxml import OxmlElement
from docx.text.paragraph import Paragraph

root = Path(__file__).resolve().parents[2]
path = root / 'notes.docx'
d = Document(path)

def replace(old, new):
    for p in d.paragraphs:
        if old in p.text:
            for r in p.runs:
                if old in r.text:
                    r.text = r.text.replace(old, new)
                    return
            raise RuntimeError('Text spans runs: '+old)
    raise RuntimeError('Not found: '+old)

def before(prefix, items):
    anchor = next(p for p in d.paragraphs if p.text.startswith(prefix))
    for text, style in items:
        el = OxmlElement('w:p')
        anchor._p.addprevious(el)
        p = Paragraph(el, anchor._parent)
        p.style = style
        p.add_run(text)

replace('Version 1 — prepared December 18, 2026', 'Version 2 — updated December 18, 2026')
replace('Suggested 60-minute agenda.', 'Suggested 75-minute agenda.')
agenda = [
'Our capacity and offer: weekly hours, study constraints, included work, unpaid effort limit, and what we cannot promise.',
'Before January 6: questions for the second in command, who asks them, and when we need answers.',
'Discovery and branch fit: HQ workflow validation, champions, branch differences, and who confirms decisions.',
'Schedule and delivery: proposed visit days, protected staff time, remote practice, and the first live pilot.',
'Failure scenarios and decisions: data errors, absent approvers, delays, support coverage, commercial boundaries, and next actions.'
]
for row, text in zip(d.tables[0].rows[1:], agenda):
    row.cells[0].paragraphs[0].runs[0].text = '15 min'
    row.cells[1].paragraphs[0].runs[0].text = text

before('2. Our current position', [
('Tonight’s outputs: one proposed weekly calendar; one message/question list for our sponsor; a clear offer and exclusions; named founder responsibilities; and conditions for continuing or pausing. Lamtex-dependent dates stay provisional until staff availability is confirmed.', 'Normal')])

before('Proposed meeting sequence:', [
('Questions for the second in command before January 6', 'Heading 2'),
('What does the boss understand about the system, setup price, recurring fee, free period, and January 6? What concerns caused the earlier delay? Has anything been accepted?', 'List Bullet'),
('Will the boss attend, for how long, and who else should join? If absent, who can authorize discovery, staff participation, and later workflow decisions?', 'List Bullet'),
('Can we have the six-site list, branch functions, staff/shift schedules, existing software, sample documents, and contacts? Which departments operate on our proposed visit days?', 'List Bullet'),
('Can management appoint an HQ champion and a contact per branch, reserve staff training time, and confirm suitable devices and internet? Are there known branch-specific procedures?', 'List Bullet')])

before('Require a local champion', [
('HQ is the first validated reference workflow, not proof that all branches work identically. Ask management which rules should be standard, then have each branch contact demonstrate actual exceptions before its rollout.', 'Normal'),
('Use a branch comparison sheet: manufacturing versus warehouse/sales activity; roles and approvals; product codes and units; pricing/credit; stock and transfers; truck versus container delivery; collections; forms; devices/connectivity; and hours. Mark each item “same,” “different,” or “unconfirmed,” with a local owner.', 'Normal'),
('When practice differs, distinguish a necessary local requirement from an informal workaround. Management decides company policy; we assess the software implications. A branch cannot be declared ready solely because HQ approves the design.', 'Normal')])

before('10. Divide the work', [
('What could go wrong: agree a response tonight', 'Heading 2'),
('No decision-maker or staff availability: use an authorized delegate, record the pending decision, and pause dependent work. Agree how client delays affect the trial calendar.', 'List Bullet'),
('Inaccurate or inconsistent records: Lamtex verifies opening stock, customer balances, product units, and outstanding transactions. Assign a reconciliation owner before live use.', 'List Bullet'),
('Contradictory feedback or continual additions: keep one shared issue list, classify requests, and have one Lamtex owner resolve priority and policy disputes before development.', 'List Bullet'),
('Internet failure, duplicate entries, or incorrect stock: agree the temporary operating record, incident contact, and reconciliation steps. Test concurrent users and repeated submissions before the pilot.', 'List Bullet'),
('A founder becomes unavailable or hosting fails: both founders need recovery knowledge and appropriate access. Agree support coverage and a fallback process that does not require round-the-clock availability.', 'List Bullet'),
('Staff can follow a demo but cannot work independently: arrange protected practice and check actual task completion. Delay expansion until the problem is understood and corrected.', 'List Bullet'),
('Implementation exceeds our capacity: review hours, spending, and unresolved gaps after discovery. Revise scope, sequence, price, or timing by agreement; do not silently absorb unlimited work.', 'List Bullet')])

before('Planning basis:', [
('December 18, 2026, update 2: Expanded tonight’s agenda, sponsor questions, branch validation approach, and failure scenarios. HQ-first remains the proposed approach; branch equivalence and visit dates require confirmation.', 'Normal')])
d.save(path)
print(path)
