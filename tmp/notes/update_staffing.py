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
        el = OxmlElement('w:p'); anchor._p.addprevious(el)
        p = Paragraph(el, anchor._parent); p.style = style; p.add_run(text)

replace('Version 2 — updated December 18, 2026', 'Version 3 — updated December 18, 2026')
replace('Two student founders based near DLSU/Taft; mostly available this term. We still need a schedule that works when academic demands increase.',
'Two student founders based near DLSU/Taft. The planned third teammate, who lived near the site, has withdrawn. The primary technical owner will be in Japan for an internship January 10–30 or 31, 2027; plan on no dependable availability during that period. The January workload must be reduced accordingly.')
replace('Proposed cadence: two HQ visits weekly for approximately two to three weeks. Wednesday/Saturday is only an example; choose days when the relevant employees and activities are present. Four core sessions plus a fifth if needed:',
'Full-team proposal after the primary technical owner returns: up to two HQ discovery visits weekly, subject to staff availability. During January 10–30/31, use the limited discovery plan above; the remaining teammate does not inherit a two-person workload. Four core sessions plus a fifth if needed:')
replace('Suggested division: one founder leads client coordination, discovery, training, and issue triage; the other leads development, imports, deployment, and technical investigation. Both learn critical workflows and recovery procedures. Assign names tonight.',
'Proposed division: the remaining teammate leads agreed discovery, scheduling, record collection, and issue documentation during the internship. The primary technical owner leads implementation after returning. Remote development or urgent support from Japan is not promised. Before departure, both should understand the demo and reporting process; independent production support requires demonstrated capability, not an assumed handover.')

row = d.tables[0].rows[1]
row.cells[1].paragraphs[0].runs[0].text = 'January staffing decision first: internship absence, loss of the third teammate, remaining teammate’s capacity, reduced scope, and whether to defer intensive work until February.'

before('2. Our current position', [
('January staffing change: proposed revised plan', 'Heading 2'),
('Confirmed constraint: the primary technical owner is unavailable for dependable work January 10–30/31. The remaining teammate must explicitly agree to the limited responsibilities below. Protect the internship and do not plan around unconfirmed evening support.', 'Normal'),
('Before January 6: explain the staffing and availability constraints to our sponsor, confirm what Lamtex expects, and prepare the teammate to run the agreed demonstration and capture workflow information.', 'List Bullet'),
('January 6: management discussion, authorization, appointment of a Lamtex champion, and agreement on a phased schedule. Present January as discovery/preparation, not an unsupported operational launch.', 'List Bullet'),
('January 7–9: use available time for one focused joint walkthrough or boss approval discussion if Lamtex can schedule it. Do not compress four discovery sessions or a full handover into these days.', 'List Bullet'),
('January 10–30/31: at most one prearranged discovery visit weekly as an initial proposal, only if the teammate can manage it. Otherwise work remotely or pause. Collect forms, interview staff, map branches, and document questions. Existing business records stay authoritative; no production migration, live replacement, or promised incident response dependent on the absent founder.', 'List Bullet'),
('After return: allow time to review the findings and test readiness before scheduling intensive training or live use. Early February is a planning window, not a committed launch date.', 'List Bullet'),
('Trial timing: propose starting the four-month period after discovery, the founder’s return, and a joint readiness review. Agree the calendar with Lamtex; do not let a January 6 kickoff automatically start the trial clock.', 'List Bullet'),
('If Lamtex requires full January operations: negotiate a narrower scope or later start. Additional support is an option only if a capable person is available, trained, affordable, and accountable. Do not assume recruiting someone will remove the knowledge gap immediately.', 'Normal'),
('Minimum pre-departure handover: a role/workflow map, short demo recording, safe training access, known gaps, discovery question template, and one issue log. Have the teammate demonstrate the tasks they will actually own. Share necessary access securely; never put passwords or keys in these notes.', 'Normal'),
('Suggested client wording: “I have a fixed internship from January 10 through the end of January. We can use January for discovery and data preparation with your coordinator, then schedule the intensive implementation after I return. We want to agree a timetable we can support reliably.”', 'Normal')])

before('Planning basis:', [
('December 18, 2026, update 3: Third teammate has withdrawn. Primary technical owner confirmed Japan internship January 10–30/31 and no dependable availability. Revised recommendation: January management alignment and bounded discovery; intensive implementation after return. This supersedes earlier assumptions of full two-person January availability. Lamtex agreement is pending.', 'Normal')])
d.save(path)
print(path)
