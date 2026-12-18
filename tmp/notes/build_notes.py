from pathlib import Path
from docx import Document
from docx.shared import Inches, Pt, RGBColor
from docx.oxml import OxmlElement
from docx.oxml.ns import qn

ROOT = Path(__file__).resolve().parents[2]
doc = Document()
sec = doc.sections[0]
sec.page_width, sec.page_height = Inches(8.5), Inches(11)
sec.top_margin = sec.bottom_margin = sec.left_margin = sec.right_margin = Inches(1)
for name in ['Normal', 'Title', 'Heading 1', 'Heading 2', 'List Bullet', 'List Number', 'Header', 'Footer']:
    style = doc.styles[name]
    style.font.name = 'Times New Roman'
    style.font.color.rgb = RGBColor(0, 0, 0)
    style.font.size = Pt(12)
    fonts = style.element.get_or_add_rPr().get_or_add_rFonts()
    for attr in list(fonts.attrib):
        if 'Theme' in attr:
            del fonts.attrib[attr]
    style.paragraph_format.space_after = Pt(6)
    style.paragraph_format.line_spacing = 1.1
doc.styles['Title'].font.size = Pt(18)
doc.styles['Heading 1'].font.size = Pt(15)
doc.styles['Heading 1'].paragraph_format.space_before = Pt(12)
doc.styles['Heading 2'].font.size = Pt(12)
for name in ['Heading 1', 'Heading 2']:
    doc.styles[name].paragraph_format.keep_with_next = True
for border in doc.styles['Title'].element.xpath('./w:pPr/w:pBdr/w:bottom'):
    border.set(qn('w:val'), 'nil')

def p(text, style=None):
    return doc.add_paragraph(text, style)
def h(text):
    doc.add_heading(text, 1)
def b(text):
    p(text, 'List Bullet')
def table(headers, rows, widths):
    t = doc.add_table(rows=1, cols=len(headers))
    t.autofit = False
    for i, width in enumerate(widths):
        t.columns[i].width = Inches(width)
    for i, text in enumerate(headers):
        t.rows[0].cells[i].text = text
    repeat = OxmlElement('w:tblHeader')
    t.rows[0]._tr.get_or_add_trPr().append(repeat)
    for row in rows:
        cells = t.add_row().cells
        for i, text in enumerate(row):
            cells[i].text = text
    for ri, row in enumerate(t.rows):
        row._tr.get_or_add_trPr().append(OxmlElement('w:cantSplit'))
        for i, cell in enumerate(row.cells):
            cell.width = Inches(widths[i])
            tcpr = cell._tc.get_or_add_tcPr()
            borders = OxmlElement('w:tcBorders')
            for edge in ['top','left','bottom','right']:
                e = OxmlElement('w:'+edge)
                e.set(qn('w:val'),'single'); e.set(qn('w:sz'),'4'); e.set(qn('w:color'),'D9D9D9')
                borders.append(e)
            tcpr.append(borders)
            if ri == 0:
                shade = OxmlElement('w:shd'); shade.set(qn('w:fill'),'EDEDED'); tcpr.append(shade)
            for para in cell.paragraphs:
                para.paragraph_format.space_after = Pt(4)
                if ri == 0:
                    para.paragraph_format.keep_with_next = True
                    for run in para.runs: run.bold = True
    p('')
    return t

p('Lamtex implementation game plan', 'Title')
p('Internal working notes for our two-person team')
p('Meeting: December 18, 2026, 8:00 p.m. Philippine time\nVersion 1 — prepared December 18, 2026')
p('Tonight’s goal: agree how we will approach January 6, what we can realistically deliver, and what we need Lamtex to commit to. This is an editable planning document, not a final quotation or a commitment to launch all six locations.')

h('1. Decisions for tonight')
p('Suggested 60-minute agenda. Fill in decisions and owners as we talk.')
table(['Time', 'Decision needed'], [
('10 min', 'Our capacity: weekly hours each, travel days, study constraints, and maximum unpaid discovery effort.'),
('10 min', 'January 6: meeting objectives, presentation, who leads, and what must be confirmed before travelling.'),
('15 min', 'Discovery: four core sessions, an optional fifth, participants, and expected outputs.'),
('15 min', 'Delivery: visit frequency, role-based training, remote branches, and a separate practice system.'),
('10 min', 'Commercial questions, division of work, and immediate actions.')
], [0.8, 5.7])
p('Decisions made tonight: __________________________________________________\n______________________________________________________________________\nNext review date: ____________________')

h('2. Our current position')
b('Two student founders based near DLSU/Taft; mostly available this term. We still need a schedule that works when academic demands increase.')
b('The system received earlier support from the second in command, but staff have not validated it through daily operations. Management commitment and operational readiness remain unconfirmed.')
b('January 6, 2027 is our intended management meeting and discovery kickoff at Valenzuela. It is not yet an agreed full operational launch.')
b('The quotation is preliminary. Earlier figures were PHP 900,000 and then PHP 350,000 setup, with PHP 50,000 monthly after the free period. Confirm which version the boss received and what, if anything, was accepted.')
b('The quoted scope covers four full branches and two warehouse-only locations. Obtain the actual six-site list, addresses, functions, staff counts, and contacts; repository demo branches are not a deployment list.')
b('Our preference: the four-month free period starts after roughly four discovery sessions and an agreed review. This timing must be included in the revised proposal and agreed with Lamtex.')

h('3. January 6: secure a workable agreement')
p('Before travelling, ask the second in command to confirm the boss’s attendance, which proposal he has seen, and whether a delegate can authorize discovery if he is unavailable.')
p('Proposed meeting sequence: understand the boss’s priorities; demonstrate one connected workflow; explain the discovery and tailoring approach; discuss commercial expectations; agree people, dates, and next steps.')
p('Suggested opening: “The earlier quotation was an initial proposal. We want to confirm your priorities and observe how work actually happens before finalizing the rollout and commercial terms. We propose four discovery sessions, followed by a review of the gaps, responsibilities, and implementation plan.”')
p('Leave with:')
b('A named Lamtex coordinator, departmental contacts, and an authorized decision-maker.')
b('Permission to observe work and review relevant forms and sample records; protected staff time for sessions.')
b('Discovery dates, a short appointment with the boss or authorized delegate, and a review meeting.')
b('A shared understanding that pricing, scope, trial dates, travel, and acceptance criteria still need to be finalized.')
p('If no one can authorize participation or schedule staff, hold the rollout rather than beginning open-ended implementation work.')

h('4. Discovery: understand work before changing it')
p('Proposed cadence: two HQ visits weekly for approximately two to three weeks. Wednesday/Saturday is only an example; choose days when the relevant employees and activities are present. Four core sessions plus a fifth if needed:')
table(['Session', 'Focus and evidence to collect'], [
('1. Orders and approvals', 'Follow a recent order. Capture pricing, credit checks, approvals, revisions, documents, and departmental handoffs.'),
('2. Warehouse', 'Observe receiving, stock records, reservations, loading, adjustments, and shortages. Confirm units and locations.'),
('3. Production and buying', 'Understand production triggers, BOM/material use, output, waste, supplier orders, and receiving.'),
('4. Delivery and collections', 'Trace scheduling, partial delivery, proofs, balances, payment recording, and commissions. Split this session if staff time is insufficient.'),
('5. Optional validation', 'Play back the complete workflow, resolve contradictions, and check branch differences and exception cases.')
], [1.6, 4.9])
p('For each process, record: trigger; person responsible; approval authority; input document; steps; stock/money/status changes; next recipient; exceptions; and the current source of truth. Ask staff to confirm our written understanding.')
p('Maintain one gap list: observed process, ERP behavior, consequence, proposed change, priority, owner, and verification status. Separate bugs and small adjustments from major new work. Collect samples early; finalize imports only after confirming field meanings and units.')

h('5. Understand the boss’s approval workload')
p('Request a focused 30–45 minute discussion first, rather than assuming access for full-day shadowing. Frame it around saving his time; avoid describing him as “the bottleneck” in the meeting.')
p('Suggested request: “Many decisions need your approval while you are busy elsewhere. Could we review what you approve and what information you need, so we can reduce repeated calls and make those decisions easier?”')
b('Ask which decisions require his judgment, which requests arrive incomplete, and which tasks repeat most often.')
b('Ask who can act when he is unavailable, whether he wants approval thresholds, and how urgent requests should reach him. Changes to authority need his agreement.')
b('Choose one approval problem to demonstrate using his actual information requirements. Software alone cannot remove waiting if every decision still requires the same unavailable approver.')

h('6. Training and visits')
p('After discovery, propose one scheduled HQ visit weekly, with an additional visit only for a defined need. During the live pilot, cover the start and critical operating periods by agreement. Daily attendance is not our default commitment.')
p('Using our estimate of 1.5 hours each way, each joint visit consumes six combined person-hours in travel. Group activities into useful visits and decide when one founder can attend while the other develops.')
b('Lamtex arranges the participants, devices, workspace, internet, and coverage for normal duties. We provide exercises and guidance.')
b('Start with a 60–90 minute task-based session, independent practice, then a 45–60 minute follow-up. These are planning estimates, not fixed training guarantees.')
b('Several small role groups may train in one day. Readiness means employees can perform representative tasks and exceptions independently, not simply attend a demonstration.')
b('Train departmental handoffs as well as individual screens. Provide short working guides early; create the final video library after workflows stabilize.')

h('7. Other branches: remote first')
p('Interview branch contacts early to identify differences. After HQ is stable, pilot remote onboarding with one branch before expanding further. Do not schedule all branches to go live simultaneously.')
b('Require a local champion and backup at each branch. They help colleagues, coordinate records, and escalate issues.')
b('Check devices and connectivity beforehand. In small Zoom sessions, demonstrate a task, then have employees share their own screens and perform it while we observe.')
b('One founder facilitates; the other records issues. Test normal tasks, exceptions, and cross-branch transactions where relevant.')
b('Provincial visits are not assumed. Agree their objective, duration, travel costs, and professional time before booking. Diagnose failed remote training before assuming a long trip is necessary.')

h('8. Keep practice separate from official records')
p('Use a separate training database and clearly marked training site. Practice must not alter live stock, send customer emails, or create real operational transactions. Use approved sample data and separate test integrations.')
p('Progress in three stages:')
b('Training: existing records remain authoritative. Staff practice and we fix gaps.')
b('Controlled live pilot: select a workflow and transaction group; agree the authoritative record, opening balances, cutoff, reconciliation owner, and treatment of shared stock.')
b('Expansion: extend scope after employees complete tasks independently and records reconcile. Retire old steps deliberately, process by process.')
p('Before live use, verify permissions, calculations, stock behavior, deployment, backup/recovery, and notification handling. Agree how to pause operations and reconcile transactions if a critical problem occurs. Do not promote a database containing practice transactions into production.')

h('9. Commercial and support decisions')
p('Discuss these internally, then finalize them with Lamtex. Do not ask the boss to invent a fair price before clarifying his priorities and what proposal he received.')
b('Price and scope: decide our target, minimum acceptable terms, included adjustments, and how larger requests are approved and priced. No unlimited feature promise.')
b('Trial: agree the discovery endpoint, trial start/end dates, acceptance criteria, review dates, and treatment of delays caused by staff or data availability.')
b('Responsibilities: specify who cleans and verifies data, who trains local users, included HQ visits, remote sessions, and provincial travel arrangements.')
b('Support: agree service hours, routine issue reporting, an urgent escalation route, and what acknowledgement versus resolution means. Revisit the preliminary 48-business-hour wording.')
b('Financial assumptions: hosting/services estimated by us at up to PHP 5,000 monthly, not a verified ceiling. Track actual costs and combined hours. Recurring revenue is conditional on acceptance and continuation.')
b('Scope boundary from the earlier offer: collections/payment tracking and commissions; customer invoicing, online payment collection, and statistical forecasting should not be silently included.')
p('Referral goal: after verified results, ask permission for a case study, a customer reference, and one relevant introduction. Referrals are potential upside, not guaranteed compensation for unpaid work.')

h('10. Divide the work and set the next checkpoint')
p('Suggested division: one founder leads client coordination, discovery, training, and issue triage; the other leads development, imports, deployment, and technical investigation. Both learn critical workflows and recovery procedures. Assign names tonight.')
table(['Action', 'Owner', 'Target'], [
('Confirm meeting attendance, decision authority, and quotation history with our sponsor.', 'TBD', 'Before Jan 6'),
('Request six-site roster, department contacts, sample forms, and staff availability.', 'TBD', 'Before discovery'),
('Prepare short pitch, connected demo, and discovery questions.', 'TBD', 'Before Jan 6'),
('Agree weekly capacity, travel budget, and maximum unpaid discovery commitment.', 'Both', 'Tonight'),
('Prepare training isolation and review technical readiness before staff practice.', 'TBD', 'Before training'),
('Hold discovery review; confirm gaps, revised offer, owners, and trial dates.', 'Both + Lamtex', 'After session 4 or 5')
], [3.8, 1.0, 1.7])
p('Continue when Lamtex provides access, a coordinator, decision authority, and a feasible plan. Pause or revise if participation is unavailable or the required work exceeds our agreed capacity. The January meeting is a decision about the next bounded step, not our entire startup’s future.')

h('11. Living notes and references')
p('Update this same document as the conversation develops. Preserve manual edits; mark suggestions separately from confirmed decisions. Replace outdated assumptions when clarified and record material decisions below.')
p('December 18, 2026: Initial version. Quotation confirmed preliminary; preferred trial starts after discovery; January 6 treated as an approval/discovery kickoff rather than a full launch. Visit schedule and commercial terms remain proposals.')
p('Planning basis: our conversation through December 18, 2026; preliminary “Lamtex Quotation v2 (1).pdf,” pages 1–5 and 13; COMPLETE_FEATURE_OVERVIEW.md as historical context, not proof of current functionality. No full production-readiness audit has been completed.')
p('Notes from tonight / later updates:\n______________________________________________________________________\n______________________________________________________________________\n______________________________________________________________________')

footer = sec.footer.paragraphs[0]
footer.alignment = 1
r = footer.add_run('Internal working draft — '); r.font.size = Pt(10)
field = OxmlElement('w:fldSimple'); field.set(qn('w:instr'), 'PAGE'); footer._p.append(field)
doc.core_properties.title = 'Lamtex implementation game plan'
doc.core_properties.subject = 'Editable internal meeting notes and rollout planning'
doc.core_properties.author = 'Lamtex project team'
doc.save(ROOT / 'notes.docx')
print(ROOT / 'notes.docx')
