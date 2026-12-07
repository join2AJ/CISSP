/* LearNtime - Role decoder: Manager - GRC at GRAMAX Cybertech.
   Each line of the posting (LinkedIn, November 2026) is quoted, then translated into the actual work, the
   outputs, how it's judged, what it looks like at GRAMAX, where to practise here, and the interview question
   to expect. The learner rates each line Ready / Learning / Gap; ratings are saved with GRC progress. */
(function () {
  "use strict";
  const A = window.App, { esc, $, $$ } = A;

  const FACTS = [
    ["Position", "Manager - GRC"], ["Business / function", "GRAMAX Cybertech (GMR Group)"], ["Department", "Cyber Security"],
    ["Location", "Delhi in the description; Gurugram, Haryana on the listing. On-site, full-time"],
    ["Posted", "November 2026 on LinkedIn, over 100 applicants, \"actively reviewing\""],
    ["Company", "51 to 200 employees; protects critical infrastructure: airports, power and energy, utilities, manufacturing, maritime; works with leading OEMs"]
  ];
  const UNSAID = [
    ["Experience", "Not stated. The scope (Board reporting, SOC 1 and SOC 2, mentoring) usually means 8 to 12 years in security, with 4 or more in GRC or audit."],
    ["Certifications", "None listed. Expect at least one of ISO 27001 Lead Auditor or Lead Implementer, CISA, CISM, CRISC or CISSP. CISSP plus ISO 27001 LA covers most of the list."],
    ["Reporting line", "Not stated. In a company this size, most likely the Head of Cyber Security or the CISO, with a dotted line to GMR Group risk."],
    ["Team", "\"Mentor junior analysts\" suggests 2 to 5 analysts, possibly shared with client delivery."],
    ["Clients vs. itself", "The posting reads as GRAMAX's own GRC (its certifications, its audits). As an MSSP, much of that work also faces clients: their questionnaires, their audits of GRAMAX, their regulators."]
  ];

  // [key, title, exact line, plain words, work (what you actually do), outputs, how you're judged, at GRAMAX, practise [[label, href]], interview question, answer points]
  const LINES = [
    ["risk", "Enterprise Cyber Risk Management",
      "Provide strategic leadership in identifying, assessing, prioritizing, and mitigating cyber, technology, and privacy risks across the enterprise. Own the cyber risk framework and ensure integration with enterprise risk management (ERM). Lead complex risk assessments, threat modeling, and risk quantification initiatives.",
      "You decide how GRAMAX measures cyber risk, keep the risk register honest, and make sure cyber risks show up in the same language and on the same list as GMR's business risks.",
      ["Write and maintain the risk methodology: scales, appetite, who can accept what", "Run risk workshops with SOC, IT, OT, HR and finance owners; update the register monthly", "Threat-model new services (a new SIEM tenant, a new client onboarding, OEM remote access) before they go live", "Put money on the top risks: FAIR-style ranges (loss frequency × loss size), not just red/amber/green", "Feed the top 10 cyber risks into GMR Group ERM every quarter in their format"],
      ["Risk methodology document", "Risk register with owners, inherent and residual scores, treatment and due dates", "Threat models (STRIDE for IT, MITRE ATT&CK for ICS for OT)", "Quarterly ERM submission and risk appetite statement"],
      ["Every top risk has a named owner and a dated treatment plan", "Residual risk inside appetite, or formally accepted", "No surprises: incidents were already on the register"],
      "Risks unique to an MSSP: one breach of GRAMAX exposes many clients at once (shared SIEM, shared analysts, jump hosts into airport and power OT). Expect risks like tenant separation failure, SOC analyst insider risk, OEM access into OT, and concentration on one SIEM vendor.",
      [["Risk register", "#/grc/risks"], ["Risk management lesson", "#/grc/m2"], ["Risk matrix before and after", "#/grc/visuals/matrix"], ["Data flow canvas", "#/grc/dataflow/live"]],
      "How would you put a number on the risk of a client tenant breach in our SIEM?",
      ["Scope one scenario: an attacker or insider reads another client's data", "Estimate frequency from incidents, near misses and industry data as a range", "Estimate loss: contract penalties, lost renewals, regulator costs, response cost", "Run it as a range (FAIR or a simple Monte Carlo), show the 90th percentile", "Compare the cost of controls (tenant separation testing, PAM) against the reduction"]],
    ["gov", "Security Governance & Compliance Leadership",
      "Design, implement, and oversee enterprise-wide governance frameworks aligned with global standards (ISO 27001, NIST, COBIT, SOC 1/2, GDPR, DPDP, etc.). Ensure policies, standards, and procedures are consistently implemented and enforced.",
      "You build one control set that satisfies several standards at once, then make sure people actually follow it, not just that it exists on paper.",
      ["Keep a common control framework mapped to ISO 27001 Annex A, NIST CSF 2.0, COBIT 2019, SOC 2 criteria and DPDP", "Run the security steering committee: agenda, decisions, actions", "Check enforcement: sample access, changes, patching against policy; chase exceptions", "Maintain the legal and regulatory register (CERT-In directions, DPDP, client contracts)"],
      ["Common control framework and mapping", "Governance charter and RACI", "Steering committee packs and minutes", "Statement of Applicability"],
      ["One test of a control gives evidence for every framework it maps to", "Policy exceptions are few, approved and time-bound", "Audit findings about 'policy not followed' trend down"],
      "GRAMAX sells trust. Clients will ask for ISO 27001 and SOC 2 evidence before signing; GMR's own governance and Indian law (DPDP, CERT-In) sit on top. GDPR (and UK GDPR) matters for the UK and Singapore expansion.",
      [["Control workbench", "#/grc/controls"], ["Framework map", "#/grc/map/iso"], ["Statement of Applicability", "#/grc/soa"], ["Regulators and standards", "#/grc/landscape"], ["ISO 27001 lesson", "#/grc/m3"]],
      "We need ISO 27001, SOC 2 and DPDP. How do you avoid three separate programmes?",
      ["One control library, mapped once to each framework", "One owner and one test per control, evidence reused", "Frameworks differ in scope and reporting, not in the controls themselves", "Show the map to auditors so they test once", "Gaps unique to one framework (for example DPDP consent) handled as add-ons"]],
    ["privacy", "Data Protection & Privacy Oversight",
      "Lead data protection strategy including data classification, access control governance, privacy-by-design initiatives, and regulatory compliance. Act as a senior advisor on privacy risk, breach prevention, and regulatory exposure.",
      "You make sure GRAMAX knows what personal and client data it holds, who can touch it, that new services are designed with privacy in, and that it can prove DPDP compliance.",
      ["Run the classification scheme and make sure labels are used on real data (logs, reports, HR files)", "Quarterly access reviews for systems holding client logs and staff data", "Privacy review (DPIA style) for every new service or tool", "Keep the record of processing, notices, retention schedule and the breach playbook up to date", "Advise on DPDP: consent, Data Principal rights, processor contracts, cross-border transfers"],
      ["Data classification policy and data inventory", "Access review evidence", "Privacy impact assessments", "Record of processing and retention schedule"],
      ["No personal data found outside approved systems", "Access reviews complete and on time", "Every new project has a privacy review before go-live"],
      "SOC logs contain client staff names, IPs and sometimes customer data; HR holds Aadhaar and PAN. As a processor for clients and a fiduciary for staff, GRAMAX sits on both sides of DPDP. Most DPDP Rules obligations apply from May 2027.",
      [["Data sensitivity by department", "#/grc/visuals/data"], ["Indian privacy and cyber regulation", "#/grc/m7"], ["Breach reporting briefing", "#/grc/briefings/reporting"]],
      "Our SIEM stores client logs that contain personal data. Are we a Data Fiduciary or a Data Processor?",
      ["For client logs, mostly a processor: the client decides why and how", "So contracts must set purpose, retention, security and breach notice", "For our own staff data, we are the fiduciary", "Minimise: drop fields we don't need for detection, keep only as long as agreed", "Breach: tell the client fast so they can meet their own DPB and CERT-In duties"]],
    ["audit", "Audit & Certification Management",
      "Own and lead internal and external audits for certifications such as SSAE18 SOC 1, SOC 2, ISO 27001, and other regulatory or customer-driven audits. Interface directly with auditors and executive leadership.",
      "You run the audit calendar: get the company ready, manage the auditors, answer their questions with evidence, and close the findings.",
      ["Plan the year: ISO 27001 surveillance or recertification, SOC 2 Type II period, SOC 1 period, internal audits", "Pick and manage the audit firms: scope, cost, timetable", "Run the PBC (prepared by client) list: who gives what evidence by when", "Sit in walkthroughs, push back on wrong findings with evidence", "Track findings to closure and report status to leadership", "Handle client audits and security questionnaires"],
      ["Audit calendar", "PBC tracker", "Management responses to findings", "ISO certificate, SOC 1 and SOC 2 reports", "Questionnaire answer library"],
      ["Certificates kept, clean or near-clean opinions", "No repeat findings", "Client questionnaires answered in days, not weeks"],
      "SOC 1 (SSAE 18) matters if GRAMAX's services affect clients' financial reporting, for example managing access to their finance systems. SOC 2 covers the security of the managed SOC itself. Airport and power clients will also run their own audits of GRAMAX.",
      [["PBC list", "#/grc/pbc"], ["Evidence calendar", "#/grc/calendar"], ["Control testing", "#/grc/testing"], ["SOC reports lesson", "#/grc/m4"]],
      "An auditor raises a finding you think is wrong. What do you do?",
      ["Ask for the exact criterion and the evidence they relied on", "Bring your own evidence and the control description", "If they're right, agree a realistic fix and owner", "If not, escalate politely with facts before the report is final", "Either way, never argue in front of the client or the Board"]],
    ["ccm", "Continuous Control Monitoring & Assurance",
      "Oversee continuous monitoring programs to evaluate control effectiveness, maturity, and resilience. Drive automation of GRC metrics and reporting dashboards.",
      "Instead of testing once a year before the audit, you check key controls all the time, ideally automatically, and report their health.",
      ["Pick 10 to 20 key controls that can be checked by data: MFA coverage, EDR coverage, patch age, leavers removed, backups restored", "Pull the data automatically (SIEM, identity provider, EDR console, ticketing) into one dashboard", "Set thresholds and alert owners when a control drifts", "Score maturity once a year (for example CMMI levels 1 to 5)", "Test resilience: restore tests, failover, tabletop exercises"],
      ["Control health dashboard", "KRIs and thresholds", "Maturity assessment", "Automation scripts or GRC tool integrations"],
      ["Share of key controls monitored automatically", "Time from control failure to detection", "Fewer audit surprises"],
      "GRAMAX already runs a SIEM (Securonix) and SOC tooling: the same data can prove controls work, for example MFA failures, admin logons through the jump host only, and logging coverage of client sites.",
      [["Control testing", "#/grc/testing"], ["Control workbench", "#/grc/controls"], ["Metrics and reporting lesson", "#/grc/m10"]],
      "Which five controls would you monitor continuously first, and how?",
      ["MFA coverage: identity provider report, daily", "Leaver removal: HR leavers vs active accounts, daily", "EDR coverage: asset list vs EDR console, daily", "Privileged access only through PAM: SIEM rule for direct admin logons", "Backup success and monthly restore test results"]],
    ["exec", "Executive & Client Stakeholder Engagement",
      "Act as a trusted advisor to CXOs, Board members, clients, and regulators. Present risk posture, compliance status, and strategic recommendations clearly and concisely.",
      "You explain risk to people who have five minutes, and you're the person clients and regulators trust to tell them the truth.",
      ["Monthly one-page risk update for the CXOs", "Quarterly Board or risk committee paper", "Client security reviews and QBRs: answer their CISO's questions", "Regulator and auditor meetings", "Translate 'what we need' into cost, risk reduced and options"],
      ["Board paper", "CXO one-pager", "Client assurance pack", "Decision memos"],
      ["Decisions get made from your papers", "Clients renew; fewer escalations", "Regulators see a prepared organisation"],
      "Clients are airports, power utilities and GMR businesses: their own regulators (DGCA/BCAS, CEA, NCIIPC) and Boards will ask GRAMAX hard questions after any incident.",
      [["CEO and CFO guide", "#/grc/spend"], ["Budget planner", "#/grc/budget"], ["Where the GRC Manager sits", "#/grc/visuals/org"]],
      "Explain our top cyber risk to the Board in two minutes.",
      ["Name it in business words: 'a breach of our SOC exposes every client'", "Say how likely and how bad, as a range and in rupees", "What we already do, and what's left", "One decision you need from them, with cost", "What you'll report next time"]],
    ["strategy", "Strategic Organizational Contribution",
      "Align GRC initiatives with organizational strategy, business growth, and digital transformation goals. Safeguard brand value and support revenue enablement through trust and compliance assurance.",
      "GRC helps GRAMAX win and keep business: certifications and fast, credible answers open doors, especially for new markets.",
      ["Map upcoming business plans (new countries, sectors, services) to the compliance they'll need", "Get certifications in place before sales needs them", "Support bids: security sections of RFPs, compliance statements", "Review AI and automation projects for risk early"],
      ["Compliance roadmap tied to the business plan", "RFP and trust-centre content", "Risk input to new products"],
      ["Deals not delayed by compliance", "Certifications ready for new markets", "GRC seen as an enabler"],
      "Expansion to the UK and Singapore means UK GDPR, the UK Cyber Essentials expectations, and Singapore's PDPA and MAS guidance for fintech clients.",
      [["Regulators and standards", "#/grc/landscape"], ["Briefings", "#/grc/briefings"]],
      "How does GRC help us grow revenue?",
      ["Certifications shorten sales cycles", "A ready answer library wins RFPs", "Trust lets us charge for compliance-as-a-service", "Avoiding incidents protects renewals", "Give one concrete example from your experience"]],
    ["portfolio", "Program & Portfolio Management",
      "Oversee multiple high-impact GRC initiatives simultaneously. Provide mentorship to junior analysts and ensure delivery excellence across all GRC programs.",
      "You run several projects at once with a small team and grow that team.",
      ["Keep one plan of all GRC work: audits, remediation, new frameworks, tooling", "Weekly team check-in, monthly status to leadership", "Assign work by skill and growth; review analysts' work", "Train analysts on evidence, testing and writing findings"],
      ["GRC roadmap and status report", "Team skills matrix and development plans", "Templates and playbooks"],
      ["Milestones hit", "Analysts able to run audits alone within a year", "Low rework on deliverables"],
      "A 51 to 200 person company means a lean team: you will do hands-on work as well as manage.",
      [["Scenario rooms", "#/grc/rooms"], ["Field guide", "#/grc/guide"]],
      "Three deadlines collide: ISO surveillance, a client audit and a DPDP gap assessment. How do you plan?",
      ["List fixed external dates first", "Reuse evidence across all three", "Split work by analyst strengths, review daily", "Agree priorities with your manager in writing", "Ask early for help or a date change, never late"]],
    ["policy", "Policy Architecture & Regulatory Intelligence",
      "Lead policy lifecycle management, ensuring alignment with evolving regulatory requirements, industry standards, and emerging threat landscapes.",
      "You own the policy set end to end and watch for new laws and threats that should change it.",
      ["Keep a policy register: owner, version, approver, review date", "Annual review of every policy; faster when law or threats change", "Track regulatory changes: CERT-In advisories and directions, DPDP Rules, SEBI and RBI for fintech clients, sector rules", "Write short standards and procedures under each policy", "Get policies acknowledged by staff"],
      ["Policy register and policy set", "Regulatory change log", "Acknowledgement reports"],
      ["No policy past its review date", "Regulatory changes assessed within 30 days", "Staff can find and follow policy"],
      "Watch CERT-In, NCIIPC, DPDP Rules phases to May 2027, and the rules clients bring (airport security, power sector cyber guidelines).",
      [["Regulators and standards", "#/grc/landscape"], ["Library", "#/grc/library"], ["Exceptions register", "#/grc/exceptions"]],
      "A new CERT-In direction lands tomorrow. What happens?",
      ["Read it and log it in the regulatory register", "Assess impact on GRAMAX and on clients we serve", "Update the affected policy or procedure", "Tell owners and set dates", "Check it's working, then brief leadership"]],
    ["incident", "Incident Response & Crisis Management Support",
      "Provide senior-level guidance during cybersecurity incidents, breaches, and crisis events. Lead post-incident analysis and continuous improvement initiatives.",
      "In an incident the SOC fights it; you handle the obligations: who must be told, by when, what was promised in contracts, and what we learn afterwards.",
      ["Advise on notification duties: CERT-In within 6 hours, DPDP breach notices, client contract terms, sector regulators", "Keep the timeline and decisions log for later scrutiny", "Run the post-incident review: root cause, control gaps, actions", "Run tabletop exercises with executives twice a year"],
      ["Notification decisions and filings", "Post-incident review report", "Updated risks and controls", "Tabletop reports"],
      ["No missed regulatory deadline", "Lessons turned into fixed controls", "Exercises run on schedule"],
      "An MSSP incident may be the client's incident too. Each client contract may have its own clock, and airports and power clients may also report to NCIIPC and sector regulators.",
      [["Breach reporting briefing", "#/grc/briefings/reporting"], ["Incidents and continuity lesson", "#/grc/m9"], ["Scenario rooms", "#/grc/rooms"]],
      "Ransomware hits a client's IT through a site we monitor. Walk me through the first six hours from a GRC view.",
      ["Start the clock and the decision log", "Confirm facts with the SOC lead, not rumours", "Check CERT-In 6-hour and contract notice duties; agree who files", "Inform the client's CISO and our leadership", "Preserve evidence; plan the post-incident review"]],
    ["reporting", "Advanced Risk Reporting & Analytics",
      "Deliver executive-level dashboards, risk heatmaps, trend analyses, and actionable insights to support decision-making at the Board and CXO level.",
      "Numbers and pictures that show where risk is, whether it's getting better, and what to decide.",
      ["Build the risk heatmap (inherent vs residual)", "Track KRIs over time: open high risks, overdue actions, control health, audit findings", "Show trends, not just snapshots", "End every report with decisions needed"],
      ["Board dashboard", "Heatmaps", "KRI trend charts", "Quarterly insight memo"],
      ["Leaders use it to decide", "Fewer, clearer metrics", "Trends explained, not just shown"],
      "Data already exists in the SOC: incidents per client, MTTD and MTTR, coverage. Combining it with GRC data makes a strong story for clients too.",
      [["Risk register heatmaps", "#/grc/risks"], ["GRC desk", "#/grc"], ["Metrics and reporting lesson", "#/grc/m10"]],
      "What would your first Board dashboard show?",
      ["Top 5 risks with trend arrows", "Key control health, 5 to 8 metrics", "Audit and certification status", "Incidents and lessons", "Decisions needed and budget asks"]],
    ["tprm", "Vendor & Third-Party Risk Governance",
      "Lead third-party risk management (TPRM) including due diligence, ongoing monitoring, and contractual security requirements for vendors and partners.",
      "You make sure suppliers who touch GRAMAX or client data are checked before signing, held to security clauses, and watched afterwards.",
      ["Keep the vendor inventory with tiers by data and access", "Due diligence before onboarding: questionnaire, certificates, SOC reports", "Security and DPDP clauses in contracts: breach notice, audit rights, sub-processors, exit", "Annual reassessment of critical vendors; monitor news and ratings", "Manage OEM and partner remote access"],
      ["Vendor register", "Due diligence files", "Contract security schedule", "Reassessment reports"],
      ["No critical vendor without due diligence", "Every processor under a DPA", "Issues found before they become incidents"],
      "GRAMAX works with leading OEMs and a SIEM partner (Securonix). OEM engineers may need access to client OT, which is the highest-risk third-party path.",
      [["Vendor register", "#/grc/vendors"], ["TPRM lifecycle", "#/grc/visuals/tprm"], ["Third-party risk lesson", "#/grc/m6"], ["Data flow canvas", "#/grc/dataflow/live"]],
      "Our SIEM vendor won't give us a SOC 2 report. What now?",
      ["Ask why and what they can offer (ISO certificate, bridge letter, pen test summary)", "Send a targeted questionnaire on the risky areas", "Add contract terms: breach notice, audit rights", "Add compensating controls on our side", "Record the residual risk and get it accepted"]],
    ["culture", "Enterprise Training & Security Culture Development",
      "Sponsor and guide organization-wide cybersecurity awareness and executive training programs to build a strong risk-aware culture.",
      "People make or break controls; you make sure everyone knows their part and leaders model it.",
      ["Annual awareness plan: onboarding, phishing simulations, role-based training (SOC analysts, HR, finance)", "Executive briefings and tabletop exercises", "Measure: completion, phishing click and report rates", "Celebrate good reports; follow up on repeat clickers"],
      ["Awareness plan and content", "Phishing campaign results", "Executive session notes"],
      ["Completion over 95%", "Report rate rising, click rate falling", "Executives attend exercises"],
      "SOC analysts are high-value targets; client-facing staff handle sensitive reports by email. Training should fit those roles.",
      [["Scenario rooms", "#/grc/rooms"], ["Field guide", "#/grc/guide"]],
      "How do you know awareness training works?",
      ["Not completion alone", "Phishing report rate going up", "Fewer real incidents caused by people", "Spot checks: clean desks, data handling", "Behaviour after incidents"]]
  ];

  const YEAR = [
    ["Month 1", "Read everything: risk register, policies, last audit reports, client contracts. Meet each owner."],
    ["Month 2", "Fix the risk register and top 10 risks. Agree the audit calendar."],
    ["Month 3", "First CXO one-pager and Board paper. Start control monitoring for 5 controls."],
    ["Months 4 to 6", "SOC 2 Type II period running; ISO 27001 internal audit; vendor reassessments for critical suppliers."],
    ["Months 7 to 9", "ISO 27001 surveillance audit; tabletop exercise with executives; DPDP readiness for May 2027 deadlines."],
    ["Months 10 to 12", "SOC 2 and SOC 1 fieldwork; policy annual review; next year's plan and budget."]
  ];
  const WORDS = [
    ["ERM", "Enterprise risk management: the company-wide risk process cyber risk must plug into."],
    ["COBIT 2019", "ISACA's framework for governing enterprise IT: 40 governance and management objectives."],
    ["NIST CSF 2.0", "Six functions: Govern, Identify, Protect, Detect, Respond, Recover. Govern was added in 2024."],
    ["SSAE 18 SOC 1", "Auditor's report on controls that affect clients' financial reporting."],
    ["SOC 2 Type II", "Auditor's report on security (and other criteria) operating over a period, usually 6 to 12 months."],
    ["Risk quantification", "Expressing risk in money and probability, for example with FAIR or Monte Carlo ranges."],
    ["Threat modeling", "Structured 'what can go wrong' for a system: STRIDE, attack trees, MITRE ATT&CK (and ATT&CK for ICS)."],
    ["CCM", "Continuous control monitoring: checking controls by data, all the time, instead of once a year."],
    ["KRI", "Key risk indicator: a metric that warns risk is rising, with a threshold."],
    ["Privacy by design", "Building privacy into a system from the start: minimise, restrict, delete on time."],
    ["TPRM", "Third-party risk management: due diligence, contracts, monitoring and exit for suppliers."]
  ];
  const RATES = [["ready", "Ready", "I've done this and can show it"], ["learning", "Learning", "I know it, need practice"], ["gap", "Gap", "New to me"]];

  const st = () => { const S = A.state(); return (S.grcRole = S.grcRole || {}); };
  function view() {
    const R = st(), n = k => LINES.filter(l => R[l[0]] === k).length, ready = n("ready"), rated = LINES.filter(l => R[l[0]]).length;
    const gaps = LINES.filter(l => R[l[0]] === "gap" || R[l[0]] === "learning");
    return `<div class="page grc-role">
      <a class="kicker" href="#/grc">← Learn GRC · Career</a>
      <h1 class="h-display">The job, <em>line by line</em></h1>
      <p class="lede">GRAMAX Cybertech's <b>Manager - GRC</b> opening, decoded. Each line of the posting is quoted, then turned into the work you'd actually do, what you'd produce, how you'd be judged, what it means at GRAMAX, where to practise it here, and the interview question to expect. Rate yourself on each line to see your gaps.</p>
      <section class="card rl-facts"><h2>From the posting</h2><dl>${FACTS.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
        <h3>Not in the posting, so expect this</h3><dl>${UNSAID.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join("")}</dl>
        <p class="hint">These last points are an informed reading of the role, not GRAMAX's words. How certification works and who does what: <a href="#/grc/structure">Vision to procedures, and getting certified</a>. Common extra requirements (RBAC, SoD, JML, phishing platforms, cloud): <a href="#/grc/skills">Skills employers ask for</a>. Expect technical questions too: see <a href="#/grc/tech">Tech terms for GRC</a> (cloud models and who is responsible, Git and pull requests, SAP GRC, SIEM, PAM).</p></section>
      <section class="rl-score" aria-label="Your readiness"><div><b>${ready}/${LINES.length}</b><span>lines you're ready for</span></div><div><b>${n("learning")}</b><span>learning</span></div><div><b class="${n("gap") ? "bad" : ""}">${n("gap")}</b><span>gaps</span></div><div><b>${LINES.length - rated}</b><span>not rated yet</span></div>
        <i style="width:${Math.round(ready / LINES.length * 100)}%"></i></section>
      <nav class="rl-toc" aria-label="Accountabilities"><ol>${LINES.map((l, i) => `<li><a href="#rl-${l[0]}" data-rlj="${l[0]}"><span class="rl-dot rl-${R[l[0]] || "none"}" aria-hidden="true"></span>${i + 1}. ${esc(l[1])}</a></li>`).join("")}</ol></nav>
      ${LINES.map(([k, t, line, plain, work, outs, judged, at, prac, q, ans], i) => `<article class="card rl-card" id="rl-${k}">
        <span class="kicker">Accountability ${i + 1} of ${LINES.length}</span><h2>${esc(t)}</h2>
        <blockquote class="rl-line">${esc(line)}</blockquote>
        <p class="rl-plain"><b>In plain words:</b> ${esc(plain)}</p>
        <div class="rl-grid">
          <div><h3>The actual work</h3><ul>${work.map(w => `<li>${esc(w)}</li>`).join("")}</ul></div>
          <div><h3>What you produce</h3><ul>${outs.map(w => `<li>${esc(w)}</li>`).join("")}</ul><h3>How you're judged</h3><ul>${judged.map(w => `<li>${esc(w)}</li>`).join("")}</ul></div>
        </div>
        <p class="rl-at"><b>At GRAMAX:</b> ${esc(at)}</p>
        <p class="rl-prac"><b>Practise here:</b> ${prac.map(([l, h]) => `<a href="${h}">${esc(l)}</a>`).join(" · ")}</p>
        <details class="rl-q"><summary>Interview question: ${esc(q)}</summary><ol>${ans.map(a => `<li>${esc(a)}</li>`).join("")}</ol></details>
        <div class="rl-rate" role="radiogroup" aria-label="Your level for ${esc(t)}">${RATES.map(([v, l, d]) => `<button type="button" class="chip ${st()[k] === v ? "on rl-" + v : ""}" role="radio" aria-checked="${st()[k] === v}" data-rl="${k}:${v}" title="${esc(d)}">${l}</button>`).join("")}</div>
      </article>`).join("")}
      ${gaps.length ? `<section class="card rl-gaps"><h2>Your plan to close the gaps</h2><ol>${gaps.map(l => `<li><b>${esc(l[1])}</b> (${R[l[0]] === "gap" ? "gap" : "learning"}): ${l[8].map(([lab, h]) => `<a href="${h}">${esc(lab)}</a>`).join(", ")}</li>`).join("")}</ol></section>` : ""}
      <h2 class="h-section">A year in the job</h2>
      <ol class="rl-year">${YEAR.map(([m, d]) => `<li><b>${esc(m)}</b><span>${esc(d)}</span></li>`).join("")}</ol>
      <h2 class="h-section">Words from the posting to know cold</h2>
      <dl class="rl-words">${WORDS.map(([w, d]) => `<div><dt>${esc(w)}</dt><dd>${esc(d)}</dd></div>`).join("")}</dl>
      <p class="hint">Posting text quoted from the GRAMAX "Manager - GRC" listing on LinkedIn (November 2026), also on <a href="https://freehire.me/jobs/manager-grc-gramax-ob3qrx45" target="_blank" rel="noopener">freehire</a>. The breakdown, GRAMAX context and answers are LearNtime's reading of the role, not GRAMAX's.</p>
    </div>`;
  }
  function bind() {
    $$("[data-rl]").forEach(b => b.addEventListener("click", () => { const [k, v] = b.dataset.rl.split(":"), R = st(); R[k] = R[k] === v ? undefined : v; A.save(); A.rerender(); }));
    $$("[data-rlj]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); const el = document.getElementById("rl-" + a.dataset.rlj); if (el) { el.scrollIntoView({ behavior: "smooth", block: "start" }); el.setAttribute("tabindex", "-1"); el.focus({ preventScroll: true }); } }));
  }
  window.GRC_ROLE = { view, bind };
})();
