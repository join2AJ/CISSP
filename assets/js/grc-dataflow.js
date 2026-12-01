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
    const chips = ids => ids.map(k => `<button type="button" class="df-chip ${o.has(k) ? "off" : ""}" data-dfk="${k}">${o.has(k) ? "✗ " : "✓ "}${esc(K[k].name)}</button>`).join("");
    if (sel.t === "n") { const n = N[sel.id], fl = F.filter(f => f.from === n.id || f.to === n.id), ks = nodeCtrls(n.id), miss = ks.filter(k => o.has(k));
      return `<span class="kicker">${esc(n.kind)} · ${esc(ZONES.find(z => z[0] === n.zone)[1])}</span><h3>${esc(n.label)}</h3><p>${esc(n.desc)}</p>
        <dl class="df-dl"><dt>Data</dt><dd>${n.data.map(d => esc(DATA[d])).join(", ")}</dd><dt>Why it matters</dt><dd>${esc(n.why)}</dd><dt>If it's lost or compromised</dt><dd>${esc(n.lost)}</dd>
        ${n.comp.length ? `<dt>Compensating options</dt><dd><ul>${n.comp.map(c => `<li>${esc(c)}</li>`).join("")}</ul></dd>` : ""}</dl>
        ${miss.length ? `<p class="df-alert">In your simulation this system is missing: ${miss.map(k => esc(K[k].name)).join(", ")}.</p>` : ""}
        <h4>Data flows (${fl.length})</h4><ul class="df-flows">${fl.map(f => `<li><button type="button" class="df-link" data-dff="${f.id}">${f.from === n.id ? "→ " + esc(N[f.to].label) : "← " + esc(N[f.from].label)}</button> <small>${esc(DATA[f.data])}, ${CLS[f.cls][0]}</small></li>`).join("")}</ul>
        <h4>Controls protecting it</h4><div class="df-chips">${chips(ks)}</div>`; }
    if (sel.t === "f") { const f = F.find(x => x.id === sel.id), miss = f.ctrl.filter(k => o.has(k));
      return `<span class="kicker">Data flow · ${CLS[f.cls][0]}</span><h3>${esc(N[f.from].label)} → ${esc(N[f.to].label)}</h3>
        <dl class="df-dl"><dt>Data</dt><dd>${esc(DATA[f.data])}</dd><dt>How</dt><dd>${esc(f.how)}</dd><dt>Why it matters</dt><dd>${esc(f.why)}</dd>
        <dt>Access type</dt><dd>${f.data === "act" ? "Execute: actions are taken inside the destination system" : "Data moves; the receiver reads and stores it"}</dd></dl>
        ${miss.length ? `<p class="df-alert">Exposed in your simulation: ${miss.map(k => esc(K[k].name)).join(", ")} removed. ${miss.map(k => esc(K[k].removed)).join(" ")}</p>` : `<p class="df-ok">All its controls are in place.</p>`}
        <h4>Controls on this flow</h4><div class="df-chips">${chips(f.ctrl)}</div>`; }
    const k = K[sel.id], fl = F.filter(f => f.ctrl.includes(k.id)), nodes = [...new Set(fl.flatMap(f => [f.from, f.to]))], now = score(o), o2 = new Set(o); if (o2.has(k.id)) o2.delete(k.id); else o2.add(k.id);
    const after = score(o2), wasOff = o.has(k.id);
    return `<span class="kicker">Control · ${esc(k.type)} · workbench ${esc(k.ref)}</span><h3>${esc(k.name)}</h3>
      <dl class="df-dl"><dt>Why it's here</dt><dd>${esc(k.why)}</dd><dt>Problem it solves</dt><dd>${esc(k.solves)}</dd><dt>If it's removed</dt><dd>${esc(k.removed)}</dd>
      <dt>How much less secure</dt><dd>Posture ${wasOff ? `would rise from <b>${now}%</b> to <b>${after}%</b> if you put it back` : `drops from <b>${now}%</b> to <b>${after}%</b> (−${now - after} points)`}; <b>${fl.length}</b> data flow${fl.length === 1 ? "" : "s"} and <b>${nodes.length}</b> systems lose this protection.</dd>
      <dt>Compensating controls</dt><dd><ul>${k.comp.map(c => `<li>${esc(c)}</li>`).join("")}</ul></dd></dl>
      <button type="button" class="btn small ${wasOff ? "primary" : ""}" data-dfk="${k.id}">${wasOff ? "Put it back" : "Simulate removing it"}</button>
      <h4>Where it applies</h4><ul class="df-flows">${fl.map(f => `<li><button type="button" class="df-link" data-dff="${f.id}">${esc(N[f.from].label)} → ${esc(N[f.to].label)}</button></li>`).join("")}</ul>`;
  }

  function view() {
    const o = off(), sc = score(o), exF = F.filter(f => exposedFlow(f, o)).length;
    return `<div class="page grc-dataflow"><a class="kicker" href="#/grc">← Learn GRC · Tools</a>
      <h1 class="h-display">Data flow <em>map</em></h1>
      <p class="lede">Where data comes from and goes to in a managed security provider like GRAMAX Cybertech: client sites, the ICDC, corporate systems, vendors and regulators. Tap any system, arrow or control to see why it matters, what it solves, and what happens if it's removed.</p>
      <p class="df-note"><b>Assumed design.</b> Based on public information (GRAMAX's ICDC for IT, OT and IoT, its Securonix SIEM partnership, GMR's Delhi and Hyderabad airports, clients in the UK and Singapore). The internal systems, flows, vendors and access below are illustrative, not GRAMAX's real architecture.</p>
      <section class="df-kpis" aria-label="Security posture">
        <div class="df-gauge ${sc >= 85 ? "good" : sc >= 65 ? "mid" : "low"}"><b>${sc}%</b><span>posture in this simulation</span><i style="width:${sc}%"></i></div>
        <div><b>${CTRL.length - o.size}/${CTRL.length}</b><span>controls in place</span></div><div><b class="${exF ? "bad" : ""}">${exF}</b><span>exposed data flows</span></div><div><b>${F.filter(f => f.data === "act").length}</b><span>execute-access paths</span></div>
      </section>
      <div class="filters df-filt">${[["all", "All data"]].concat(Object.entries(DATA)).map(([k, t]) => `<button class="chip ${filt === k ? "on" : ""}" data-dffilt="${k}">${esc(t)}</button>`).join("")}${sel ? `<button class="chip" id="dfClear">Clear selection</button>` : ""}</div>
      <div class="df-layout"><div class="df-canvas">${svg()}</div><aside class="card df-panel" aria-live="polite">${panel()}</aside></div>
      <h2 class="h-section">Controls: switch off to see the effect</h2>
      <p class="sub">Each control's weight reflects how much it protects. Switch one off and the map shows what becomes exposed; tap its name for the full story.</p>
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

  function bind() {
    const rr = () => A.rerender();
    const pick = s => { sel = sel && sel.t === s.t && sel.id === s.id ? null : s; rr(); if (sel && innerWidth < 1500) setTimeout(() => { const p = $(".df-panel"); if (p) p.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, 60); };
    const act = (el, fn) => { el.addEventListener("click", fn); el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); fn(); } }); };
    $$("[data-dfn]").forEach(g => act(g, () => pick({ t: "n", id: g.dataset.dfn })));
    $$("[data-dff]").forEach(g => act(g, () => pick({ t: "f", id: g.dataset.dff })));
    $$("[data-dfsel]").forEach(b => b.addEventListener("click", () => pick({ t: "k", id: b.dataset.dfsel })));
    const tog = id => { const s = st(), o = new Set(s.off); if (o.has(id)) o.delete(id); else o.add(id); s.off = [...o]; A.save(); };
    $$("[data-dfk]").forEach(b => b.addEventListener("click", () => { if (b.classList.contains("df-chip")) { pick({ t: "k", id: b.dataset.dfk }); return; } tog(b.dataset.dfk); rr(); }));
    $$("[data-dftog]").forEach(c => c.addEventListener("change", () => { tog(c.dataset.dftog); rr(); }));
    $$("[data-dffilt]").forEach(b => b.addEventListener("click", () => { filt = b.dataset.dffilt; rr(); }));
    const cl = $("#dfClear"); if (cl) cl.addEventListener("click", () => { sel = null; rr(); });
    const rs = $("#dfReset"); if (rs) rs.addEventListener("click", () => { st().off = []; A.save(); rr(); });
  }
  window.GRC_DATAFLOW = { view, bind };
})();
