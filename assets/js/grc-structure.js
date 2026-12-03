/* LearNtime - From vision to procedures (the governance cascade) and how certification works
   (ISO 27001, SOC 2, SOC 1 and others): steps, who does what, and whose job it is. */
(function () {
  "use strict";
  const A = window.App, { esc, $, $$ } = A;

  // [level, one line, what it is, GRAMAX example, who writes / approves, how often reviewed, must or should]
  const CASCADE = [
    ["Vision", "Where we want to be", "A short statement of the future the organisation is aiming for. It rarely changes.", "\"To be the most trusted cyber defence partner for India's critical infrastructure.\"", "Founders, CEO and Board", "Every 5 to 10 years", "Direction, not a rule"],
    ["Mission", "What we do, for whom, and how", "Why the organisation exists today and who it serves.", "\"We protect airports, power, utilities, manufacturing and maritime operators by monitoring and defending their IT and OT, around the clock.\"", "CEO and Board", "Every 3 to 5 years", "Direction"],
    ["Values", "How we behave", "The principles people should act by, especially when no rule covers the situation.", "Integrity with client data; tell the client the truth fast; safety before convenience in OT.", "Leadership", "Rarely", "Expected behaviour"],
    ["Goals", "Broad outcomes we want", "A few big targets that turn the mission into results, usually over 1 to 3 years.", "Be the default SOC partner for Indian airports; enter UK and Singapore; zero client breaches caused by GRAMAX.", "CEO and leadership team", "Yearly", "Targets"],
    ["Objectives", "Measurable steps to each goal", "Specific, measurable, time-bound results (SMART). ISO 27001 clause 6.2 requires measurable information security objectives.", "Achieve ISO 27001 and SOC 2 Type II by March 2027; MFA on 100% of admin accounts by June; CERT-In reports always within 6 hours.", "Leadership, with the CISO and GRC Manager for security objectives", "Yearly, tracked monthly", "Measured"],
    ["Strategy", "The plan to reach the objectives", "Choices about where to focus money and people, and what not to do.", "Build one control framework for ISO 27001, SOC 2 and DPDP; automate evidence from the SIEM; hire two GRC analysts.", "CISO, GRC Manager, approved by CEO and CFO", "Yearly", "Plan"],
    ["Policies", "What must happen, and why", "Short, high-level statements of intent approved by top management. They say what, not how. ISO 27001 clause 5.2 and control A.5.1.", "Information Security Policy: \"All access to client systems is approved, uses MFA and is reviewed every quarter.\"", "Written by the GRC Manager, approved by top management", "Yearly, or when law or risk changes", "Mandatory"],
    ["Standards", "The specific rules that make a policy measurable", "Mandatory technical or process requirements under a policy.", "Password and MFA standard: MFA for all remote and admin access; passwords at least 14 characters; sessions time out after 15 minutes.", "Security architects and GRC, approved by the CISO", "Yearly", "Mandatory"],
    ["Baselines", "The minimum secure setting for each system type", "A checklist of configuration settings, often based on CIS Benchmarks.", "Windows server baseline; firewall baseline; Securonix tenant baseline.", "IT and security engineering", "When versions change", "Mandatory"],
    ["Procedures", "Step by step, how to do it", "Who does what, in what order, with which tool. Detailed enough for a new joiner to follow.", "Leaver procedure: HR raises a ticket on the last day; IT disables SSO within 4 hours; the manager confirms laptop return; GRC samples monthly.", "Process owners (IT, HR, SOC), reviewed by GRC", "Yearly, or when the process changes", "Mandatory"],
    ["Guidelines", "Helpful advice", "Recommended good practice that people may adapt. Not enforced.", "Guidance on spotting phishing; tips for writing incident notes.", "Security team", "As needed", "Recommended"],
    ["Records and evidence", "Proof it happened", "Tickets, logs, approvals, reports and minutes created by following procedures. This is what auditors test.", "The leaver ticket with its timestamps; the access review sign-off; the CERT-In submission receipt.", "Created by everyone doing the work; kept by owners; checked by GRC", "Kept for the retention period", "Evidence"]
  ];
  const THREAD = "The golden thread: every procedure should trace up to a policy, every policy to an objective, every objective to a goal and the mission. If a procedure can't be traced up, ask why it exists. If an objective has no procedure under it, it won't happen. Auditors follow this thread from both ends.";

  // certification routes: [id, name, what you get, issued by, steps [[step, what happens, typical time]], cycle, notes]
  const CERTS = [
    ["iso", "ISO/IEC 27001", "A certificate that your information security management system (ISMS) meets ISO 27001. It's public: clients can verify it.", "An accredited certification body, for example BSI, TÜV SÜD, DNV, Bureau Veritas, Intertek or TÜV Nord. Check accreditation (NABCB in India, UKAS, ANAB; searchable on IAF CertSearch).", [
      ["Get a sponsor and budget", "Top management agrees why (client demand, risk, tenders), the scope and the budget. Without this, stop.", "2 to 4 weeks"],
      ["Define the scope", "Which locations, services, teams and systems are in, for example 'Managed SOC services from Delhi'. Clients will read the scope line on the certificate.", "1 to 2 weeks"],
      ["Gap assessment", "Compare what exists today against clauses 4 to 10 and the 93 Annex A controls.", "2 to 4 weeks"],
      ["Build the ISMS", "Policy, objectives, roles, risk method, risk assessment and treatment plan, Statement of Applicability, procedures, training.", "2 to 5 months"],
      ["Run it and keep records", "Operate the controls long enough to have evidence: access reviews, change records, incidents, training records. Most bodies want about 3 months of records.", "3 months or more"],
      ["Internal audit", "An independent internal or external auditor checks the whole ISMS (clause 9.2). Fix what they find.", "2 to 4 weeks"],
      ["Management review", "Top management reviews performance, risks and audit results, and records decisions (clause 9.3).", "1 meeting"],
      ["Choose the certification body", "Get two or three quotes; check accreditation and auditor experience in your sector.", "2 to 4 weeks"],
      ["Stage 1 audit", "Mostly a document review: is the ISMS designed properly and ready for Stage 2?", "1 to 2 days"],
      ["Stage 2 audit", "The main audit: interviews, sampling evidence, site visits. Findings are major or minor nonconformities, or observations.", "2 to 5 days"],
      ["Close nonconformities", "Root cause and corrective action for each finding. Majors must be closed before the certificate is issued.", "Up to 90 days"],
      ["Certificate issued", "Valid for 3 years, with the scope printed on it.", ""]
    ], "Surveillance audits in years 1 and 2, then a recertification audit before year 3 ends. Keep the ISMS running all year, not just before audits.", "ISO 27001:2022 is current; 2013 certificates had to transition by 31 October 2025."],
    ["soc2", "SOC 2", "Not a certificate: an attestation report by an independent CPA firm on your controls against the AICPA Trust Services Criteria. Shared privately with clients under NDA.", "A licensed CPA firm (AICPA). Many Indian audit firms deliver SOC reports through US-licensed affiliates.", [
      ["Decide scope and criteria", "Which services and systems; Security is mandatory, then choose Availability, Confidentiality, Processing Integrity or Privacy if clients need them.", "2 to 4 weeks"],
      ["Readiness assessment", "Map your controls to the criteria and find gaps (often done by a different firm or internally).", "4 to 8 weeks"],
      ["Fix gaps and write the system description", "Describe the service, boundaries, people, processes and controls. The auditor attests to this description.", "1 to 3 months"],
      ["Type I (optional first step)", "Auditor checks the design of controls at a single point in time.", "1 to 2 months"],
      ["Type II observation period", "Controls must run consistently over a period, usually 6 to 12 months (at least 3 for a first report).", "3 to 12 months"],
      ["Fieldwork", "Auditor samples evidence across the period and tests each control.", "3 to 6 weeks"],
      ["Report issued", "Opinion (unqualified is the goal), description, controls, tests and any exceptions. Clients' auditors read the exceptions closely.", ""]
    ], "Yearly: each new period starts when the last one ends, so there's no gap. Between reports, give clients a bridge letter.", "SOC 3 is a short public version. 'SOC 2 certified' is a common but wrong phrase."],
    ["soc1", "SOC 1 (SSAE 18)", "An attestation report on controls that affect your clients' financial reporting, used by their financial auditors.", "A licensed CPA firm.", [
      ["Check you need it", "Only if your service affects clients' financial statements, for example payroll processing, billing, or managing access to their finance systems.", "1 week"],
      ["Define control objectives", "You write the control objectives (for example 'access to client finance systems is restricted to authorised users').", "2 to 4 weeks"],
      ["Readiness and fixes", "Same pattern as SOC 2.", "1 to 3 months"],
      ["Type I, then Type II", "Design at a point in time, then operating effectiveness over a period.", "6 to 12 months"],
      ["Report issued", "Clients' auditors rely on it instead of auditing you themselves.", ""]
    ], "Yearly, aligned to clients' financial year where possible.", "SSAE 18 is the US attestation standard; ISAE 3402 is the international equivalent."],
    ["more", "Others you'll meet", "Often added once ISO 27001 is in place.", "Varies", [
      ["ISO/IEC 27701", "Privacy extension to ISO 27001 for PII controllers and processors; useful for DPDP and GDPR.", "Add-on to ISO 27001"],
      ["ISO 22301", "Business continuity management system.", "Separate certificate"],
      ["ISO/IEC 42001", "AI management system.", "Separate certificate"],
      ["PCI DSS", "Required if you store, process or transmit card data; assessed by a QSA.", "Yearly"],
      ["CSA STAR", "Cloud Security Alliance registry; Level 2 builds on ISO 27001 or SOC 2.", "With ISO 27001 or SOC 2"],
      ["CERT-In empanelled audit", "Security audits by CERT-In empanelled auditors, often required by Indian government and regulated clients.", "As required"],
      ["IEC 62443", "OT and industrial security certification for products, systems or service providers.", "Varies"]
    ], "", ""]
  ];
  // RACI for an ISO 27001 / SOC 2 programme
  const ROLES = ["Board / CEO", "CISO / Head of Cyber", "GRC Manager (you)", "Control owners (IT, HR, SOC)", "Internal audit", "Certification body / CPA firm"];
  const RACI = [
    ["Decide to certify, approve budget and scope", "A", "R", "C", "I", "I", ""],
    ["Approve the information security policy", "A", "R", "R", "C", "I", ""],
    ["Plan and run the programme end to end", "I", "A", "R", "C", "I", ""],
    ["Risk assessment and Statement of Applicability", "I", "A", "R", "C", "C", ""],
    ["Operate the controls day to day", "", "A", "C", "R", "", ""],
    ["Collect and organise evidence", "", "I", "R", "R", "", ""],
    ["Internal audit", "I", "I", "C", "C", "R", ""],
    ["Management review meeting", "A", "R", "R", "I", "C", ""],
    ["Choose and manage the auditor", "I", "A", "R", "", "", ""],
    ["External audit and opinion or certificate", "I", "C", "C", "C", "", "R"],
    ["Fix findings", "I", "A", "R", "R", "", ""]
  ];
  const RACI_K = { R: "Does the work", A: "Accountable, signs off", C: "Consulted", I: "Kept informed" };

  // personal certifications (for you, not the company)
  const PERSONAL = [
    ["CISSP", "ISC2", "5 years paid work in 2 or more of the 8 CISSP domains (a degree or approved credential can waive 1 year). Pass the exam at Pearson VUE, then get endorsed by a certified member. Associate of ISC2 if you pass without the experience.", "120 CPE credits every 3 years, annual fee"],
    ["ISO/IEC 27001 Lead Auditor / Lead Implementer", "Course and exam through an accredited training body (for example PECB, BSI, or IRCA-certified courses)", "Usually a 5-day course with an exam; full auditor status needs audit experience logged.", "Maintenance fees and CPD vary by body"],
    ["CISA, CISM, CRISC", "ISACA", "Pass the exam, then show 5 years of relevant experience (CISA: IS audit, control or security; CISM: security management; CRISC: IT risk), with some waivers. Apply within 5 years of passing.", "CPE each year and over 3 years"],
    ["CIPP/E, CIPM (privacy)", "IAPP", "Exam-based; useful for GDPR and DPDP-heavy roles.", "CPE every 2 years"]
  ];

  let cert = "iso";
  function view() {
    const C = CERTS.find(c => c[0] === cert);
    return `<div class="page grc-structure"><a class="kicker" href="#/grc">← Learn GRC · Understand</a>
      <h1 class="h-display">Vision to procedures, <em>and getting certified</em></h1>
      <p class="lede">How an organisation turns its vision into the procedures people follow every day, who writes and approves each level, and how certifications like ISO 27001 and SOC 2 are actually obtained: the steps, who does what, and whether it will be your job.</p>
      <nav class="filters" aria-label="On this page"><a class="chip" href="#/grc/structure" data-sj="gs-cascade">The cascade</a><a class="chip" href="#/grc/structure" data-sj="gs-cert">How to get certified</a><a class="chip" href="#/grc/structure" data-sj="gs-who">Whose job is it?</a><a class="chip" href="#/grc/structure" data-sj="gs-me">Your own certifications</a></nav>

      <h2 class="h-section" id="gs-cascade">From vision to procedures</h2>
      <p class="sub">Each level comes from the one above it. The top levels give direction; from policies down, things are mandatory and auditable.</p>
      <ol class="gs-cascade">${CASCADE.map(([lvl, one, what, ex, who, rev, kind], i) => `<li class="gs-lv gs-${kind.startsWith("Mandatory") ? "must" : kind === "Evidence" ? "ev" : kind === "Recommended" ? "opt" : "dir"}" style="--i:${i}">
        <details ${i === 6 ? "open" : ""}><summary><b>${esc(lvl)}</b><span>${esc(one)}</span><em>${esc(kind)}</em></summary>
          <dl><dt>What it is</dt><dd>${esc(what)}</dd><dt>At GRAMAX, for example</dt><dd>${esc(ex)}</dd><dt>Who writes and approves</dt><dd>${esc(who)}</dd><dt>Reviewed</dt><dd>${esc(rev)}</dd></dl></details></li>`).join("")}</ol>
      <p class="gs-thread">${esc(THREAD)}</p>
      <p class="hint">Quick test: a <b>policy</b> says <i>what</i> and is approved by top management; a <b>standard</b> makes it measurable; a <b>procedure</b> says <i>how</i>, step by step; a <b>guideline</b> is advice; a <b>record</b> proves it happened. Practise writing them with the <a href="#/grc/library">policy templates in the library</a>.</p>

      <h2 class="h-section" id="gs-cert">How to get certified</h2>
      <div class="filters" role="group" aria-label="Certification">${CERTS.map(c => `<button class="chip ${cert === c[0] ? "on" : ""}" data-gc="${c[0]}" aria-pressed="${cert === c[0]}">${esc(c[1])}</button>`).join("")}</div>
      <section class="card gs-route"><h3>${esc(C[1])}</h3><p><b>What you get:</b> ${esc(C[2])}</p><p><b>Who issues it:</b> ${esc(C[3])}</p>
        <ol class="gs-steps">${C[4].map(([s, w, t]) => `<li><div><b>${esc(s)}</b><span>${esc(w)}</span></div>${t ? `<small>${esc(t)}</small>` : ""}</li>`).join("")}</ol>
        ${C[5] ? `<p><b>After that:</b> ${esc(C[5])}</p>` : ""}${C[6] ? `<p class="hint">${esc(C[6])}</p>` : ""}
        ${cert === "iso" || cert === "soc2" ? `<p class="gs-time"><b>Realistic total:</b> ${cert === "iso" ? "6 to 12 months from start to certificate for a company of GRAMAX's size, faster if controls already exist." : "9 to 15 months to a first Type II report, because of the observation period."} Costs depend on scope, number of sites, headcount and the auditor; get three quotes.</p>` : ""}</section>

      <h2 class="h-section" id="gs-who">Whose job is it? Will it be mine?</h2>
      <div class="gs-answer card"><p><b>Short answer: yes, as GRC Manager you run it, but you don't own it alone.</b></p>
        <ul><li>The GRAMAX posting says it directly: <i>"Own and lead internal and external audits for certifications such as SSAE18 SOC 1, SOC 2, ISO 27001."</i> So planning the programme, building the ISMS documents, preparing evidence, managing the auditors and closing findings is your work.</li>
          <li><b>Top management is accountable.</b> ISO 27001 clause 5.1 puts leadership and commitment on top management; they approve the policy, the budget and the scope, and attend the management review.</li>
          <li><b>Control owners run the controls.</b> IT removes leavers, HR does background checks, the SOC handles incidents. You check they do, and that the evidence exists.</li>
          <li><b>You can't audit yourself.</b> Internal audit must be independent of the work it checks, and the certificate or report comes from an external body.</li>
          <li><b>The certificate belongs to the company</b>, not to you. If you leave, it stays. Your personal certifications are different (below).</li></ul></div>
      <div class="tbl-wrap"><table class="tbl gs-raci"><caption class="sr-only">Who does what in an ISO 27001 or SOC 2 programme</caption><thead><tr><th scope="col">Task</th>${ROLES.map(r => `<th scope="col" class="${r.includes("you") ? "me" : ""}">${esc(r)}</th>`).join("")}</tr></thead><tbody>
        ${RACI.map(([t, ...cells]) => `<tr><th scope="row">${esc(t)}</th>${cells.map((c, i) => `<td class="${c ? "r-" + c : ""} ${ROLES[i].includes("you") ? "me" : ""}" ${c ? `title="${RACI_K[c]}"` : ""}>${c ? `<b>${c}</b>` : ""}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
      <p class="hint">${Object.entries(RACI_K).map(([k, v]) => `<b>${k}</b> ${v}`).join(" · ")}. One A per row.</p>

      <h2 class="h-section" id="gs-me">Your own certifications</h2>
      <p class="sub">These are for you as a professional. You apply, pay (or your employer sponsors) and keep them current. They move with you between jobs.</p>
      <div class="gs-me">${PERSONAL.map(([n, by, how, keep]) => `<article class="card"><h3>${esc(n)}</h3><dl><dt>From</dt><dd>${esc(by)}</dd><dt>How to get it</dt><dd>${esc(how)}</dd><dt>To keep it</dt><dd>${esc(keep)}</dd></dl></article>`).join("")}</div>
      <p class="hint">For the GRAMAX role, CISSP plus ISO 27001 Lead Auditor covers most of the posting; CISA helps with the SOC 1 and SOC 2 audit side. Check each body's current rules before applying; they change. See also <a href="#/grc/role">the job, line by line</a> and the <a href="#/grc/soa">Statement of Applicability</a> tool.</p>
    </div>`;
  }
  function bind() {
    $$("[data-gc]").forEach(b => b.addEventListener("click", () => { cert = b.dataset.gc; A.rerender(); }));
    $$("[data-sj]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); const el = document.getElementById(a.dataset.sj); if (el) { el.scrollIntoView({ behavior: "smooth", block: "start" }); el.setAttribute("tabindex", "-1"); el.focus({ preventScroll: true }); } }));
  }
  window.GRC_STRUCTURE = { view, bind };
})();
