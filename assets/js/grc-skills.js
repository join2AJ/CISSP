/* LearNtime - Skills employers ask for: access governance (RBAC, least privilege, SoD, JML), security awareness
   and phishing simulation platforms, and cloud (AWS, GCP, Azure) plus how SaaS products are built and operated.
   Explanations, hands-on exercises, what GRC checks and interview questions. */
(function () {
  "use strict";
  const A = window.App, { esc, $, $$ } = A;

  /* ---------- 1. Access governance ---------- */
  const ACCESS = [
    ["RBAC (role-based access control)", "Permissions are given to roles (Support agent, Developer, Billing admin), and people get roles, not individual permissions.", "Access is consistent and easy to review: check the role, then who has it.", "A role catalogue with an owner per role; no one has permissions outside a role; roles reviewed yearly."],
    ["Least privilege", "Everyone gets only the access they need for their job, for as long as they need it, and nothing more.", "Limits the damage from mistakes, insiders and stolen accounts.", "No shared admin accounts; production access is rare and time-limited; default role for new joiners is minimal."],
    ["Need to know", "Least privilege for information: you see data only if your task requires it.", "Protects confidential and personal data.", "Customer data access limited to support cases; logged and reviewed."],
    ["Segregation of duties (SoD)", "Split a risky process so one person can't complete it alone, for example request, approve and deploy.", "Prevents fraud and unnoticed errors.", "An SoD matrix of conflicting duties; conflicts found and removed, or a mitigating control (review, log) where they can't be."],
    ["JML (joiner, mover, leaver)", "The process that grants access when people join, changes it when they move role, and removes it when they leave.", "Most access audit findings are leavers who kept access or movers who kept old rights.", "Joiner access matches the approved role; movers lose old access; leavers disabled within the agreed time (often same day)."],
    ["Access review (recertification)", "Managers or system owners regularly confirm each person still needs their access.", "Catches access that crept in or was missed by JML.", "Quarterly for critical systems; signed off; removals actually done and evidenced."],
    ["Privileged access", "Admin and production access that can change systems or see all data.", "The keys to everything.", "PAM or just-in-time elevation, MFA, session logging, a short named list of admins."],
    ["Break-glass account", "An emergency admin account kept sealed for when normal access fails.", "Recover from outages or lockouts.", "Credentials vaulted, use alerts the security team, every use reviewed."]
  ];
  // SoD exercise: duties and which pairs conflict
  const DUTIES = [
    ["req", "Request a production change"], ["appr", "Approve a production change"], ["deploy", "Deploy to production"],
    ["vcreate", "Create a vendor in finance"], ["vpay", "Release vendor payments"],
    ["ugrant", "Grant user access"], ["urev", "Review user access"], ["logadm", "Administer audit logs"], ["prodadm", "Production admin"]
  ];
  const CONFLICTS = [["req", "appr", "The same person requests and approves their own change."], ["appr", "deploy", "Approver deploys the change they approved: no second pair of eyes after approval."],
    ["vcreate", "vpay", "Creating a fake vendor and paying it: classic fraud."], ["ugrant", "urev", "Reviewing access you granted yourself."], ["logadm", "prodadm", "A production admin who can also delete the audit logs can hide what they did."]];
  let sodSel = new Set(["req", "appr"]);
  // RBAC example for a SaaS company
  const RBAC_ROLES = ["Support agent", "Developer", "SRE / on-call", "Billing admin", "Security / GRC"];
  const RBAC_PERMS = [
    ["Read customer data (in a support case)", ["R*", "", "R*", "", ""]],
    ["Change code (via pull request)", ["", "W", "W", "", ""]],
    ["Approve a pull request", ["", "W", "W", "", ""]],
    ["Deploy to production", ["", "", "X*", "", ""]],
    ["Production database admin", ["", "", "X*", "", ""]],
    ["Issue refunds and change plans", ["", "", "", "W", ""]],
    ["Read audit logs", ["", "", "R", "", "R"]],
    ["Change audit log settings", ["", "", "", "", "W*"]]
  ];
  const JML = [
    ["Joiner", "HR confirms the hire and role in the HR system.", "Accounts created automatically from HR (SCIM or HRMS feed) with the role's default access only.", "Before day 1", "HR record, ticket or automation log, role assigned"],
    ["Mover", "HR records the role change.", "New role access added; old role access removed, not just added on top.", "Within 5 working days", "Ticket showing both the add and the removal"],
    ["Leaver", "HR records the last working day.", "SSO disabled, sessions revoked, tokens and keys rotated if they had them, laptop returned and wiped.", "Same day, or within 24 hours", "Disable timestamp vs HR exit date, device return record"],
    ["Review", "Every quarter.", "System owners confirm remaining access; anything unknown is removed.", "Quarterly", "Signed review, list of removals done"]
  ];

  /* ---------- 2. Awareness and phishing simulation ---------- */
  const PLATFORMS = [
    ["KnowBe4", "Large training library and phishing templates; a Phish Alert Button for reporting; measures a Phish-prone Percentage.", "Broad content, widely used, many integrations."],
    ["Proofpoint Security Awareness", "Training and simulations from an email security vendor; PhishAlarm report button; can connect reported mail to Proofpoint's email tools.", "Strong if the company already uses Proofpoint for email."],
    ["Hoxhunt", "Gamified, adaptive simulations that get harder for each person as they improve; focus on reporting rather than clicking.", "Builds the habit of reporting, measured per person."],
    ["Adaptive Security", "Newer platform using AI to simulate deepfake voice calls, SMS and email impersonating real executives.", "Prepares people for AI-driven social engineering."],
    ["Others", "Microsoft Defender attack simulation training, Cofense, SoSafe and others.", "Compare on content, languages, reporting and price."]
  ];
  const RUNBOOK = [
    ["Agree the programme", "Goal, audience, frequency and rules with HR and leadership: simulations are for learning, not punishment. Tell staff a programme exists, without saying when."],
    ["Connect users", "Sync users and groups from Entra ID, Google Workspace or your HR system (SSO and SCIM), so joiners and leavers update automatically."],
    ["Make sure simulations arrive", "Allow-list the platform's mail servers, or use Microsoft 365 Advanced Delivery or the Google equivalent, so the email filter doesn't block or pre-click test emails."],
    ["Install the report button", "Deploy the report add-in to Outlook or Gmail; route real reported emails to the SOC for triage."],
    ["Run a baseline", "One untrained campaign to everyone to measure the starting click and report rates."],
    ["Train", "Assign short training: everyone yearly at minimum, role-based modules for finance, HR, engineers and support; auto-enrol people who clicked."],
    ["Simulate regularly", "Monthly or quarterly, varied and realistic: email, SMS and voice where the platform supports it."],
    ["Measure and report", "Click, credential-submission and report rates, time to report, repeat clickers, trend by department; share monthly."],
    ["Follow up kindly", "Extra coaching for repeat clickers with their manager; praise and recognise good reporters."],
    ["Keep evidence", "Training completion, campaign results and follow-ups: ISO 27001 A.6.3 and SOC 2 CC1.4 and CC2.2 evidence."]
  ];
  const LURES = [["Courier or delivery", "\"Your parcel is held, pay ₹25 redelivery fee\""], ["HR and payroll", "\"Revised salary structure for FY 2026-27, sign by today\""], ["Tax", "\"GST or income tax refund pending, verify PAN\""],
    ["UPI and banking", "\"UPI collect request\" or \"KYC expiring, update now\""], ["IT and SaaS", "\"Your Microsoft 365 password expires today\", \"Shared document from Jira\""], ["CEO or vendor fraud", "Urgent payment or bank-detail change from a look-alike email, or a deepfake voice call"]];
  const ETHICS = ["No public shaming or league tables of clickers.", "Agree sensitive lures (bonuses, layoffs, medical, salary) with HR first, or avoid them.", "Don't use real colleagues' names in impersonation without their agreement.", "Treat results as personal data (DPDP): access limited, retention set, vendor under a DPA.", "Measure reporting at least as much as clicking: the goal is a fast report, not a perfect record."];

  /* ---------- 3. Cloud and SaaS ---------- */
  const CLOUD = [
    // [task, AWS, GCP, Azure, what GRC checks]
    ["Account structure", "Organizations, OUs, accounts", "Organization, folders, projects", "Management groups, subscriptions, resource groups", "Production separated from development; guardrails set at the top (SCPs, Org Policy, Azure Policy)."],
    ["Identity and roles", "IAM users, roles, policies; IAM Identity Center for SSO", "Cloud IAM roles (basic, predefined, custom); service accounts", "Entra ID with Azure RBAC; PIM for just-in-time admin", "Everyone through SSO with MFA; no long-lived personal access keys; few owners or admins; roles reviewed."],
    ["Audit logging", "CloudTrail", "Cloud Audit Logs", "Activity Log and Entra sign-in logs", "Enabled for all accounts and regions, sent to a protected place, kept 180 days or more (CERT-In), alerts for risky actions."],
    ["Configuration and posture", "AWS Config, Security Hub", "Security Command Center, Organization Policy", "Microsoft Defender for Cloud, Azure Policy", "Benchmarks (CIS) tracked; critical misconfigurations fixed on time; exceptions approved."],
    ["Threat detection", "GuardDuty", "Security Command Center threat detection", "Defender for Cloud", "Alerts flow to the SOC and are triaged."],
    ["Keys and secrets", "KMS, Secrets Manager", "Cloud KMS, Secret Manager", "Key Vault", "Encryption on by default; who can use or delete keys; secrets not in code."],
    ["Storage", "S3 buckets", "Cloud Storage buckets", "Blob Storage", "No public buckets unless intended; encryption; access logging."],
    ["Network", "VPC, security groups, NACLs", "VPC, firewall rules", "VNet, network security groups", "No open admin ports to the internet; production isolated."],
    ["Region (data residency)", "ap-south-1 Mumbai, ap-south-2 Hyderabad", "asia-south1 Mumbai, asia-south2 Delhi", "Central India (Pune), South India (Chennai)", "Customer data and backups in the promised region."]
  ];
  const SAAS = [
    ["Clients", "Web app, browser extension, desktop and mobile apps that customers install or open.", "Code signing, secure update channel, store publisher accounts protected with MFA."],
    ["Authentication", "Login for customers: password with MFA, or SSO with SAML or OIDC for enterprise customers; admin roles inside each customer account.", "MFA option, SSO for enterprise, session timeouts, brute-force protection."],
    ["API and backend services", "The servers that run the product logic, often split into services, running in containers or serverless functions.", "Secure coding, dependency scanning, rate limits, input validation, pen test."],
    ["Multi-tenancy", "Many customers share the same system; each record carries a tenant ID, or each customer gets a separate schema or database.", "Tenant isolation tested: one customer can never see another's data. The top SaaS risk."],
    ["Data stores", "Databases, file storage, caches, search indexes, queues.", "Encryption, backups and restore tests, access limited to services, retention and deletion."],
    ["Third-party services", "Email, payments, analytics, AI model providers, error tracking.", "Vendor due diligence, data sent minimised, DPAs, sub-processor list published for customers."],
    ["Environments", "Development, staging and production, kept separate.", "No real customer data in dev or staging unless masked; separate access."],
    ["CI/CD and infrastructure as code", "Code goes through pull requests, automated tests and deployment pipelines; infrastructure defined in Terraform or similar.", "Reviewed changes, protected main branch, pipeline secrets secured, infra changes reviewed like code."],
    ["Observability", "Logs, metrics and traces that show how the system behaves.", "Security events logged, logs protected and retained, alerts acted on."],
    ["Operations (SRE)", "On-call engineers, service level objectives, status page, incident response.", "Incident process with customer and CERT-In notification, post-incident reviews, uptime SLA reporting."],
    ["Support access", "How staff look at a customer's account to help them.", "Need-to-know, customer consent where possible, every access logged and reviewed."],
    ["Backups and DR", "Copies of data and a plan to restore service in another zone or region.", "RPO and RTO set and tested."],
    ["Customer data lifecycle", "Export on request, deletion on contract end, retention rules.", "Deletion actually happens, including backups within their retention."]
  ];

  const QUESTIONS = {
    access: [["Explain RBAC versus least privilege.", "RBAC is how you organise access (by role); least privilege is the rule for how much each role gets. You need both: roles that are themselves minimal."],
      ["A developer needs production database access to fix an outage. What do you do?", "Just-in-time access through PAM, approved by the on-call lead, time-limited, session recorded, reviewed afterwards. Not a standing admin role."],
      ["How do you prove leavers are removed on time?", "Compare the HR exit list with account disable timestamps for every leaver in the period; report any gap with the reason."]],
    aware: [["How would you set up a phishing programme from scratch?", "Agree rules with HR, sync users, allow-list, install the report button, baseline, train, simulate monthly, report click and report rates, coach repeat clickers."],
      ["What metric matters most?", "Report rate and time to report, alongside click rate. A fast report lets the SOC stop a real attack for everyone."],
      ["Someone complains a simulation was unfair. What now?", "Listen, check the lure against the agreed rules, adjust if it crossed a line, and remind everyone the goal is learning, not blame."]],
    cloud: [["What's the shared responsibility model?", "The provider secures the cloud (buildings, hardware, hypervisor); you secure what you put in it (data, identities, configuration, and in IaaS the OS)."],
      ["Name three things you'd check first in a new AWS account.", "Root account has MFA and no keys; CloudTrail on in all regions to a locked bucket; no public S3 buckets or open admin ports. Then SSO, GuardDuty and Security Hub."],
      ["What is the biggest risk in a multi-tenant SaaS?", "One customer seeing another customer's data. Ask how tenant isolation is enforced and tested."]]
  };

  let cloudCol = 0, ph = { sent: 200, clicked: 24, cred: 9, reported: 46 };
  const sodFound = () => CONFLICTS.filter(([a, b]) => sodSel.has(a) && sodSel.has(b));
  const terms = list => `<div class="tt-cards">${list.map(([n, what, why, check]) => `<article class="tt-card"><h3>${esc(n)}</h3><dl><dt>What it is</dt><dd>${esc(what)}</dd><dt>Why it matters</dt><dd>${esc(why)}</dd><dt>What GRC checks</dt><dd>${esc(check)}</dd></dl></article>`).join("")}</div>`;
  const qa = k => `<h3 class="sk-q-h">Interview questions</h3>${QUESTIONS[k].map(([q, a]) => `<details class="rl-q"><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join("")}`;
  const pct = (a, b) => b ? Math.round(a / b * 1000) / 10 : 0;

  function phishResult() {
    const c = pct(ph.clicked, ph.sent), s = pct(ph.cred, ph.sent), r = pct(ph.reported, ph.sent), ratio = ph.clicked ? Math.round(ph.reported / ph.clicked * 10) / 10 : ph.reported ? "∞" : 0;
    const verdict = r >= 60 && c <= 5 ? ["Strong culture", "ok"] : r >= 30 && c <= 15 ? ["Improving", "warn"] : ["Needs work", "bad"];
    return `<div class="sk-ph-out"><div><b>${c}%</b><span>clicked</span></div><div><b>${s}%</b><span>entered credentials</span></div><div><b>${r}%</b><span>reported</span></div><div><b>${ratio}</b><span>reports per click (resilience)</span></div>
      <p><span class="rg-st rg-${verdict[1]}">${verdict[0]}</span> ${c > 15 ? "Click rate is high: more role-based training and quicker feedback after a click." : r < 30 ? "Few people report: make the report button obvious, thank reporters, and show what reports caught." : "Keep raising difficulty and add SMS or voice simulations."} Common targets after a year: click under 5%, report over 60%.</p></div>`;
  }
  function view() {
    const found = sodFound();
    return `<div class="page grc-skills"><a class="kicker" href="#/grc">← Learn GRC · Practise</a>
      <h1 class="h-display">Skills employers <em>ask for</em></h1>
      <p class="lede">Three requirements that appear in GRC job postings, explained with what they mean in practice, a hands-on exercise, what an auditor or GRC lead checks, and the interview questions to expect.</p>
      <nav class="filters" aria-label="On this page"><a class="chip" href="#/grc/skills" data-skj="sk-access">Access: RBAC, least privilege, SoD, JML</a><a class="chip" href="#/grc/skills" data-skj="sk-aware">Awareness and phishing platforms</a><a class="chip" href="#/grc/skills" data-skj="sk-cloud">Cloud and how SaaS works</a></nav>

      <section id="sk-access" class="sk-sec"><h2 class="h-section">1. Access governance: RBAC, least privilege, SoD and JML</h2>
        <p class="rl-line">"Strong understanding of identity and access management principles (RBAC, least privilege, segregation of duties, JML processes)."</p>
        ${terms(ACCESS)}
        <h3>RBAC in a SaaS company (example)</h3>
        <div class="tbl-wrap"><table class="tbl sk-rbac"><thead><tr><th scope="col">Permission</th>${RBAC_ROLES.map(r => `<th scope="col">${esc(r)}</th>`).join("")}</tr></thead><tbody>
          ${RBAC_PERMS.map(([p, v]) => `<tr><th scope="row">${esc(p)}</th>${v.map(x => `<td class="${x ? "has" : ""}">${esc(x || "-")}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
        <p class="hint">R read, W write or change, X execute or deploy. <b>*</b> means only through just-in-time access or a support case, logged. Notice the separation: developers write code, but only on-call SREs deploy; billing can't touch code; GRC reads logs but can't be the production admin.</p>
        <h3>Try it: spot segregation-of-duties conflicts</h3>
        <p class="sub" style="margin-top:0">Tick the duties one person has. Conflicts appear below.</p>
        <div class="sk-sod" role="group" aria-label="Duties held by one person">${DUTIES.map(([k, t]) => `<label><input type="checkbox" data-sod="${k}" ${sodSel.has(k) ? "checked" : ""}> ${esc(t)}</label>`).join("")}</div>
        <div class="sk-sod-out" aria-live="polite">${found.length ? `<p class="df-alert"><b>${found.length} conflict${found.length > 1 ? "s" : ""}:</b></p><ul>${found.map(([a, b, why]) => `<li><b>${esc(DUTIES.find(d => d[0] === a)[1])}</b> + <b>${esc(DUTIES.find(d => d[0] === b)[1])}</b>: ${esc(why)} <i>Fix: split the duties, or add a mitigating control such as an independent review of every case, with the log.</i></li>`).join("")}</ul>` : `<p class="df-ok">No conflicts for this set of duties.</p>`}</div>
        <h3>The JML process</h3>
        <div class="tbl-wrap"><table class="tbl sk-jml"><thead><tr><th scope="col">Stage</th><th scope="col">Trigger</th><th scope="col">What happens</th><th scope="col">Target time</th><th scope="col">Evidence an auditor samples</th></tr></thead><tbody>
          ${JML.map(r => `<tr>${r.map((c, i) => i ? `<td>${esc(c)}</td>` : `<th scope="row">${esc(c)}</th>`).join("")}</tr>`).join("")}</tbody></table></div>
        <p class="hint">Maps to ISO 27001 A.5.15 to A.5.18 and A.8.2, SOC 2 CC6.1 to CC6.3, and workbench controls <a href="#/grc/controls/IAM-01">IAM-01</a>, <a href="#/grc/controls/IAM-02">IAM-02</a>, <a href="#/grc/controls/IAM-03">IAM-03</a>, <a href="#/grc/controls/IAM-04">IAM-04</a>. Test them in <a href="#/grc/testing/IAM-02">Control testing</a>.</p>
        ${qa("access")}</section>

      <section id="sk-aware" class="sk-sec"><h2 class="h-section">2. Security awareness and phishing simulation platforms</h2>
        <p class="rl-line">"Hands-on experience administering a security awareness or phishing simulation platform (Adaptive Security, KnowBe4, Hoxhunt, Proofpoint, or similar)."</p>
        <p>These platforms send realistic fake phishing (email, and on some platforms SMS or voice), teach people at the moment they click, assign short training, and measure behaviour over time. "Administering" means you run the platform: users, campaigns, training, reporting and the follow-up.</p>
        <div class="tt-cards">${PLATFORMS.map(([n, what, good]) => `<article class="tt-card"><h3>${esc(n)}</h3><dl><dt>What it is</dt><dd>${esc(what)}</dd><dt>Good for</dt><dd>${esc(good)}</dd></dl></article>`).join("")}</div>
        <h3>The admin runbook</h3>
        <ol class="gs-steps">${RUNBOOK.map(([s, w]) => `<li><div><b>${esc(s)}</b><span>${esc(w)}</span></div></li>`).join("")}</ol>
        <h3>Lures that work in India</h3>
        <ul class="sk-lures">${LURES.map(([k, v]) => `<li><b>${esc(k)}:</b> ${esc(v)}</li>`).join("")}</ul>
        <h3>Ethics and rules</h3><ul>${ETHICS.map(e => `<li>${esc(e)}</li>`).join("")}</ul>
        <h3>Try it: read a campaign's results</h3>
        <form class="sk-ph" id="skPh">${[["sent", "Emails delivered"], ["clicked", "Clicked the link"], ["cred", "Entered credentials"], ["reported", "Reported it"]].map(([k, l]) => `<label>${l}<input type="number" min="0" data-ph="${k}" value="${ph[k]}"></label>`).join("")}</form>
        <div id="skPhOut" aria-live="polite">${phishResult()}</div>
        <p class="hint">Evidence for ISO 27001 A.6.3 (awareness and training), SOC 2 CC1.4 and CC2.2, and workbench control <a href="#/grc/controls/PPL-03">PPL-03</a>. Reported emails also help the SOC: make sure real reports reach triage.</p>
        ${qa("aware")}</section>

      <section id="sk-cloud" class="sk-sec"><h2 class="h-section">3. Cloud environments and how SaaS products are built and operated</h2>
        <p class="rl-line">"Comfort with cloud environments (AWS, GCP, or Azure) and how SaaS products are built and operated."</p>
        <p>You don't need to be a cloud engineer. You need to know where the controls live in each cloud, read their evidence, and ask engineers the right questions. The three big clouds do the same things with different names.</p>
        <div class="filters" role="group" aria-label="Highlight a cloud">${["All", "AWS", "Google Cloud", "Azure"].map((n, i) => `<button class="chip ${cloudCol === i ? "on" : ""}" data-cc="${i}" aria-pressed="${cloudCol === i}">${n}</button>`).join("")}</div>
        <div class="tbl-wrap"><table class="tbl sk-cloud ${cloudCol ? "focus-" + cloudCol : ""}"><thead><tr><th scope="col">Security task</th><th scope="col" class="c1">AWS</th><th scope="col" class="c2">Google Cloud</th><th scope="col" class="c3">Azure</th><th scope="col">What GRC checks</th></tr></thead><tbody>
          ${CLOUD.map(([t, a, g, z, c]) => `<tr><th scope="row">${esc(t)}</th><td class="c1">${esc(a)}</td><td class="c2">${esc(g)}</td><td class="c3">${esc(z)}</td><td>${esc(c)}</td></tr>`).join("")}</tbody></table></div>
        <h3>How a SaaS product is built and run</h3>
        <p class="sub" style="margin-top:0">Follow a customer request: it starts in the browser or app, passes login, reaches the API, reads that customer's data, may call a third party, and every step is logged and monitored.</p>
        <ol class="sk-saas">${SAAS.map(([n, what, check]) => `<li><b>${esc(n)}</b><span>${esc(what)}</span><small><b>GRC checks:</b> ${esc(check)}</small></li>`).join("")}</ol>
        <p class="hint">See who is responsible for each layer in <a href="#/grc/tech">Tech terms for GRC</a>, and map a real product's flows on the <a href="#/grc/dataflow/live">data flow canvas</a>.</p>
        ${qa("cloud")}</section>
      <p class="hint">Related: <a href="#/grc/role">the GRC Manager job, line by line</a> · <a href="#/grc/structure">Vision to procedures, and getting certified</a>.</p>
    </div>`;
  }
  function bind() {
    const rr = () => A.rerender();
    $$("[data-sod]").forEach(c => c.addEventListener("change", () => { if (c.checked) sodSel.add(c.dataset.sod); else sodSel.delete(c.dataset.sod);
      const out = $(".sk-sod-out"), found = sodFound(); if (out) out.innerHTML = found.length ? `<p class="df-alert"><b>${found.length} conflict${found.length > 1 ? "s" : ""}:</b></p><ul>${found.map(([a, b, why]) => `<li><b>${esc(DUTIES.find(d => d[0] === a)[1])}</b> + <b>${esc(DUTIES.find(d => d[0] === b)[1])}</b>: ${esc(why)} <i>Fix: split the duties, or add a mitigating control such as an independent review of every case, with the log.</i></li>`).join("")}</ul>` : `<p class="df-ok">No conflicts for this set of duties.</p>`; }));
    const pf = $("#skPh"); if (pf) pf.addEventListener("submit", e => e.preventDefault());
    $$("[data-ph]").forEach(i => i.addEventListener("input", () => { ph[i.dataset.ph] = Math.max(0, +i.value || 0); const o = $("#skPhOut"); if (o) o.innerHTML = phishResult(); }));
    $$("[data-cc]").forEach(b => b.addEventListener("click", () => { cloudCol = +b.dataset.cc; rr(); }));
    $$("[data-skj]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); const el = document.getElementById(a.dataset.skj); if (el) { el.scrollIntoView({ behavior: "smooth", block: "start" }); el.setAttribute("tabindex", "-1"); el.focus({ preventScroll: true }); } }));
  }

  // add terms to the GRC glossary (skip short forms it already has)
  const have = new Set((window.ABBR_EXTRA || []).flatMap(x => [x[0].toLowerCase(), String(x[1] || "").toLowerCase()]).concat((window.GRC_TERMS || []).map(x => x[0].toLowerCase())));
  window.GRC_TERMS = window.GRC_TERMS || [];
  const add = (n, d, t) => { const s = n.split(" (")[0].toLowerCase(), ab = ((n.match(/\(([^)]+)\)/) || [])[1] || "").toLowerCase(); if (have.has(n.toLowerCase()) || have.has(s) || (ab && have.has(ab))) return; window.GRC_TERMS.push([n, d, t]); have.add(n.toLowerCase()); };
  ACCESS.forEach(([n, w, y]) => add(n, w + " " + y, "Technology and access"));
  [["Phishing simulation", "Safe, fake phishing sent to staff to teach them and measure click and report rates."], ["Report rate", "Share of people who report a phishing email; with time to report, the best sign of a strong security culture."],
    ["Phish-prone Percentage", "KnowBe4's measure of the share of staff likely to fall for phishing."], ["Deepfake social engineering", "AI-generated voice or video impersonating a real person, for example a CEO asking for a payment."]]
    .forEach(([n, d]) => add(n, d, "People and awareness"));
  [["Multi-tenancy", "Many customers share one SaaS system, each kept separate by tenant ID or separate databases; tenant isolation is the top SaaS risk."], ["SRE (site reliability engineering)", "Engineering practice for running services reliably: on-call, service level objectives, incident reviews."],
    ["SLO and SLA", "A service level objective is an internal reliability target; a service level agreement is the promise in the customer contract."], ["Observability", "Logs, metrics and traces that show how a system behaves; also the source of security evidence."]]
    .forEach(([n, d]) => add(n, d, "Cloud and hosting"));
  window.GRC_SKILLS = { view, bind };
})();
