/* LearNtime - Data flow map for a managed security provider modelled on GRAMAX Cybertech.
   Public facts used: GRAMAX is a GMR Group company running an Integrated Cyber Defence Centre (ICDC) for IT, OT and IoT,
   with Securonix as SIEM platform partner, serving GMR airports (Delhi, Hyderabad) and clients in the UK and Singapore.
   Everything inside the company (systems, flows, access, vendors other than Securonix) is an ASSUMED, illustrative design. */
(function () {
  "use strict";
  const A = window.App, { esc, $, $$ } = A;

  const ZONES = [["c", "Client sites", "Airports, utilities and fintech clients whose systems we monitor"], ["s", "ICDC (our SOC)", "Where analysts and engineers work"],
    ["g", "Corporate IT", "Our own business systems"], ["v", "Cloud and vendors", "Third parties that process or touch data"], ["x", "Outside parties", "Regulators, client leaders and auditors"]];
  const CLS = { R: ["Restricted", "#c0392b"], C: ["Confidential", "#d9782d"], I: ["Internal", "#2f6fb0"], P: ["Public", "#4f9d6c"] };
  const DATA = { logs: "Client security logs", ot: "OT telemetry", pii: "Personal data", fin: "Finance", intel: "Threat intelligence", rep: "Reports and evidence", id: "Identities and access", act: "Response actions" };

  // nodes: [id, zone, label, kind, data held, what it does, why it matters, if lost or removed, compensating controls]
  const NODES = [
    ["c1", "c", "Delhi airport IT", "Client system", "logs", "Firewalls, Active Directory, servers and endpoints at the airport, sending security logs to us.", "The main source of what attackers do in the client's IT estate.", "Without its logs we are blind to attacks on check-in, passenger and corporate systems.", ["Local log retention at the client", "Client's own EDR alerts emailed to us"]],
    ["c2", "c", "Delhi airport OT", "Client OT", "ot", "Baggage handling, building management and airfield systems (PLCs, SCADA, HMIs).", "Attacks here can stop operations or affect safety.", "Losing visibility means an OT intrusion could run unnoticed until the belts stop.", ["Passive OT network monitoring at the site", "Manual operating procedures"]],
    ["c3", "c", "Hyderabad airport IT and OT", "Client system", "logs ot", "A second airport estate, IT and OT, monitored the same way.", "Same risks as Delhi; shared playbooks.", "A gap here is a gap in the group's aviation coverage.", ["Shared detection content from Delhi"]],
    ["c4", "c", "Power and utility clients", "Client system", "logs ot", "Critical information infrastructure (CII) clients with grid and plant systems.", "Notified CII: incidents must also reach NCIIPC.", "Missed detections affect national infrastructure and regulator trust.", ["Client's own SOC as a second line"]],
    ["c5", "c", "Fintech clients (UK, Singapore)", "Client system", "logs pii", "Banks and fintechs abroad whose logs include customer identifiers.", "Brings UK GDPR and Singapore MAS rules into our scope.", "A breach here is reportable in three countries.", ["Pseudonymise customer IDs before ingestion"]],
    ["s1", "s", "Collectors and OT sensors", "Our system at client sites", "logs ot", "Log forwarders and passive OT sensors we install at each site.", "The only path from client networks to our SOC.", "If compromised, an attacker has a foothold inside every client network.", ["Collectors on separate VLANs with outbound-only rules"]],
    ["s3", "s", "SOC analysts (L1 to L3)", "People", "logs act", "24×7 shifts triaging alerts and responding to incidents.", "Detection only matters if someone acts on it.", "Alerts pile up; mean time to respond grows from minutes to hours.", ["Automated playbooks for top alert types", "Escalation to client on-call"]],
    ["s4", "s", "SOAR and case management", "Our system", "rep act", "Tickets, playbooks, evidence and the incident timeline.", "The record that proves what we did and when (CERT-In 6 hours, SLAs).", "No defensible timeline; reports to regulators and clients become guesswork.", ["Case log in the SIEM", "Shift handover notes"]],
    ["s5", "s", "Threat intelligence platform", "Our system", "intel", "Indicators and actor profiles from CERT-In advisories, open feeds and paid feeds.", "Turns news of new attacks into detections the same day.", "Detection falls behind new campaigns.", ["CERT-In advisories read manually", "Securonix built-in content"]],
    ["s6", "s", "Jump host and PAM vault", "Our system", "act id", "The only route for our engineers and vendors into client systems; passwords vaulted, sessions recorded.", "Every privileged action is approved, attributable and recorded.", "Direct admin access with shared passwords: the classic route for a supply-chain attack.", ["VPN with MFA and manual session logs (weaker)"]],
    ["g1", "g", "Identity and SSO", "Our system", "id", "Single sign-on and directory for all staff; joiner, mover, leaver process.", "One place to grant and remove access, with MFA.", "Accounts scattered across systems; leavers keep access.", ["Quarterly manual access reviews per system"]],
    ["g2", "g", "Email and collaboration", "Our system (SaaS)", "rep pii", "Mail, chat and documents for all staff.", "Where reports and client conversations live.", "Phishing and data leakage risk concentrates here.", ["Secure client portal for reports"]],
    ["g3", "g", "HR and payroll system", "Our system", "pii fin", "Employee records: ID, PAN, Aadhaar, bank, salary.", "DPDP personal data of every employee.", "A leak means DPDP notices and identity fraud risk for staff.", ["Minimise fields sent to vendors"]],
    ["g4", "g", "Finance ERP and billing", "Our system", "fin", "Invoices to clients, payments to vendors.", "Target for payment fraud and invoice tampering.", "Fake bank-change emails succeed; money is lost.", ["Call-back before any bank detail change"]],
    ["g5", "g", "GRC register and evidence store", "Our system", "rep", "Risk register, policies, control evidence for ISO 27001 and SOC 2.", "Proves our controls work to clients and auditors.", "Audit findings, lost certifications, lost deals.", ["Evidence kept in the SOAR and file share"]],
    ["v1", "v", "Securonix cloud SIEM", "Vendor (SaaS)", "logs intel", "SIEM and analytics platform (named partner): stores and correlates all client logs.", "The brain of the SOC; holds the most sensitive data we process.", "No correlation, no detection; client data sits with a third party.", ["Local log archive for 180 days", "Exit plan with data export"]],
    ["v2", "v", "Hyperscale cloud", "Vendor", "rep fin", "Hosts our portal, SOAR and storage.", "Availability of client-facing services.", "Outage or sanctions suspension takes services down.", ["Second region; documented exit plan"]],
    ["v3", "v", "EDR vendor", "Vendor", "logs act", "Endpoint agents on our and some client devices; can isolate machines remotely.", "Stops ransomware and gives response actions.", "Ransomware spreads; no remote isolation.", ["Network isolation by firewall rules"]],
    ["v4", "v", "OEM equipment vendors", "Vendor", "act ot", "Makers of baggage and plant equipment who maintain PLCs remotely.", "Needed for fast fault fixing.", "Unmanaged vendor access is a top OT attack route.", ["On-site visits only (slower)"]],
    ["v5", "v", "Payroll and background-check vendors", "Vendor", "pii fin", "Process salaries and pre-joining checks.", "Hold employee personal data on our behalf.", "A vendor breach is still our DPDP problem.", ["Send only the fields they need"]],
    ["v6", "v", "Immutable backup service", "Vendor", "logs rep", "Copies of SIEM data, SOAR cases and the GRC store that can't be changed or deleted for 30 days.", "Recovery after ransomware or a vendor failure.", "A ransomware attack could mean weeks of lost evidence and services.", ["Offline backups on site (slower restore)"]],
    ["x1", "x", "CERT-In", "Regulator", "rep", "India's incident response agency.", "Reportable incidents within 6 hours.", "Missing the deadline is an offence under the IT Act.", []],
    ["x2", "x", "NCIIPC", "Regulator", "rep", "Protects critical information infrastructure (airports, power).", "CII incidents and protected-system rules.", "Regulatory action against CII clients.", []],
    ["x3", "x", "Data Protection Board", "Regulator", "rep", "DPDP regulator (breach rules from May 2027).", "Our own staff data breaches must be reported.", "Penalties up to ₹250 crore per breach.", []],
    ["x4", "x", "Client CISOs and boards", "Client leaders", "rep", "Receive monthly reports, incident notices and SLA reviews.", "Trust, renewals and the client's own regulatory duties.", "Clients learn of incidents late; contracts at risk.", []],
    ["x5", "x", "Auditors (ISO 27001, SOC 2)", "Auditor", "rep", "Test our controls and issue certificates and reports.", "Certificates are a condition of most contracts.", "Lose them and tenders close to us.", []]
  ];
  // flows: [id, from, to, data, class, how, controls, why it matters]
  const FLOWS = [
    ["f1", "c1", "s1", "logs", "R", "Syslog over TLS to on-site collector", ["tls", "seg"], "Client logs include usernames, IPs and sometimes personal data."],
    ["f2", "c2", "s1", "ot", "R", "One-way: OT sensors behind a data diode", ["diode", "otseg"], "Nothing must be able to flow back into the OT network."],
    ["f3", "c3", "s1", "logs", "R", "Syslog and sensor feeds", ["tls", "seg", "diode"], "Same as Delhi; both IT and OT."],
    ["f4", "c4", "s1", "logs", "R", "Syslog and OT sensor feeds", ["tls", "seg", "diode"], "CII data; tightly controlled."],
    ["f5", "c5", "s1", "pii", "R", "API pull, customer IDs pseudonymised", ["tls", "seg", "tprm"], "Cross-border personal data."],
    ["f6", "s1", "v1", "logs", "R", "Encrypted upload to SIEM tenant in India region", ["tls", "res", "tprm", "enc"], "All client data leaves our network for the SaaS platform here."],
    ["f7", "v1", "s3", "logs", "R", "Analysts log in to the SIEM console", ["mfa", "jml", "seg"], "Analysts can see every client's data; tenant separation matters."],
    ["f8", "s3", "s4", "rep", "C", "Cases and evidence", ["mfa", "log"], "The legal record of each incident."],
    ["f9", "s5", "v1", "intel", "I", "Indicators pushed by API", ["tls", "chg"], "Bad intel can create noise or blind spots."],
    ["f10", "v3", "v1", "logs", "R", "EDR telemetry to SIEM", ["tls", "tprm"], "Endpoint view for correlation."],
    ["f11", "s6", "c2", "act", "R", "Approved response actions into client OT (execute)", ["pam", "mfa", "oem", "otseg"], "Execute rights in OT can stop a physical process."],
    ["f12", "s6", "c1", "act", "R", "Containment actions in client IT (execute)", ["pam", "mfa", "chg"], "Isolating hosts and disabling accounts during incidents."],
    ["f13", "v4", "s6", "act", "R", "OEM engineers connect through our jump host", ["oem", "pam", "mfa", "tprm"], "Vendor access only through a recorded, approved route."],
    ["f14", "g1", "s3", "id", "C", "Single sign-on for all SOC tools", ["mfa", "jml"], "One compromised identity can open every tool."],
    ["f15", "g3", "v5", "pii", "R", "Monthly payroll file over encrypted SFTP", ["tls", "enc", "tprm", "dlp"], "Employee personal data leaving the company."],
    ["f16", "g4", "v2", "fin", "C", "ERP hosted in the cloud", ["mfa", "tprm", "bkp"], "Payments and invoices."],
    ["f17", "v1", "v6", "logs", "R", "Daily immutable backup of SIEM data", ["bkp", "enc", "res"], "Recovery copy of 180 days of client logs."],
    ["f18", "s4", "x1", "rep", "C", "Initial incident report within 6 hours (with the client)", ["inc", "log"], "Legal deadline."],
    ["f19", "s4", "x2", "rep", "C", "CII incident reports (with the client)", ["inc"], "Required for notified CII."],
    ["f20", "s4", "x4", "rep", "C", "Incident notices and monthly reports via secure portal", ["dlp", "mfa", "inc"], "Client trust and contract SLAs."],
    ["f21", "g5", "x5", "rep", "C", "Evidence shared through the audit portal under NDA", ["dlp", "jml"], "Shows controls work; contains internal details."],
    ["f22", "g3", "x3", "rep", "C", "DPDP breach notice for staff data (if ever needed)", ["inc"], "Our own duty as Data Fiduciary for employees."],
    ["f23", "g2", "x4", "rep", "C", "Day-to-day email with clients", ["dlp", "mfa", "aware"], "Most common leak and phishing route."]
  ];
  // controls: [id, name, type, weight, workbench ref, why, problem solved, if removed, compensating]
  const CTRL = [
    ["mfa", "MFA and single sign-on", "Prevent", 10, "IAM-05", "Stolen passwords are the most common way in.", "Stops an attacker using a phished or leaked password.", "Any leaked password opens the SIEM, SOAR or email. This is how many SOC providers are breached.", ["Network allow-lists for admin consoles", "Shorter session timeouts and impossible-travel alerts"]],
    ["pam", "PAM vault and recorded jump host", "Prevent / detect", 9, "IAM-04", "Privileged access into client networks is our biggest inherited risk.", "Every admin action is approved, attributable and recorded; no shared passwords.", "Engineers and vendors use direct, shared admin accounts. A single compromise reaches every client.", ["VPN with MFA plus manual session logging", "Time-boxed accounts created per incident"]],
    ["seg", "Client tenant separation", "Prevent", 9, "OPS", "We hold many clients' data in one SOC.", "One client's analyst or breach can't see another client's data.", "A mistake or compromise exposes all clients at once; contract and GDPR breaches.", ["Separate SIEM tenants per region", "Strict role-based views"]],
    ["diode", "One-way OT data diodes", "Prevent", 8, "OT-01", "OT networks must not accept anything from outside.", "Monitoring data flows out; nothing flows back in.", "The monitoring link becomes a path into PLCs.", ["Firewall rules allowing outbound only, reviewed monthly"]],
    ["otseg", "OT zones and conduits (IEC 62443)", "Prevent", 8, "OT-01", "Contains an intrusion inside one zone.", "Stops IT malware reaching control systems.", "Ransomware in IT can reach baggage or plant systems.", ["Manual isolation procedure", "Host firewalls on engineering workstations"]],
    ["oem", "Vendor remote access process", "Prevent", 8, "OT-02", "Vendors are a top route into OT.", "Named vendor accounts, approval per ticket, time-limited, recorded.", "Always-on vendor tools give attackers a permanent door into OT.", ["On-site supervised visits only"]],
    ["edr", "EDR on endpoints", "Detect / respond", 8, "OPS", "Endpoints are where ransomware runs.", "Detects malicious behaviour and isolates machines remotely.", "Ransomware spreads before anyone notices.", ["Application allow-listing", "Faster patching"]],
    ["bkp", "Immutable backups and restore tests", "Recover", 8, "OPS-05", "Ransomware and vendor failures happen.", "Lets us restore SIEM data, cases and evidence.", "Recovery takes weeks or is impossible; evidence for regulators is lost.", ["Offline copies on site", "Vendor's own snapshots (if contract allows)"]],
    ["tls", "Encryption in transit", "Prevent", 7, "OPS", "Data crosses many networks.", "Logs and files can't be read or altered on the way.", "Client logs and payroll files can be intercepted.", ["Private links or site-to-site VPN"]],
    ["jml", "Joiner, mover, leaver and access reviews", "Prevent", 7, "IAM-02, IAM-03", "People change roles and leave.", "Access matches the job, and leavers lose it the same day.", "Ex-staff keep access to client data, as in the 'Audit week' room.", ["Monthly manual reconciliation of HR leavers"]],
    ["tprm", "Vendor risk management and DPAs", "Prevent", 7, "TPR-01 to 03", "Vendors hold our most sensitive data.", "Due diligence, contract terms (DPA, breach notice, audit rights).", "A vendor breach becomes ours with no contract protection.", ["Data minimisation before sharing", "Encryption with our own keys"]],
    ["log", "Log retention and monitoring of our own estate", "Detect", 7, "MON", "CERT-In requires 180 days of logs in India.", "We can investigate incidents in our own systems.", "We can't prove what happened in our own SOC; CERT-In non-compliance.", ["SIEM retention extended for our own logs"]],
    ["inc", "Incident response and 6-hour reporting", "Respond", 7, "INC-01, INC-02", "Regulators and clients have deadlines.", "Clear owners, templates and a clock log.", "Deadlines missed; regulators and clients hear late.", ["Pre-agreed reporting templates with each client"]],
    ["enc", "Encryption at rest and key management", "Prevent", 6, "ASSET", "Stored data is a target.", "Stolen disks or backups are unreadable.", "A leaked backup exposes everything.", ["Access logging on storage"]],
    ["dlp", "DLP and email security", "Prevent / detect", 6, "PRV", "People send the wrong file to the wrong place.", "Blocks or flags client data leaving by email or upload.", "Reports and personal data leak by email or AI tools.", ["Secure portal only for reports", "Training"]],
    ["chg", "Change management for detection rules", "Prevent", 6, "CHG-01", "Disabled rules create silent blind spots.", "Every rule change is approved and logged.", "A rule switched off during tuning hides an attack, as in the '6-hour clock' room.", ["Daily report of disabled rules"]],
    ["res", "Data residency in India", "Prevent", 5, "PRV", "CERT-In and client contracts expect data in India.", "Keeps logs in an India region.", "Contract breaches; harder to respond to Indian regulators.", ["Contractual commitment plus regular evidence from the vendor"]],
    ["aware", "Security awareness and phishing tests", "Prevent", 4, "PEOPLE", "Staff are targeted daily.", "People spot and report phishing.", "More successful phishing and payment fraud.", ["Stronger email filtering"]]
  ];
  // access: role -> system -> rights
  const SYS = ["SIEM (Securonix)", "SOAR cases", "Client IT", "Client OT", "HR and payroll", "Finance ERP", "GRC store", "Email"];
  const ACCESS = [
    ["SOC L1 analyst", ["R", "R W", "-", "-", "-", "-", "-", "R W"]], ["SOC L3 / incident responder", ["R W", "R W", "R X (via PAM)", "R (via PAM)", "-", "-", "-", "R W"]],
    ["Detection engineer", ["R W X (rules)", "R", "-", "-", "-", "-", "-", "R W"]], ["OT engineer (ours)", ["R", "R", "-", "R W X (via PAM, per ticket)", "-", "-", "-", "R W"]],
    ["OEM vendor engineer", ["-", "-", "-", "R W X (jump host, time-limited)", "-", "-", "-", "-"]], ["HR executive", ["-", "-", "-", "-", "R W", "-", "-", "R W"]],
    ["Finance", ["-", "-", "-", "-", "R (totals)", "R W", "-", "R W"]], ["GRC Manager", ["R (dashboards)", "R", "-", "-", "-", "R (reports)", "R W", "R W"]],
    ["IT admin", ["-", "-", "-", "-", "X (platform only)", "X (platform only)", "X (platform only)", "R W X (admin)"]]
  ];

  const N = Object.fromEntries(NODES.map(n => [n[0], { id: n[0], zone: n[1], label: n[2], kind: n[3], data: n[4].split(" "), desc: n[5], why: n[6], lost: n[7], comp: n[8] }]));
  const F = FLOWS.map(f => ({ id: f[0], from: f[1], to: f[2], data: f[3], cls: f[4], how: f[5], ctrl: f[6], why: f[7] }));
  const K = Object.fromEntries(CTRL.map(c => [c[0], { id: c[0], name: c[1], type: c[2], w: c[3], ref: c[4], why: c[5], solves: c[6], removed: c[7], comp: c[8] }]));
  const W = CTRL.reduce((n, c) => n + c[3], 0);
  // Why each control exists: required by an Act (statutory), by a regulator's rules or directions (regulatory),
  // or good practice that auditors and clients expect (best practice). [type, basis]
  const OBL = {
    tls: ["stat", "DPDP Act 2023 s.8(5): reasonable security safeguards; the DPDP Rules 2025 name encryption"],
    enc: ["stat", "DPDP Act 2023 s.8(5); the DPDP Rules 2025 name encryption, masking and access control"],
    tprm: ["stat", "DPDP Act 2023 s.8(2): a Data Processor may be used only under a valid contract"],
    inc: ["reg", "CERT-In Directions of 28 April 2022: report within 6 hours. Also statutory: DPDP Act s.8(6) breach intimation"],
    log: ["reg", "CERT-In Directions of 28 April 2022: keep logs for 180 days within India"],
    res: ["reg", "CERT-In Directions 2022 (logs within Indian jurisdiction); client contracts for data location"],
    otseg: ["reg", "IT (Information Security Practices and Procedures for Protected System) Rules 2018 for notified CII; IEC 62443 zones and conduits"],
    mfa: ["bp", "ISO 27001 A.8.5. Regulatory for RBI- and SEBI-regulated clients (SEBI CSCRF, RBI IT directions)"],
    pam: ["bp", "ISO 27001 A.8.2. SEBI CSCRF expects it at regulated entities"],
    seg: ["bp", "ISO 27001 A.8.22 and client contracts"],
    diode: ["bp", "IEC 62443 and NCIIPC guidance for protected systems"],
    oem: ["bp", "IEC 62443-2-4 and ISO 27001 A.5.21"],
    edr: ["bp", "ISO 27001 A.8.7 and CERT-In advisories"],
    bkp: ["bp", "ISO 27001 A.8.13"],
    jml: ["bp", "ISO 27001 A.5.18 and SOC 2 CC6.2"],
    dlp: ["bp", "ISO 27001 A.8.12"],
    chg: ["bp", "ISO 27001 A.8.32"],
    aware: ["bp", "ISO 27001 A.6.3; CERT-In recommends regular training"]
  };
  const OBN = { stat: "Statutory", reg: "Regulatory", bp: "Best practice" };
  const OBD = { stat: "Required by an Act of Parliament", reg: "Required by a regulator's rules or directions", bp: "Expected by standards, auditors and clients" };
  // the same controls in the control workbench, so the two tools point at each other
  const WB = { mfa: ["IAM-05"], pam: ["IAM-04"], seg: ["OPS-07"], diode: ["OT-03"], otseg: ["OT-03"], oem: ["OT-02"], edr: ["OPS-04"], bkp: ["OPS-05"], tls: ["OPS-09"],
    jml: ["IAM-01", "IAM-02", "IAM-03"], tprm: ["TPR-01", "TPR-02", "TPR-03"], log: ["MON-01"], inc: ["INC-01", "INC-02"], enc: ["OPS-09"], dlp: ["OPS-08"], chg: ["CHG-01"], res: ["GOV-04", "TPR-04"], aware: ["PPL-03"] };
  const wbLinks = k => (WB[k] || []).map(id => { const c = (window.GRC_CONTROLS || []).find(x => x.id === id); return `<a href="#/grc/controls/${id}">${id}${c ? " " + esc(c.title) : ""}</a>`; }).join(", ");
  const oblTag = k => `<span class="ob-tag ob-${OBL[k][0]}">${OBN[OBL[k][0]]}</span>`;
  // whose data each flow carries
  const SUBJ = { client: "Client / customer data", vendor: "Vendor data", staff: "Employee / staff data" };
  const FSUB = { f13: "vendor", f16: "vendor", f21: "vendor", f14: "staff", f15: "staff", f22: "staff" };
  const subjOf = f => f.subj || FSUB[f.id] || "client";
  const NTYPE = { c: "Client system", s: "Our system", v: "Vendor", g: "Corporate system", x: "Outside party" };
  const custom = () => { const S = st(); S.custom = S.custom || { nodes: [], flows: [] }; return S.custom; };
  const initials = t => (t.match(/[A-Za-z0-9]+/g) || ["?"]).slice(0, 2).map(w => w[0]).join("").toUpperCase();
  function syncCustom() {
    const c = custom();
    for (let i = F.length - 1; i >= 0; i--) if (F[i].custom) F.splice(i, 1);
    Object.keys(N).forEach(k => { if (N[k].custom) delete N[k]; });
    c.nodes.forEach(n => { N[n.id] = { id: n.id, zone: n.type, label: n.label, kind: NTYPE[n.type] + ", added by you", data: [n.data], desc: n.desc || "Added by you.", why: n.why || "Not described yet.", lost: n.lost || "Not described yet.", comp: [], custom: true }; });
    c.flows.forEach(f => { if (N[f.from] && N[f.to]) F.push(Object.assign({}, f, { how: f.how || "Not described yet.", custom: true, accNote: f.how || "Added by you.", why: f.why || "Added by you." })); });
  }
  const allNodes = () => NODES.concat(custom().nodes.map(n => [n.id, n.type, n.label, NTYPE[n.type], n.data]));

  // direction and rights on each path: [both ways, rights the path gives, plain note]
  const FX = {
    f1: [0, "W", "The collector writes (stores) the client's logs. It has no way back into the client network."],
    f2: [0, "R", "OT sensors only read (listen to) traffic. The data diode physically blocks anything going back."],
    f3: [0, "R W", "Sensors read OT traffic; the collector writes IT logs. Nothing flows back."],
    f4: [0, "R W", "Same as the airports: read-only sensors, logs written to the collector."],
    f5: [1, "R", "Our collector calls the client's API with a read-only key; the client answers with events."],
    f6: [0, "W", "Collectors can only write logs into the SIEM. They can't read, change or delete what's there."],
    f7: [1, "R W", "Analysts read alerts and write notes, searches and case status back into the SIEM."],
    f8: [1, "R W", "Analysts open, update and close cases; the case tool sends tasks back to them."],
    f9: [0, "W", "The intel platform writes indicators into SIEM watch-lists."],
    f10: [0, "W", "EDR agents write endpoint events into the SIEM."],
    f11: [1, "X", "Engineers execute approved commands in OT through the jump host; results come back."],
    f12: [1, "X", "Responders execute containment (isolate a host, disable an account); results come back."],
    f13: [1, "X", "OEM engineers execute maintenance through our jump host only, time-limited and recorded."],
    f14: [1, "R", "Tools ask the directory who someone is; it answers. Read-only lookups."],
    f15: [0, "W", "We write a payroll file to the vendor's SFTP. We can't read their systems."],
    f16: [1, "R W", "Finance reads and writes ERP records hosted in the cloud."],
    f17: [0, "W", "Backups are written once and can't be changed or deleted for 30 days."],
    f18: [0, "R", "We send the report; CERT-In reads it."],
    f19: [0, "R", "We send the report; NCIIPC reads it."],
    f20: [0, "R", "Clients read reports and notices on the portal."],
    f21: [0, "R", "Auditors get read-only access to selected evidence."],
    f22: [0, "R", "We send the notice; the Board reads it."],
    f23: [1, "R W", "Two-way email with clients."]
  };
  F.forEach(f => { const x = FX[f.id] || [0, "R", ""]; f.both = !!x[0]; f.acc = x[1]; f.accNote = x[2]; });
  const ACCW = { R: "read", W: "write", X: "execute" };
  const accWords = a => a.split(" ").map(c => ACCW[c]).join(" and ");
  const STEPS = [
    ["tprm", "Before any data is shared: due diligence and a signed contract (DPA)"],
    ["aware", "Before access: people trained to spot phishing and tricks"],
    ["mfa", "At sign-in: prove who you are with a second factor"],
    ["jml", "At sign-in: is this role still allowed to have access?"],
    ["pam", "Privileged step: approved, password vaulted, session recorded"],
    ["oem", "Vendor step: ticket, named account, time limit, recording"],
    ["seg", "Routing: only this client's tenant is reachable"],
    ["diode", "On the wire: one way only, nothing can come back"],
    ["otseg", "On the wire: zone to zone only through an approved conduit"],
    ["tls", "On the wire: encrypted in transit"],
    ["res", "Where it lands: stored in an India region"],
    ["enc", "Where it lands: encrypted at rest with managed keys"],
    ["dlp", "On the way out: checked for leaks before it leaves"],
    ["edr", "On the device: behaviour watched, can be isolated"],
    ["chg", "While it runs: detection rule changes approved and logged"],
    ["log", "While it runs: activity logged and kept 180 days"],
    ["bkp", "Afterwards: a copy that can't be changed or deleted"],
    ["inc", "If something goes wrong: owners, templates, 6-hour report"]
  ];
  const STEP = Object.fromEntries(STEPS), SORDER = STEPS.map(x => x[0]);
  const ordered = ids => SORDER.filter(k => ids.includes(k));
  const chipsFor = (ids, o) => ids.map(k => `<button type="button" class="df-chip ${o.has(k) ? "off" : ""}" data-dfk="${k}">${o.has(k) ? "✗ " : "✓ "}${esc(K[k].name)}</button>`).join("");

  const st = () => { const S = A.state(); return (S.grcFlow = S.grcFlow || { off: [] }); };
  let sel = null, filt = "all";
  const off = () => new Set(st().off);
  const score = (o = off()) => Math.round(CTRL.filter(c => !o.has(c[0])).reduce((n, c) => n + c[3], 0) / W * 100);
  const nodeCtrls = id => [...new Set(F.filter(f => f.from === id || f.to === id).flatMap(f => f.ctrl))];
  const exposedFlow = (f, o = off()) => f.ctrl.some(k => o.has(k));

  // layout
  // columns ordered so most arrows go to a neighbour: clients, SOC, vendors, corporate, outside
  const COLX = { c: 125, s: 380, v: 635, g: 890, x: 1145 }, NW = 214, NH = 54;
  const ORDER = { c: ["c1", "c2", "c3", "c4", "c5"], s: ["s1", "s3", "s5", "s4", "s6"], v: ["v1", "v3", "v6", "v4", "v2", "v5"], g: ["g1", "g2", "g5", "g4", "g3"], x: ["x4", "x1", "x2", "x5", "x3"] };
  const pos = {}; Object.entries(ORDER).forEach(([z, ids]) => ids.forEach((id, i) => { pos[id] = { x: COLX[z], y: 120 + i * 96 }; }));
  const H = 120 + 6 * 96;
  function edge(f) {
    const a = pos[f.from], b = pos[f.to];
    if (a.x === b.x) { const x = a.x + NW / 2, y1 = a.y, y2 = b.y; return `M${x} ${y1} C${x + 60} ${y1}, ${x + 60} ${y2}, ${x} ${y2}`; }
    const dir = b.x > a.x ? 1 : -1, x1 = a.x + dir * NW / 2, x2 = b.x - dir * NW / 2, mx = (x1 + x2) / 2;
    return `M${x1} ${a.y} C${mx} ${a.y}, ${mx} ${b.y}, ${x2} ${b.y}`;
  }
  const mid = f => { const a = pos[f.from], b = pos[f.to]; return a.x === b.x ? { x: a.x + NW / 2 + 45, y: (a.y + b.y) / 2 } : { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };

  function svg() {
    const o = off(), focus = sel && sel.t === "n" ? sel.id : null, kf = sel && sel.t === "k" ? sel.id : null;
    const vis = f => filt === "all" || f.data === filt || (sel && sel.t === "f" && sel.id === f.id);
    const lit = f => !sel || (focus && (f.from === focus || f.to === focus)) || (kf && f.ctrl.includes(kf)) || (sel.t === "f" && sel.id === f.id);
    const litN = id => !sel || (focus && (id === focus || F.some(f => (f.from === focus && f.to === id) || (f.to === focus && f.from === id)))) || (kf && F.some(f => f.ctrl.includes(kf) && (f.from === id || f.to === id))) || (sel.t === "f" && F.some(f => f.id === sel.id && (f.from === id || f.to === id)));
    return `<svg class="df-svg" viewBox="0 0 1270 ${H}" role="group" aria-label="Data flow map: ${NODES.length} systems and parties, ${F.length} data flows">
      <defs>${Object.entries(CLS).map(([k, [, c]]) => `<marker id="df-ar-${k}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${c}"/></marker>`).join("")}</defs>
      ${["c", "s", "v", "g", "x"].map(z => ZONES.find(q => q[0] === z)).map(([z, t]) => `<g class="df-zone"><rect x="${COLX[z] - NW / 2 - 12}" y="40" width="${NW + 24}" height="${H - 60}" rx="16"/><text x="${COLX[z]}" y="68" text-anchor="middle">${esc(t)}</text></g>`).join("")}
      ${F.filter(vis).map(f => { const ex = exposedFlow(f, o), m = mid(f), on = sel && sel.t === "f" && sel.id === f.id;
        return `<g class="df-edge ${lit(f) ? "" : "dim"} ${on ? "on" : ""} ${f.data === "act" ? "exec" : ""} ${ex ? "exposed" : ""}" data-dff="${f.id}" role="button" tabindex="0" aria-label="${esc(N[f.from].label)} to ${esc(N[f.to].label)}: ${esc(DATA[f.data])}, ${CLS[f.cls][0]}${ex ? ", exposed" : ""}">
          <path class="df-hit" d="${edge(f)}"/><path class="df-line" d="${edge(f)}" stroke="${CLS[f.cls][1]}" marker-end="url(#df-ar-${f.cls})"/>
          ${ex ? `<g class="df-warn" transform="translate(${m.x} ${m.y})"><circle r="10"/><text y="4" text-anchor="middle">!</text></g>` : ""}</g>`; }).join("")}
      ${NODES.map(n => { const p = pos[n[0]], ex = nodeCtrls(n[0]).some(k => o.has(k)), on = sel && sel.t === "n" && sel.id === n[0];
        return `<g class="df-node k-${n[1]} ${litN(n[0]) ? "" : "dim"} ${on ? "on" : ""} ${ex ? "exposed" : ""}" data-dfn="${n[0]}" role="button" tabindex="0" aria-label="${esc(n[2])}, ${esc(n[3])}${ex ? ", missing a control" : ""}" transform="translate(${p.x - NW / 2} ${p.y - NH / 2})">
          <rect width="${NW}" height="${NH}" rx="10"/><text x="12" y="23" class="df-t">${esc(n[2].length > 24 ? n[2].slice(0, 22) + "…" : n[2])}</text><text x="12" y="41" class="df-s">${esc(n[3])}</text>
          ${ex ? `<circle cx="${NW - 12}" cy="12" r="7" class="df-dot"/>` : ""}</g>`; }).join("")}
    </svg>`;
  }

  function panel() {
    const o = off();
    if (!sel) return `<div class="df-panel-empty"><h3>Tap anything on the map</h3><p>A system, a vendor, an arrow (a data flow) or a control below. You'll see why it matters, what problem it solves, what happens if it's removed, and the compensating controls.</p>
      <ul class="df-legend">${Object.entries(CLS).map(([, [t, c]]) => `<li><i style="background:${c}"></i>${t} data</li>`).join("")}<li><i class="dash"></i>Execute access (actions into systems)</li><li><i class="warn">!</i>Missing a control in your simulation</li></ul></div>`;
    const chips = ids => chipsFor(ids, o);
    if (sel.t === "n") { const n = N[sel.id], fl = F.filter(f => f.from === n.id || f.to === n.id), ks = nodeCtrls(n.id), miss = ks.filter(k => o.has(k));
      return `<span class="kicker">${esc(n.kind)} · ${esc(ZONES.find(z => z[0] === n.zone)[1])}</span><h3>${esc(n.label)}</h3><p>${esc(n.desc)}</p>
        <dl class="df-dl"><dt>Data</dt><dd>${n.data.map(d => esc(DATA[d])).join(", ")}</dd><dt>Why it matters</dt><dd>${esc(n.why)}</dd><dt>If it's lost or compromised</dt><dd>${esc(n.lost)}</dd>
        ${n.comp.length ? `<dt>Compensating options</dt><dd><ul>${n.comp.map(c => `<li>${esc(c)}</li>`).join("")}</ul></dd>` : ""}</dl>
        ${miss.length ? `<p class="df-alert">In your simulation this system is missing: ${miss.map(k => esc(K[k].name)).join(", ")}.</p>` : ""}
        <h4>Data flows (${fl.length})</h4><ul class="df-flows">${fl.map(f => `<li><button type="button" class="df-link" data-dff="${f.id}">${f.from === n.id ? "→ " + esc(N[f.to].label) : "← " + esc(N[f.from].label)}</button> <small>${esc(DATA[f.data])}, ${CLS[f.cls][0]}, ${f.both ? "both ways" : f.from === n.id ? "out" : "in"}, ${esc(accWords(f.acc))}</small></li>`).join("")}</ul>
        <h4>Controls protecting it, in the order they apply</h4><div class="df-chips">${chips(ordered(ks))}</div>`; }
    if (sel.t === "f") { const f = F.find(x => x.id === sel.id), miss = f.ctrl.filter(k => o.has(k));
      return `<span class="kicker">Data flow · ${CLS[f.cls][0]}</span><h3>${esc(N[f.from].label)} ${f.both ? "⇄" : "→"} ${esc(N[f.to].label)}</h3>
        <dl class="df-dl"><dt>Data</dt><dd>${esc(DATA[f.data])}</dd><dt>How</dt><dd>${esc(f.how)}</dd><dt>Why it matters</dt><dd>${esc(f.why)}</dd>
        <dt>Direction and rights</dt><dd><b>${f.both ? "Both directions" : "One direction"} · ${esc(accWords(f.acc))}.</b> ${esc(f.accNote)}</dd></dl>
        ${miss.length ? `<p class="df-alert">Exposed in your simulation: ${miss.map(k => esc(K[k].name)).join(", ")} removed. ${miss.map(k => esc(K[k].removed)).join(" ")}</p>` : `<p class="df-ok">All its controls are in place.</p>`}
        <h4>Controls in the order they apply</h4><ol class="nv-steps">${ordered(f.ctrl).map(k => `<li class="${o.has(k) ? "off" : ""}"><button type="button" class="df-chip ${o.has(k) ? "off" : ""}" data-dfk="${k}">${o.has(k) ? "✗ " : "✓ "}${esc(K[k].name)}</button><span>${oblTag(k)} ${esc(STEP[k])}</span></li>`).join("")}</ol>`; }
    const k = K[sel.id], fl = F.filter(f => f.ctrl.includes(k.id)), nodes = [...new Set(fl.flatMap(f => [f.from, f.to]))], now = score(o), o2 = new Set(o); if (o2.has(k.id)) o2.delete(k.id); else o2.add(k.id);
    const after = score(o2), wasOff = o.has(k.id);
    return `<span class="kicker">Control · ${esc(k.type)}</span><h3>${esc(k.name)} ${oblTag(k.id)}</h3>
      <dl class="df-dl"><dt>Obligation</dt><dd><b>${OBN[OBL[k.id][0]]}:</b> ${esc(OBL[k.id][1])}.</dd><dt>In the control workbench</dt><dd>${wbLinks(k.id)}</dd><dt>Why it's here</dt><dd>${esc(k.why)}</dd><dt>Problem it solves</dt><dd>${esc(k.solves)}</dd><dt>If it's removed</dt><dd>${esc(k.removed)}</dd>
      <dt>How much less secure</dt><dd>Posture ${wasOff ? `would rise from <b>${now}%</b> to <b>${after}%</b> if you put it back` : `drops from <b>${now}%</b> to <b>${after}%</b> (−${now - after} points)`}; <b>${fl.length}</b> data flow${fl.length === 1 ? "" : "s"} and <b>${nodes.length}</b> systems lose this protection.</dd>
      <dt>Compensating controls</dt><dd><ul>${k.comp.map(c => `<li>${esc(c)}</li>`).join("")}</ul></dd></dl>
      <button type="button" class="btn small ${wasOff ? "primary" : ""}" data-dfk="${k.id}">${wasOff ? "Put it back" : "Simulate removing it"}</button>
      <h4>Where it applies</h4><ul class="df-flows">${fl.map(f => `<li><button type="button" class="df-link" data-dff="${f.id}">${esc(N[f.from].label)} → ${esc(N[f.to].label)}</button></li>`).join("")}</ul>`;
  }


  /* ---------- live canvas, laid out like a workflow editor: stages left to right, controls hang under what they protect ---------- */
  const LV = { k: 1, x: 0, y: 0, foc: new Set(), sheet: innerWidth > 760, tab: "details", gates: false };
  let lvEl = null, lvInert = [], subj = "all";
  const vendorIds = () => allNodes().filter(n => n[1] === "v").map(n => n[0]);
  const ZCOL = { c: "#2f6fb0", s: "#1f8a5b", v: "#b8892a", g: "#6b7f74", x: "#7a5cc0" };
  const cut = (t, n) => t.length > n ? t.slice(0, n - 1) + "…" : t;
  const MH = 72, LW = 2160;
  const NCODE = { c1: "IT", c2: "OT", c3: "HY", c4: "PW", c5: "FX", s1: "CO", s3: "AN", s4: "IR", s5: "TI", s6: "JH", g1: "ID", g2: "EM", g3: "HR", g4: "FN", g5: "GR", v1: "SI", v2: "CL", v3: "ED", v4: "OE", v5: "PY", v6: "BK", x1: "CI", x2: "NC", x3: "DP", x4: "CX", x5: "AU" };
  const KSHORT = { mfa: "MFA and SSO", pam: "PAM vault", seg: "Tenant split", diode: "Data diode", otseg: "OT zones", oem: "OEM access", edr: "EDR", bkp: "Backups", tls: "Encryption", jml: "Joiner-leaver", tprm: "Vendor DPA", log: "Log retention", inc: "IR, 6 hours", enc: "Keys at rest", dlp: "DLP", chg: "Rule changes", res: "India region", aware: "Awareness" };
  const KCODE = { mfa: "MFA", pam: "PAM", seg: "SEG", diode: "DIO", otseg: "OTZ", oem: "OEM", edr: "EDR", bkp: "BKP", tls: "TLS", jml: "JML", tprm: "DPA", log: "LOG", inc: "IR", enc: "ENC", dlp: "DLP", chg: "CHG", res: "RES", aware: "AWR" };
  // Three lanes (whose data) across four stages (what happens to it). Positions are relative to the lane's top.
  const STAGES = [["1 · Collect", 30, 690], ["2 · Detect and analyse", 730, 1190], ["3 · Respond", 1230, 1830], ["4 · Report", 1870, 2130]];
  const LANES = [["client", "Client / customer data", "Logs, OT telemetry and incidents from the sites we monitor", 960],
    ["vendor", "Vendor data", "Who our suppliers are, what they can reach and what we pay them", 260],
    ["staff", "Employee / staff data", "Identities, HR and payroll records of our own people", 330]];
  const NL = { c1: ["client", 180, 100, 220], c2: ["client", 180, 200, 220], c3: ["client", 180, 300, 220], c4: ["client", 180, 400, 220], c5: ["client", 180, 500, 220],
    s1: ["client", 530, 300, 250], s5: ["client", 840, 100, 200], v3: ["client", 1080, 100, 200], v1: ["client", 960, 300, 300], v6: ["client", 960, 730, 230],
    s3: ["client", 1360, 300, 210], s4: ["client", 1680, 300, 210], s6: ["client", 1360, 730, 220], x4: ["client", 2000, 100, 210], x1: ["client", 2000, 200, 210], x2: ["client", 2000, 300, 210],
    v4: ["vendor", 180, 120, 220], g4: ["vendor", 530, 120, 210], v2: ["vendor", 850, 120, 210], g5: ["vendor", 1080, 120, 210], x5: ["vendor", 2000, 120, 210],
    g1: ["staff", 180, 120, 210], g3: ["staff", 530, 120, 210], v5: ["staff", 850, 120, 230], g2: ["staff", 1500, 120, 220], x3: ["staff", 2000, 120, 210] };
  const HOSTS = [
    ["s1", 490, [["diode", "OT link"], ["tls", "Transport"], ["otseg", "OT zones"]]],
    ["v1", 490, [["seg", "Tenancy"], ["res", "Residency"], ["enc", "Storage"], ["tprm", "Contract"]]],
    ["s3", 490, [["mfa", "Sign-in"], ["jml", "Access"], ["aware", "People"]]],
    ["s4", 490, [["inc", "Reporting"], ["log", "Logging"], ["chg", "Changes"]]],
    ["s6", 895, [["pam", "Privileged"], ["oem", "Vendors"], ["edr", "Endpoints"]]],
    ["v6", 895, [["bkp", "Recovery"]]],
    ["g2", 270, [["dlp", "Leakage"]]]
  ];
  // custom systems the learner adds go in a strip at the bottom of their lane, in their stage
  const SLOTS = [[180, 530], [850, 1080], [1360, 1680], [2000]];
  let L = {}, SUBS = [], TOP = {}, LH = 1700, ROUTE = {}, LANEBOX = [];
  const ncode = id => NCODE[id] || initials(N[id] ? N[id].label : "?");
  function layout() {
    syncCustom();
    const cust = custom().nodes; L = {}; SUBS = []; TOP = {}; LANEBOX = [];
    let y = 70;
    LANES.forEach(([id, , , base]) => {
      const mine = cust.filter(n => n.lane === id), rowsBy = [0, 0, 0, 0];
      mine.forEach(n => { n._slot = rowsBy[n.stage]++; });
      const rows = Math.max(0, ...SLOTS.map((sl, i) => Math.ceil(rowsBy[i] / sl.length)));
      TOP[id] = y; const h = base + rows * 100; LANEBOX.push([id, y, h]);
      Object.entries(NL).filter(([, v]) => v[0] === id).forEach(([k, v]) => { L[k] = [v[1], y + v[2], v[3]]; });
      mine.forEach(n => { const sl = SLOTS[n.stage]; L[n.id] = [sl[n._slot % sl.length], y + base - 30 + Math.floor(n._slot / sl.length) * 100 + 40, 210]; });
      y += h + 40;
    });
    LH = y;
    HOSTS.forEach(([h, sy, ks]) => { const [hx, hy, hw] = L[h], top = TOP[NL[h][0]]; ks.forEach(([k, lab], i) => {
      SUBS.push({ k, host: h, lab, px: hx - hw / 2 + hw * (i + 1) / (ks.length + 1), py: hy + MH / 2, sx: hx + (i - (ks.length - 1) / 2) * 96, sy: top + sy }); }); });
    const Tc = TOP.client, Tv = TOP.vendor, Ts = TOP.staff;
    // hand-routed long connections run along the gaps between stages and lanes
    ROUTE = {
      f12: [[1215, Tc + 730], [1215, Tc + 620], [350, Tc + 620], [350, Tc + 100]],
      f11: [[1205, Tc + 730], [1205, Tc + 610], [342, Tc + 610], [342, Tc + 200]],
      f13: [[320, Tv + 120], [320, Tv - 20], [1195, Tv - 20], [1195, Tc + 730]],
      f14: [[180, Ts - 20], [1222, Ts - 20], [1222, Tc + 300]],
      f22: [[530, Ts + 50], [1880, Ts + 50], [1880, Ts + 120]],
      f23: [[1850, Ts + 120], [1850, Tc + 100]]
    };
  }
  const anchorS = { f14: "top", f22: "top" };
  function geom(f) {
    const [ax, ay, aw] = L[f.from], [bx, by, bw] = L[f.to];
    if (ROUTE[f.id]) {
      const S = anchorS[f.id] === "top" ? [ax, ay - MH / 2] : ROUTE[f.id][0][0] < ax ? [ax - aw / 2, ay] : [ax + aw / 2, ay];
      const last = ROUTE[f.id][ROUTE[f.id].length - 1], T = last[0] < bx ? [bx - bw / 2, by] : [bx + bw / 2, by];
      const pts = [S].concat(ROUTE[f.id]).concat([T]);
      let d = `M${S[0]} ${S[1]}`, len = 0; const r = 16;
      for (let i = 1; i < pts.length - 1; i++) {
        const p0 = pts[i - 1], p1 = pts[i], p2 = pts[i + 1], u = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
        const d1 = u(p0, p1), d2 = u(p1, p2), rr = Math.min(r, Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) / 2, Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 2);
        d += ` L${p1[0] - d1[0] * rr} ${p1[1] - d1[1] * rr} Q${p1[0]} ${p1[1]} ${p1[0] + d2[0] * rr} ${p1[1] + d2[1] * rr}`;
      }
      d += ` L${T[0]} ${T[1]}`; for (let i = 1; i < pts.length; i++) len += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
      return { d, len };
    }
    const gapF = (bx - bw / 2) - (ax + aw / 2), gapB = (ax - aw / 2) - (bx + bw / 2);
    if (gapF > 30 || gapB > 30) {
      const fw = gapF > 30, S = [fw ? ax + aw / 2 : ax - aw / 2, ay], T = [fw ? bx - bw / 2 : bx + bw / 2, by], c = Math.max(50, Math.abs(T[0] - S[0]) / 2) * (fw ? 1 : -1);
      return { d: `M${S[0]} ${S[1]} C${S[0] + c} ${S[1]}, ${T[0] - c} ${T[1]}, ${T[0]} ${T[1]}`, len: Math.hypot(T[0] - S[0], T[1] - S[1]) * 1.15 };
    }
    const down = by > ay, tx = Math.min(bx + bw / 2 - 24, Math.max(bx - bw / 2 + 24, ax)), S = [ax, ay + (down ? MH / 2 : -MH / 2)], T = [tx, by + (down ? -MH / 2 : MH / 2)], c = Math.max(40, Math.abs(T[1] - S[1]) / 2) * (down ? 1 : -1);
    return { d: `M${S[0]} ${S[1]} C${S[0]} ${S[1] + c}, ${T[0]} ${T[1] - c}, ${T[0]} ${T[1]}`, len: Math.hypot(T[0] - S[0], T[1] - S[1]) * 1.15 };
  }

  function lvSvg() {
    layout();
    const hasIn = new Set(F.map(f => f.to)), hasOut = new Set(F.map(f => f.from));
    const gates = f => `<g class="nv-gates" data-gf="${f.id}">${ordered(f.ctrl).map((k, i) => { const t = `${i + 1} ${KCODE[k]}`, w = 12 + t.length * 7;
      return `<g class="nv-gate ob-${OBL[k][0]}" data-dfc="${k}" data-gk="${k}"><rect x="${-w / 2}" y="-10" width="${w}" height="20" rx="4"/><text y="4" text-anchor="middle">${t}</text></g>`; }).join("")}</g>`;
    return `<svg class="lv-svg${LV.gates ? " show-gates" : ""}" id="lvSvg" tabindex="0" role="group" aria-label="Architecture canvas. Drag to move, scroll or pinch to zoom, plus and minus keys zoom, arrow keys move, 0 fits. Tab to each system, control and data flow and press Enter for details.">
      <defs>${Object.entries(CLS).map(([k, [, c]]) => `<marker id="lv-ar-${k}" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="12" markerHeight="12" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 z" fill="${c}"/></marker>`).join("")}</defs>
      <g id="lvVp">
      ${STAGES.map(([t, x0, x1]) => `<text class="nv-stage" x="${(x0 + x1) / 2}" y="44" text-anchor="middle">${esc(t)}</text>`).join("")}
      ${LANEBOX.map(([id, y, h]) => { const ln = LANES.find(l => l[0] === id);
        return `<g class="nv-lane ln-${id}" data-lane="${id}">${STAGES.map(([, x0, x1]) => `<rect x="${x0}" y="${y}" width="${x1 - x0}" height="${h}" rx="14"/>`).join("")}<text x="48" y="${y + 30}" class="ft">${esc(ln[1])}</text><text x="48" y="${y + 50}" class="fs">${esc(cut(ln[2], 70))}</text></g>`; }).join("")}
      ${SUBS.map(s => `<path class="nv-link" data-sl="${s.k}" d="M${s.px} ${s.py} C${s.px} ${s.py + 40}, ${s.sx} ${s.sy - 100}, ${s.sx} ${s.sy - 62}"/>`).join("")}
      ${F.map(f => { const g = geom(f), pill = `${f.both ? "⇄" : "→"} ${f.acc}`;
        return `<g class="lv-e${f.data === "act" ? " exec" : ""}" data-dff="${f.id}" role="button" tabindex="0" aria-label="${esc(N[f.from].label)} ${f.both ? "and" : "to"} ${esc(N[f.to].label)}: ${esc(DATA[f.data])}, ${CLS[f.cls][0]}, ${f.both ? "both directions" : "one direction"}, ${esc(accWords(f.acc))}">
          <path class="lv-hit" d="${g.d}"/><path class="lv-line" d="${g.d}" stroke="${CLS[f.cls][1]}" marker-end="url(#lv-ar-${f.cls})"${f.both ? ` marker-start="url(#lv-ar-${f.cls})"` : ""}/>
          ${gates(f)}<g class="lv-pw" data-pf="${f.id}" data-dff="${f.id}"><g class="lv-pill"><rect height="20" rx="10" y="-10"/><text y="4" text-anchor="middle" data-t="${esc(pill)}">${esc(pill)}</text></g>
          <g class="lv-warn"><circle r="9" cy="-20"/><text y="-16" text-anchor="middle">!</text></g></g></g>`; }).join("")}
      ${SUBS.map(s => { const k = K[s.k];
        return `<g class="nv-port" data-sp="${s.k}"><path transform="translate(${s.px} ${s.py})" d="M0 -6 L6 0 L0 6 L-6 0 z"/><text x="${s.sx}" y="${s.sy - 46}" text-anchor="middle">${esc(s.lab)}</text></g>
          <g class="nv-k ob-${OBL[s.k][0]}" data-dfc="${s.k}" role="button" tabindex="0" aria-label="Control: ${esc(k.name)}" transform="translate(${s.sx} ${s.sy})">
          <circle class="lv-ring" r="30"/><circle class="box" r="30"/><path class="dm" d="M0 -37 L6 -31 L0 -25 L-6 -31 z"/><text class="code" y="5" text-anchor="middle">${KCODE[s.k]}</text><line class="x" x1="-21" y1="-21" x2="21" y2="21"/>
          <text class="nm" y="48" text-anchor="middle">${esc(KSHORT[s.k])}</text></g>`; }).join("")}
      ${allNodes().map(n => { const [x, y, w] = L[n[0]], c = ZCOL[n[1]];
        return `<g class="lv-n k-${n[1]}" data-dfn="${n[0]}" role="button" tabindex="0" aria-label="${esc(n[2])}, ${esc(n[3])}" transform="translate(${x - w / 2} ${y - MH / 2})">
          ${n[1] === "c" ? `<text class="trig" x="-22" y="${MH / 2 + 6}" aria-hidden="true">⚡</text>` : ""}
          <rect class="lv-ring" width="${w}" height="${MH}" rx="12"/><rect class="box" width="${w}" height="${MH}" rx="12"/>
          <rect class="ico" x="12" y="12" width="48" height="48" rx="11" style="fill:${c}"/><text class="code" x="36" y="42" text-anchor="middle">${ncode(n[0])}</text>
          <text x="72" y="32" class="t">${esc(cut(n[2], Math.floor((w - 80) / 7.6)))}</text><text x="72" y="52" class="s">${esc(n[3])}</text>
          ${hasIn.has(n[0]) ? `<rect class="pin" x="-5" y="${MH / 2 - 7}" width="9" height="14" rx="2"/>` : ""}${hasOut.has(n[0]) ? `<circle class="pout" cx="${w}" cy="${MH / 2}" r="6"/>` : ""}
          <circle cx="${w - 12}" cy="12" r="6" class="dot"/></g>`; }).join("")}
      <g id="lvTop"></g></g></svg>`;
  }

  function vendSummary() {
    const o = off();
    return `<div class="lv-vcards">${[...LV.foc].map(id => { const n = N[id], inn = F.filter(f => f.to === id), out = F.filter(f => f.from === id), ks = nodeCtrls(id), miss = ks.filter(k => o.has(k));
      const tbl = (list, side) => list.length ? `<table><thead><tr><th>${side === "to" ? "From" : "To"}</th><th>Data</th><th>Class</th><th>Rights</th></tr></thead><tbody>${list.map(f => { const other = side === "to" ? f.from : f.to;
        return `<tr><td><button type="button" class="df-link" data-dff="${f.id}">${esc(N[other].label)}</button></td><td>${esc(DATA[f.data])}</td><td><span class="df-cls" style="--c:${CLS[f.cls][1]}">${CLS[f.cls][0]}</span></td><td>${f.both ? "⇄" : "→"} ${esc(accWords(f.acc))}</td></tr>`; }).join("")}</tbody></table>` : `<p class="hint">Nothing.</p>`;
      return `<article class="lv-vcard"><span class="kicker">${esc(n.kind)}</span><h3>${esc(n.label)}</h3><p>${esc(n.desc)}</p>
        <div class="lv-io"><div><h4>↘ Data in (${inn.length})</h4>${tbl(inn, "to")}</div><div><h4>↗ Data out (${out.length})</h4>${tbl(out, "from")}</div></div>
        <p><b>If it fails or is breached:</b> ${esc(n.lost)}</p>${n.comp.length ? `<p><b>Compensating options:</b> ${n.comp.map(esc).join("; ")}.</p>` : ""}
        ${miss.length ? `<p class="df-alert">Missing in your simulation: ${miss.map(k => esc(K[k].name)).join(", ")}.</p>` : ""}
        <h4>Controls protecting it</h4><div class="df-chips">${chipsFor(ks, o)}</div></article>`; }).join("")}</div>`;
  }
  const ctrlDesign = k => { const s = SUBS.find(x => x.k === k); return s ? `<p class="nv-design"><b>Where it sits in this design:</b> attached to <button type="button" class="df-link" data-dfn="${s.host}">${esc(N[s.host].label)}</button> at its <b>${esc(s.lab)}</b> point. Code on the canvas: <b>${KCODE[k]}</b>.</p>` : ""; };
  function lvDetails() {
    if (sel) return `<div class="lv-one">${panel()}${sel.t === "k" ? ctrlDesign(sel.id) : ""}</div>`;
    if (LV.foc.size) return vendSummary();
    return `<h3>How to read this canvas</h3><p>Each <b>lane</b> is whose data it is: <b>client / customer</b>, <b>vendor</b> and <b>employee / staff</b>. Read each lane left to right through the stages: <b>collect</b>, <b>detect and analyse</b>, <b>respond</b>, <b>report</b>. Use <b>Whose data</b> at the top to show one lane at a time.</p>
      <p>Controls are coloured by why they exist: <span class="ob-tag ob-stat">Statutory</span> required by an Act (DPDP, IT Act), <span class="ob-tag ob-reg">Regulatory</span> required by a regulator's rules (CERT-In, NCIIPC), <span class="ob-tag ob-bp">Best practice</span> expected by standards and clients (ISO 27001, IEC 62443).</p>
      <p>The <b>round nodes</b> hanging under a system are its <b>controls</b> (MFA, PAM, DLP and others), attached at a labelled point the way a workflow editor attaches a model or a tool. Tap one to see why it's there, what it solves, what happens without it and what can compensate. Switch them off in the <b>Controls</b> tab.</p>
      <p>Tap a system or a path and its controls appear <b>on the path as numbered boxes, in the order they act</b>: for an analyst opening the SIEM, <b>1 MFA</b> at sign-in, then <b>2 JML</b> (is the role still valid?), then <b>3 SEG</b> (only this client's data). Turn on <b>Show controls on every path</b> to see them all at once.</p>
      <p>A two-headed arrow moves data both ways. Labels give the rights on each path: <b>R</b> read, <b>W</b> write, <b>X</b> execute. Pick vendors at the top to light up their data in and out.</p>`;
  }
  function lvCtlTab() {
    const o = off();
    const row = c => `<div class="df-ctrl ${o.has(c[0]) ? "off" : ""}"><button type="button" class="df-cname" data-dfsel="${c[0]}"><span class="nv-code ob-${OBL[c[0]][0]}">${KCODE[c[0]]}</span> ${esc(c[1])}<small>${esc(c[2])} · ${(WB[c[0]] || []).join(", ")} · ${F.filter(f => f.ctrl.includes(c[0])).length} flows</small></button>
        <label class="df-sw"><input type="checkbox" data-dftog="${c[0]}" ${o.has(c[0]) ? "" : "checked"} aria-label="${esc(c[1])} in place"><span></span></label></div>`;
    return `<p class="hint" style="margin-top:0">Grouped by why the control exists. Switch one off to see which flows and systems become exposed; tap its name for the full story.</p>
      ${["stat", "reg", "bp"].map(t => `<h3 class="ob-h"><span class="ob-tag ob-${t}">${OBN[t]}</span> <small>${OBD[t]}</small></h3><div class="df-ctrls">${CTRL.filter(c => OBL[c[0]][0] === t).map(row).join("")}</div>`).join("")}
      ${o.size ? `<p><button type="button" class="btn small" id="lvReset">Put all controls back</button></p>` : ""}`;
  }
  function lvEditTab() {
    const c = custom(), nodes = allNodes(), opt = (arr, cur) => arr.map(([v, t]) => `<option value="${esc(v)}" ${v === cur ? "selected" : ""}>${esc(t)}</option>`).join("");
    const nodeOpts = nodes.map(n => [n[0], n[2]]).sort((a, b) => a[1].localeCompare(b[1]));
    return `<h3>Map your own company</h3><p class="hint" style="margin-top:0">Add the systems, vendors and data flows your company really has. They're saved with your GRC work and appear on the canvas in the lane and stage you choose.</p>
      <div class="nv-forms">
      <form id="lvAddN" class="nv-form"><h4>Add a system or party</h4>
        <label>Name<input name="label" required maxlength="40" placeholder="e.g. Zoho People"></label>
        <label>Type<select name="type">${opt(Object.entries(NTYPE))}</select></label>
        <label>Whose data<select name="lane">${opt(LANES.map(l => [l[0], l[1]]))}</select></label>
        <label>Stage<select name="stage">${opt(STAGES.map((st2, i) => [String(i), st2[0]]))}</select></label>
        <label>Main data it holds<select name="data">${opt(Object.entries(DATA))}</select></label>
        <label class="wide">What it does<input name="desc" maxlength="160" placeholder="One line"></label>
        <label class="wide">Why it matters<input name="why" maxlength="160"></label>
        <button class="btn small primary" type="submit">Add system</button></form>
      <form id="lvAddF" class="nv-form"><h4>Add a data flow</h4>
        <label>From<select name="from">${opt(nodeOpts)}</select></label>
        <label>To<select name="to">${opt(nodeOpts, nodeOpts[1] && nodeOpts[1][0])}</select></label>
        <label>Data<select name="data">${opt(Object.entries(DATA))}</select></label>
        <label>Sensitivity<select name="cls">${opt(Object.entries(CLS).map(([k, v]) => [k, v[0]]))}</select></label>
        <label>Direction<select name="both">${opt([["0", "One way"], ["1", "Both ways"]])}</select></label>
        <label>Whose data<select name="subj">${opt(LANES.map(l => [l[0], l[1]]))}</select></label>
        <fieldset class="nv-rwx"><legend>Rights on this path</legend>${["R", "W", "X"].map(r => `<label><input type="checkbox" name="acc" value="${r}" ${r === "R" ? "checked" : ""}> ${ACCW[r]}</label>`).join("")}</fieldset>
        <fieldset class="nv-ctl-pick"><legend>Controls on this path</legend>${SORDER.map(k => `<label><input type="checkbox" name="ctrl" value="${k}"> <span class="nv-code ob-${OBL[k][0]}">${KCODE[k]}</span> ${esc(K[k].name)}</label>`).join("")}</fieldset>
        <label class="wide">How<input name="how" maxlength="160" placeholder="e.g. Nightly SFTP export"></label>
        <button class="btn small primary" type="submit">Add data flow</button></form>
      </div>
      <h4>Your additions</h4>
      ${c.nodes.length || c.flows.length ? `<ul class="nv-mine">${c.nodes.map(n => `<li><b>${esc(n.label)}</b> <small>${esc(NTYPE[n.type])} · ${esc(LANES.find(l => l[0] === n.lane)[1])} · ${esc(STAGES[n.stage][0])}</small> <button type="button" class="btn small" data-rmn="${n.id}">Remove</button></li>`).join("")}
        ${c.flows.map(f => `<li>${esc((N[f.from] || {}).label || "?")} ${f.both ? "⇄" : "→"} ${esc((N[f.to] || {}).label || "?")} <small>${esc(DATA[f.data])} · ${esc(f.acc)}${f.ctrl.length ? " · " + f.ctrl.map(k => KCODE[k]).join(", ") : " · no controls"}</small> <button type="button" class="btn small" data-rmf="${f.id}">Remove</button></li>`).join("")}</ul>` : `<p class="hint">Nothing added yet.</p>`}`;
  }
  function lvBody() { return LV.tab === "ctl" ? lvCtlTab() : LV.tab === "edit" ? lvEditTab() : lvDetails(); }

  function lvPaint() {
    if (!lvEl) return;
    if (sel && !(sel.t === "k" ? K[sel.id] : sel.t === "n" ? N[sel.id] : F.find(f => f.id === sel.id))) sel = null;   // the item was removed
    const o = off(), Hs = new Set(LV.foc); if (sel && sel.t === "n") Hs.add(sel.id);
    const kf = sel && sel.t === "k" ? sel.id : null, ff = sel && sel.t === "f" ? sel.id : null, any = Hs.size || kf || ff, litN = new Set(Hs), litK = new Set(kf ? [kf] : []);
    if (kf) { const s = SUBS.find(x => x.k === kf); if (s) litN.add(s.host); }
    F.forEach(f => {
      const g = lvEl.querySelector(`.lv-e[data-dff="${f.id}"]`); if (!g) return;
      const vis = filt === "all" || f.data === filt || ff === f.id;
      const fin = Hs.has(f.to) && !Hs.has(f.from), fout = Hs.has(f.from) && !Hs.has(f.to), inner = Hs.has(f.from) && Hs.has(f.to);
      const sOk = subj === "all" || subjOf(f) === subj;
      const lit = sOk && (!any || fin || fout || inner || (kf && f.ctrl.includes(kf)) || ff === f.id);
      if ((any || subj !== "all") && lit && vis) { litN.add(f.from); litN.add(f.to); f.ctrl.forEach(k => litK.add(k)); }
      g.classList.toggle("hide", !vis); g.classList.toggle("dim", !lit); g.classList.toggle("on", !!any && lit); g.classList.toggle("exposed", exposedFlow(f, o));
      const pw = lvEl.querySelector(`.lv-pw[data-pf="${f.id}"]`);
      pw.setAttribute("class", "lv-pw" + (vis ? "" : " hide") + (lit ? "" : " dim") + (any && lit ? " on" : "") + (fin ? " in" : "") + (fout ? " out" : "") + (exposedFlow(f, o) ? " exposed" : ""));
      const gg = lvEl.querySelector(`.nv-gates[data-gf="${f.id}"]`);
      if (gg) { gg.setAttribute("class", "nv-gates" + (vis ? "" : " hide") + (lit ? "" : " dim") + (any && lit ? " on" : ""));
        gg.querySelectorAll(".nv-gate").forEach(x => { x.classList.toggle("hit", kf === x.dataset.gk); x.classList.toggle("off", o.has(x.dataset.gk)); }); }
      const t = pw.querySelector(".lv-pill text"), rc = pw.querySelector(".lv-pill rect");
      t.textContent = (fin ? "IN · " : fout ? "OUT · " : "") + t.dataset.t;
      let w = 60; try { w = t.getComputedTextLength() + 16; } catch (e) { /* not rendered yet */ } rc.setAttribute("width", w); rc.setAttribute("x", -w / 2);
    });
    const anyN = any || subj !== "all";
    $$(".nv-lane", lvEl).forEach(g => g.classList.toggle("dim", subj !== "all" && g.dataset.lane !== subj));
    allNodes().forEach(n => { const g = lvEl.querySelector(`.lv-n[data-dfn="${n[0]}"]`); if (!g) return; const ex = nodeCtrls(n[0]).some(k => o.has(k));
      g.classList.toggle("dim", !!anyN && !litN.has(n[0])); g.classList.toggle("on", Hs.has(n[0])); g.classList.toggle("exposed", ex); g.setAttribute("aria-pressed", Hs.has(n[0]) ? "true" : "false"); });
    SUBS.forEach(s => { const g = lvEl.querySelector(`.nv-k[data-dfc="${s.k}"]`), dim = !!anyN && !litK.has(s.k) && !litN.has(s.host);
      g.classList.toggle("off", o.has(s.k)); g.classList.toggle("on", kf === s.k); g.classList.toggle("dim", dim);
      g.setAttribute("aria-label", `Control: ${K[s.k].name}, ${o.has(s.k) ? "removed" : "in place"}`);
      lvEl.querySelector(`.nv-link[data-sl="${s.k}"]`).setAttribute("class", "nv-link" + (dim ? " dim" : "") + (o.has(s.k) ? " off" : "") + (kf === s.k ? " on" : ""));
      lvEl.querySelector(`.nv-port[data-sp="${s.k}"]`).classList.toggle("dim", dim); });
    const sc = score(o), exF = F.filter(f => exposedFlow(f, o)).length;
    $("#lvKpi", lvEl).innerHTML = `<span><b class="${sc < 85 ? "bad" : ""}">${sc}%</b> posture</span><span><b>${CTRL.length - o.size}/${CTRL.length}</b> controls</span><span><b class="${exF ? "bad" : ""}">${exF}</b> exposed flows</span>`;
    $$("[data-dfv]", lvEl).forEach(b => { const on = LV.foc.has(b.dataset.dfv); b.classList.toggle("on", on); b.setAttribute("aria-pressed", on); });
    $("#lvClearV", lvEl).hidden = !LV.foc.size && !sel;
    const gb = $("#lvGates", lvEl); gb.setAttribute("aria-pressed", LV.gates); gb.classList.toggle("on", LV.gates); $("#lvSvg", lvEl).classList.toggle("show-gates", LV.gates);
    $$("[data-lvtab]", lvEl).forEach(b => b.setAttribute("aria-selected", b.dataset.lvtab === LV.tab));
    $("#lvBody", lvEl).innerHTML = lvBody();
    $("#lvSheet", lvEl).classList.toggle("closed", !LV.sheet);
    $("#lvSheetT", lvEl).setAttribute("aria-expanded", LV.sheet);
    $("#lvSel", lvEl).textContent = sel ? (sel.t === "n" ? N[sel.id].label : sel.t === "f" ? (f => `${N[f.from].label} ${f.both ? "⇄" : "→"} ${N[f.to].label}`)(F.find(f => f.id === sel.id)) : K[sel.id].name) : LV.foc.size ? `${LV.foc.size} vendor${LV.foc.size > 1 ? "s" : ""} highlighted` : "";
  }

  function lvOpen(keep) {
    const view0 = keep ? { k: LV.k, x: LV.x, y: LV.y } : null;
    lvClose(true);
    syncCustom();
    lvEl = document.createElement("div"); lvEl.className = "df-live"; lvEl.setAttribute("role", "dialog"); lvEl.setAttribute("aria-modal", "true"); lvEl.setAttribute("aria-label", "Architecture canvas");
    lvEl.innerHTML = `<header class="lv-bar">
        <a class="lv-btn" id="lvClose" href="#/grc/dataflow" aria-label="Close the architecture canvas">←<span class="lv-wide"> Back</span></a>
        <h1>GRAMAX-style SOC <em>· architecture</em><small>Assumed design · whose data, where it goes, which controls apply</small></h1>
        <div class="lv-kpi" id="lvKpi"></div>
        <button type="button" class="lv-btn" id="lvGates" aria-pressed="false">☷<span class="lv-wide"> Show controls on every path</span></button>
        ${lvEl.requestFullscreen ? `<button type="button" class="lv-btn" id="lvFs" aria-label="Full screen">⛶</button>` : ""}
      </header>
      <div class="lv-row" role="group" aria-label="Highlight vendors"><span class="lbl">Highlight vendors</span>
        ${vendorIds().map(id => `<button type="button" class="chip" data-dfv="${id}" aria-pressed="false">${esc(N[id].label)}</button>`).join("")}
        <button type="button" class="chip" id="lvClearV">Clear</button>
        <label class="lv-sel"><span class="lbl">Whose data</span><select id="lvSubj" aria-label="Show whose data">${[["all", "Everyone"]].concat(Object.entries(SUBJ)).map(([k, t]) => `<option value="${k}" ${subj === k ? "selected" : ""}>${esc(t)}</option>`).join("")}</select></label>
        <label class="lv-sel"><span class="lbl">Data</span><select id="lvData" aria-label="Show data type">${[["all", "All data"]].concat(Object.entries(DATA)).map(([k, t]) => `<option value="${k}" ${filt === k ? "selected" : ""}>${esc(t)}</option>`).join("")}</select></label></div>
      <div class="lv-stage" id="lvStage">${lvSvg()}
        <div class="nv-tools" role="group" aria-label="Zoom"><button type="button" class="lv-btn" id="lvFit" aria-label="Fit to screen" title="Fit">⤢</button><button type="button" class="lv-btn" id="lvIn" aria-label="Zoom in" title="Zoom in">+</button><button type="button" class="lv-btn" id="lvOut" aria-label="Zoom out" title="Zoom out">−</button><output id="lvZ">100%</output></div>
        <details class="lv-legend nv-key"><summary>Key</summary><div>${Object.values(CLS).map(([t, c]) => `<span><i style="background:${c}"></i>${t}</span>`).join("")}<span><i class="lv-dash"></i>Execute</span><span>→ one way</span><span>⇄ both ways</span><span><b>R</b> read <b>W</b> write <b>X</b> execute</span><span><i class="nv-kdot"></i>Control on a system</span><span><i class="nv-kgate"></i>Control on a path, numbered in order</span><span><i class="ob-sw ob-stat"></i>Statutory</span><span><i class="ob-sw ob-reg"></i>Regulatory</span><span><i class="ob-sw ob-bp"></i>Best practice</span></div></details>
        <p class="lv-hint">Drag to move · scroll or pinch to zoom</p></div>
      <section class="lv-sheet" id="lvSheet" aria-labelledby="lvSheetH"><h2 class="sr-only" id="lvSheetH">Details</h2>
        <div class="nv-tabs"><div role="tablist" aria-label="Panel">
          <button type="button" role="tab" data-lvtab="details" aria-controls="lvBody">Details</button><button type="button" role="tab" data-lvtab="ctl" aria-controls="lvBody">Controls</button><button type="button" role="tab" data-lvtab="edit" aria-controls="lvBody">Edit map</button></div>
          <b id="lvSel" class="nv-sel"></b><button type="button" class="lv-btn nv-chev" id="lvSheetT" aria-controls="lvBody" aria-expanded="true" aria-label="Show or hide the panel">▾</button></div>
        <div class="lv-body" id="lvBody" role="tabpanel" aria-live="polite"></div></section>`;
    document.body.appendChild(lvEl);
    lvInert = [...document.body.children].filter(el => el !== lvEl && !el.inert); lvInert.forEach(el => { el.inert = true; });
    document.documentElement.classList.add("df-lock");
    lvBind(); lvPaint();
    requestAnimationFrame(() => {
      if (view0) { Object.assign(LV, view0); lvApply(); lvPaint(); const t = lvEl.querySelector(`[data-lvtab="${LV.tab}"]`); if (t) t.focus(); return; }
      lvFit(); lvPaint(); const c = $("#lvClose", lvEl); if (c) c.focus(); setTimeout(() => { if (lvEl) lvFit(); }, 350); });
  }
  function lvClose() {
    if (!lvEl) return; lvEl.remove(); lvEl = null; lvInert.forEach(el => { el.inert = false; }); lvInert = [];
    document.documentElement.classList.remove("df-lock"); if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }
  addEventListener("hashchange", () => { if (lvEl && !/^#\/grc\/dataflow\/live/.test(location.hash)) lvClose(); });

  function lvApply() {
    if (!lvEl) return;
    const vp = $("#lvVp", lvEl), stg = $("#lvStage", lvEl); if (!vp) return;
    vp.setAttribute("transform", `translate(${LV.x.toFixed(1)} ${LV.y.toFixed(1)}) scale(${LV.k.toFixed(4)})`);
    stg.style.backgroundSize = `${22 * LV.k}px ${22 * LV.k}px`; stg.style.backgroundPosition = `${LV.x}px ${LV.y}px`;
    $("#lvZ", lvEl).textContent = Math.round(LV.k * 100) + "%";
  }
  function lvZoom(f, cx, cy) {
    const s = $("#lvSvg", lvEl).getBoundingClientRect(), k2 = Math.min(3, Math.max(0.15, LV.k * f));
    if (cx == null) { cx = s.width / 2; cy = s.height / 2; }
    LV.x = cx - (cx - LV.x) * k2 / LV.k; LV.y = cy - (cy - LV.y) * k2 / LV.k; LV.k = k2; lvApply();
  }
  function lvFit() {
    const s = $("#lvSvg", lvEl).getBoundingClientRect(); if (!s.width) return;
    const fk = Math.min(s.width / (LW + 40), s.height / (LH + 40));
    if (fk >= 0.32 || innerWidth > 760) { LV.k = fk; LV.x = (s.width - LW * fk) / 2; LV.y = (s.height - LH * fk) / 2; }
    else { LV.k = Math.max(0.32, Math.min(0.45, s.height / 700)); LV.x = 8; LV.y = 8 - 20 * LV.k; } // small screens: start at the client sites
    lvApply();
  }
  function lvPills() {
    const top = $("#lvTop", lvEl);
    $$(".lv-e", lvEl).forEach(g => { const p = g.querySelector(".lv-line"), L2 = p.getTotalLength(), m = p.getPointAtLength(L2 / 2), pw = g.querySelector(".lv-pw"); if (!pw) return;
      pw.setAttribute("transform", `translate(${m.x.toFixed(1)} ${m.y.toFixed(1)})`);
      const gg = g.querySelector(".nv-gates"), items = gg ? [...gg.children] : [], n = items.length;
      if (gg) {
        const room = L2 / 2 - 34 - 20, fit = room >= n * 46;
        items.forEach((it, i) => { const d = fit ? 20 + 23 + i * 46 : 20 + (i + 0.5) * (L2 - 40) / n, q = p.getPointAtLength(Math.min(L2 - 10, d)), off = !fit && (L2 - 40) / n < 46 ? (i % 2 ? 14 : -14) : 0;
          it.setAttribute("transform", `translate(${q.x.toFixed(1)} ${(q.y + off).toFixed(1)})`); });
        top.appendChild(gg);
      }
      top.appendChild(pw); });
  }

  function lvBind() {
    const svgEl = $("#lvSvg", lvEl);
    lvPills();
    const pickL = s => { sel = sel && sel.t === s.t && sel.id === s.id ? null : s; if (sel) { LV.sheet = true; LV.tab = "details"; } lvPaint(); };
    const tog = id => { const s = st(), o = new Set(s.off); if (o.has(id)) o.delete(id); else o.add(id); s.off = [...o]; A.save(); };
    const pts = new Map(); let drag = null, moved = false, pinch = null;
    svgEl.addEventListener("pointerdown", e => {
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pts.size === 1) { moved = false; drag = { x: e.clientX, y: e.clientY, ox: LV.x, oy: LV.y }; }
      else if (pts.size === 2) { const [a, b] = [...pts.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, k: LV.k }; drag = null; moved = true; }
    });
    svgEl.addEventListener("pointermove", e => {
      if (!pts.has(e.pointerId)) return; pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pinch && pts.size === 2) { const [a, b] = [...pts.values()], r = svgEl.getBoundingClientRect(), d = Math.hypot(a.x - b.x, a.y - b.y);
        lvZoom(pinch.k * d / pinch.d / LV.k, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top); return; }
      if (drag) { const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (!moved && Math.hypot(dx, dy) > 5) { moved = true; try { svgEl.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ } svgEl.classList.add("grabbing"); }
        if (moved) { LV.x = drag.ox + dx; LV.y = drag.oy + dy; lvApply(); } }
    });
    const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; if (!pts.size) { drag = null; svgEl.classList.remove("grabbing"); } };
    svgEl.addEventListener("pointerup", up); svgEl.addEventListener("pointercancel", up);
    svgEl.addEventListener("wheel", e => { e.preventDefault(); const r = svgEl.getBoundingClientRect();
      if (e.shiftKey) { LV.x -= e.deltaY; lvApply(); return; }
      lvZoom(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0015)), e.clientX - r.left, e.clientY - r.top); }, { passive: false });
    const hit = t => { const n = t.closest("[data-dfn]"), c = t.closest("[data-dfc]"), f = t.closest("[data-dff]"); return n ? { t: "n", id: n.dataset.dfn } : c ? { t: "k", id: c.dataset.dfc } : f ? { t: "f", id: f.dataset.dff } : null; };
    svgEl.addEventListener("click", e => {
      if (moved) { moved = false; return; }
      const h = hit(e.target);
      if (h && h.t === "n" && (e.shiftKey || e.ctrlKey || e.metaKey)) { if (LV.foc.has(h.id)) LV.foc.delete(h.id); else LV.foc.add(h.id); sel = null; LV.sheet = true; LV.tab = "details"; lvPaint(); }
      else if (h) pickL(h);
      else if (sel) { sel = null; lvPaint(); }
    });
    svgEl.addEventListener("keydown", e => {
      const h = e.target !== svgEl && e.target.closest ? hit(e.target) : null;
      if ((e.key === "Enter" || e.key === " ") && h) { e.preventDefault(); pickL(h); return; }
      const step = 60, k = e.key;
      if (k === "+" || k === "=") lvZoom(1.2); else if (k === "-" || k === "_") lvZoom(1 / 1.2); else if (k === "0") lvFit();
      else if (e.target === svgEl && /^Arrow/.test(k)) { if (k === "ArrowLeft") LV.x += step; if (k === "ArrowRight") LV.x -= step; if (k === "ArrowUp") LV.y += step; if (k === "ArrowDown") LV.y -= step; lvApply(); }
      else return; e.preventDefault();
    });
    lvEl.addEventListener("click", e => {
      if (svgEl.contains(e.target)) return;
      const t = e.target.closest("button, a"); if (!t) return;
      if (t.dataset.lvtab) { LV.tab = t.dataset.lvtab; LV.sheet = true; lvPaint(); return; }
      if (t.dataset.rmn) { const c = custom(), id = t.dataset.rmn; c.nodes = c.nodes.filter(n => n.id !== id); c.flows = c.flows.filter(f => f.from !== id && f.to !== id); if (sel && sel.id === id) sel = null; A.save(); lvOpen(true); return; }
      if (t.dataset.rmf) { const c = custom(), id = t.dataset.rmf; c.flows = c.flows.filter(f => f.id !== id); if (sel && sel.id === id) sel = null; A.save(); lvOpen(true); return; }
      if (t.dataset.dfv) { const id = t.dataset.dfv; if (LV.foc.has(id)) LV.foc.delete(id); else LV.foc.add(id); sel = null; LV.sheet = true; LV.tab = "details"; lvPaint(); return; }
      if (t.dataset.dfsel) { pickL({ t: "k", id: t.dataset.dfsel }); return; }
      if (t.dataset.dfk) { if (t.classList.contains("df-chip")) pickL({ t: "k", id: t.dataset.dfk }); else { tog(t.dataset.dfk); lvPaint(); } return; }
      if (t.dataset.dff) { pickL({ t: "f", id: t.dataset.dff }); return; }
      if (t.dataset.dfn) { pickL({ t: "n", id: t.dataset.dfn }); return; }
      switch (t.id) {
        case "lvIn": lvZoom(1.25); break; case "lvOut": lvZoom(0.8); break; case "lvFit": lvFit(); break;
        case "lvClearV": LV.foc.clear(); sel = null; lvPaint(); break;
        case "lvReset": st().off = []; A.save(); lvPaint(); break;
        case "lvSheetT": LV.sheet = !LV.sheet; lvPaint(); break;
        case "lvFs": if (document.fullscreenElement) document.exitFullscreen(); else lvEl.requestFullscreen().catch(() => {}); break;
        case "lvGates": LV.gates = !LV.gates; lvPaint(); break;
      }
    });
    const uid = () => "u" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    lvEl.addEventListener("submit", e => {
      e.preventDefault(); const fm = e.target, fd = new FormData(fm), c = custom();
      if (fm.id === "lvAddN") {
        const label = String(fd.get("label") || "").trim().slice(0, 40); if (!label) return;
        c.nodes.push({ id: uid(), label, type: fd.get("type"), lane: fd.get("lane"), stage: +fd.get("stage"), data: fd.get("data"), desc: String(fd.get("desc") || "").trim().slice(0, 160), why: String(fd.get("why") || "").trim().slice(0, 160) });
        A.save(); A.toast(`${label} added to the canvas`); LV.tab = "edit"; lvOpen(true);
      }
      if (fm.id === "lvAddF") {
        const from = fd.get("from"), to = fd.get("to"); if (!from || from === to) { A.toast("Pick two different systems"); return; }
        const acc = fd.getAll("acc").join(" ") || "R";
        c.flows.push({ id: uid(), from, to, data: fd.get("data"), cls: fd.get("cls"), both: fd.get("both") === "1", acc, subj: fd.get("subj"), ctrl: fd.getAll("ctrl"), how: String(fd.get("how") || "").trim().slice(0, 160) });
        A.save(); A.toast("Data flow added"); LV.tab = "edit"; lvOpen(true);
      }
    });
    lvEl.addEventListener("change", e => {
      if (e.target.dataset.dftog) { tog(e.target.dataset.dftog); lvPaint(); }
      if (e.target.id === "lvData") { filt = e.target.value; lvPaint(); }
      if (e.target.id === "lvSubj") { subj = e.target.value; lvPaint(); }
    });
    lvEl.addEventListener("keydown", e => {
      if (e.key === "Escape") { if (sel || LV.foc.size) { sel = null; LV.foc.clear(); lvPaint(); } else location.hash = "#/grc/dataflow"; return; }
      const tab = e.target.closest && e.target.closest("[data-lvtab]");
      if (tab && (e.key === "ArrowRight" || e.key === "ArrowLeft")) { const order = ["details", "ctl", "edit"], i = order.indexOf(LV.tab); LV.tab = order[(i + (e.key === "ArrowRight" ? 1 : 2)) % 3]; lvPaint(); const nb = lvEl.querySelector(`[data-lvtab="${LV.tab}"]`); if (nb) nb.focus(); }
    });
    if (window.ResizeObserver) { let lw = 0, lh = 0; const ro = new ResizeObserver(en => { if (!lvEl) { ro.disconnect(); return; } const r = en[0].contentRect;
      if (lw && lh && (r.width !== lw || r.height !== lh)) { LV.x += (r.width - lw) / 2; LV.y += (r.height - lh) / 2; lvApply(); } lw = r.width; lh = r.height; }); ro.observe($("#lvStage", lvEl)); }
  }

  function view(mode) {
    syncCustom();
    if (mode === "live") return `<div class="page"><p class="lede">Opening the live map… <a href="#/grc/dataflow">Back to the data flow map</a></p></div>`;
    const o = off(), sc = score(o), exF = F.filter(f => exposedFlow(f, o)).length;
    return `<div class="page grc-dataflow"><a class="kicker" href="#/grc">← Learn GRC · Tools</a>
      <h1 class="h-display">Data flow <em>map</em></h1>
      <p class="lede">Where data comes from and goes to in a managed security provider like GRAMAX Cybertech: client, vendor and staff data, each through collect, detect and analyse, respond and report. Open the canvas and tap any system, path or control to see why it matters, what it solves, what happens if it's removed, and whether it's statutory, regulatory or best practice. Add your own company's systems from its <b>Edit map</b> tab.</p>
      <p class="df-note"><b>Assumed design.</b> Based on public information (GRAMAX's ICDC for IT, OT and IoT, its Securonix SIEM partnership, GMR's Delhi and Hyderabad airports, clients in the UK and Singapore). The internal systems, flows, vendors and access below are illustrative, not GRAMAX's real architecture.</p>
      <section class="df-kpis" aria-label="Security posture">
        <div class="df-gauge ${sc >= 85 ? "good" : sc >= 65 ? "mid" : "low"}"><b>${sc}%</b><span>posture in this simulation</span><i style="width:${sc}%"></i></div>
        <div><b>${CTRL.length - o.size}/${CTRL.length}</b><span>controls in place</span></div><div><b class="${exF ? "bad" : ""}">${exF}</b><span>exposed data flows</span></div><div><b>${F.filter(f => f.data === "act").length}</b><span>execute-access paths</span></div>
      </section>
      <a class="card lv-cta" href="#/grc/dataflow/live"><span class="lv-cta-dot" aria-hidden="true"></span><div><b>Open the architecture canvas, full screen</b><small>Laid out like a workflow: stages left to right, every control under the system it protects and on each path in the order it applies (MFA first, then access, then the rest), read/write/execute on each path, and vendor highlight.</small></div><span class="start-arrow" aria-hidden="true">→</span></a>

      <h2 class="h-section">Controls: switch off to see the effect</h2>
      <p class="sub">Each control's weight reflects how much it protects. Switch one off and the canvas shows what becomes exposed; tap its name to see it on the canvas.</p>
      <div class="df-ctrls">${CTRL.map(c => `<div class="df-ctrl ${o.has(c[0]) ? "off" : ""}"><button type="button" class="df-cname" data-dfsel="${c[0]}">${esc(c[1])}<small>${esc(c[2])} · weight ${c[3]} · ${F.filter(f => f.ctrl.includes(c[0])).length} flows</small></button>
        <label class="df-sw"><input type="checkbox" data-dftog="${c[0]}" ${o.has(c[0]) ? "" : "checked"} aria-label="${esc(c[1])} in place"><span></span></label></div>`).join("")}</div>
      ${o.size ? `<p><button class="btn small" id="dfReset">Put all controls back</button></p>` : ""}
      <h2 class="h-section">Who can read, write or execute</h2>
      <div class="tbl-wrap"><table class="tbl df-acc"><thead><tr><th>Role</th>${SYS.map(s => `<th>${esc(s)}</th>`).join("")}</tr></thead><tbody>${ACCESS.map(([r, v]) => `<tr><th scope="row">${esc(r)}</th>${v.map(x => `<td class="${/X/.test(x) ? "x" : /W/.test(x) ? "w" : /R/.test(x) ? "r" : ""}">${esc(x)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
      <p class="hint">R read, W write (change or delete), X execute (run actions or commands). Execute rights into client systems only through the PAM jump host.</p>
      <h2 class="h-section">All data flows</h2>
      <div class="tbl-wrap"><table class="tbl df-list"><thead><tr><th>From</th><th>To</th><th>Data</th><th>Class</th><th>How</th><th>Controls</th></tr></thead><tbody>${F.map(f => `<tr class="${exposedFlow(f, o) ? "df-exp" : ""}"><td>${esc(N[f.from].label)}</td><td>${esc(N[f.to].label)}</td><td>${esc(DATA[f.data])}</td><td><span class="df-cls" style="--c:${CLS[f.cls][1]}">${CLS[f.cls][0]}</span></td><td>${esc(f.how)}</td><td>${f.ctrl.map(k => `<span class="${o.has(k) ? "df-miss" : ""}">${esc(K[k].name)}</span>`).join(", ")}</td></tr>`).join("")}</tbody></table></div>
      <p class="hint">Sources for the public facts: <a href="https://gramax.ai/services/integrated-cyber-defence-center-icdc" target="_blank" rel="noopener">GRAMAX: Integrated Cyber Defence Center</a> · <a href="https://itbrief.in/story/securonix-partners-gramax-on-india-critical-cyber-defence" target="_blank" rel="noopener">IT Brief India on the Securonix partnership</a> · <a href="https://cxotoday.com/media-coverage/securonix-and-gramax-cybertech-join-forces-to-protect-indias-critical-infrastructure/" target="_blank" rel="noopener">CXOToday</a>. See also <a href="#/grc/visuals/flow">Diagrams: data flows</a> and the <a href="#/grc/vendors">vendor register</a>.</p>
    </div>`;
  }

  function bind(mode) {
    if (mode === "live") { lvOpen(); return; }
    const rr = () => A.rerender();
    const pick = s => { sel = sel && sel.t === s.t && sel.id === s.id ? null : s; rr(); if (sel && innerWidth < 1500) setTimeout(() => { const p = $(".df-panel"); if (p) p.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, 60); };
    const act = (el, fn) => { el.addEventListener("click", fn); el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fn(); } }); };
    $$("[data-dfn]").forEach(g => act(g, () => pick({ t: "n", id: g.dataset.dfn })));
    $$("[data-dff]").forEach(g => act(g, () => pick({ t: "f", id: g.dataset.dff })));
    $$("[data-dfsel]").forEach(b => b.addEventListener("click", () => { sel = { t: "k", id: b.dataset.dfsel }; LV.tab = "details"; LV.sheet = true; location.hash = "#/grc/dataflow/live"; }));
    const tog = id => { const s = st(), o = new Set(s.off); if (o.has(id)) o.delete(id); else o.add(id); s.off = [...o]; A.save(); };
    $$("[data-dfk]").forEach(b => b.addEventListener("click", () => { if (b.classList.contains("df-chip")) { pick({ t: "k", id: b.dataset.dfk }); return; } tog(b.dataset.dfk); rr(); }));
    $$("[data-dftog]").forEach(c => c.addEventListener("change", () => { tog(c.dataset.dftog); rr(); }));
    $$("[data-dffilt]").forEach(b => b.addEventListener("click", () => { filt = b.dataset.dffilt; rr(); }));
    const cl = $("#dfClear"); if (cl) cl.addEventListener("click", () => { sel = null; rr(); });
    const rs = $("#dfReset"); if (rs) rs.addEventListener("click", () => { st().off = []; A.save(); rr(); });
  }
  window.GRC_DATAFLOW = { view, bind };
})();
