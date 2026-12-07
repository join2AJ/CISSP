/* LearNtime - Tech terms for GRC: hosting and cloud, who is responsible for what, Git and GitHub,
   GRC platforms (SAP GRC and others), identity, security tools, data and business systems.
   Each term: what it is, why it exists, what a GRC Manager checks. Terms are also added to the GRC glossary. */
(function () {
  "use strict";
  const A = window.App, { esc, $, $$ } = A;

  // [section id, title, intro, terms: [name, what it is, why it exists, what GRC checks]]
  const SECTIONS = [
    ["where", "Where systems run", "Where a system physically lives decides who controls it, who you audit, and which evidence you collect.", [
      ["On-premises (on-prem)", "Servers and network in a building you own or rent, run by your own staff.", "Full control, often needed for OT, legacy systems or strict data rules.", "Your own physical security, power and cooling, patching, backups and asset inventory. All evidence comes from you."],
      ["Off-premises (off-prem)", "Any system that runs outside your building: a colocation site, a hosting company or a public cloud.", "Cheaper and quicker than building your own data centre; someone else handles the building.", "Who runs which layer, the contract and the provider's certificates. 'Off-prem' alone doesn't say who runs the servers."],
      ["Colocation (colo)", "You rent rack space, power, cooling and guards in someone else's data centre and put your own servers in it.", "Professional facilities without building one.", "The facility's ISO 27001 or SOC 2 for physical security; your own controls for everything inside the rack; access lists for your engineers."],
      ["Managed hosting", "A provider owns and runs the servers for you, often including the operating system.", "Hand off day-to-day running to specialists.", "Exactly which tasks the provider does (patching, backups, monitoring) and evidence that they do them; SLA reports."],
      ["Private cloud", "Cloud-style self-service and virtual machines, but on infrastructure used by one organisation only, on-prem or hosted.", "Cloud flexibility with dedicated hardware.", "Same as on-prem if you run it; same as managed hosting if someone else runs it."],
      ["Public cloud", "Shared infrastructure from a provider such as AWS, Microsoft Azure, Google Cloud or Oracle Cloud, rented by the hour.", "Scale up and down fast, pay for use, global regions.", "Provider certificates (SOC 2, ISO 27001), the region your data sits in, and your own configuration (the part most breaches come from)."],
      ["Hybrid cloud", "A mix of on-prem systems and cloud services connected together, for example SAP on-prem plus Microsoft 365 in the cloud.", "Move gradually, keep sensitive or OT systems local.", "The links between the two (VPN, identity, data flows) and that each side has an owner. Gaps hide where on-prem rules meet cloud rules."],
      ["Multi-cloud", "Using more than one public cloud provider at the same time.", "Avoid lock-in, use each provider's strengths, resilience.", "One set of security standards across providers; more places for misconfiguration; exit plans for each."],
      ["Government community cloud", "Cloud services approved for government use; in India, providers empanelled by MeitY.", "Public-sector data must stay with approved providers.", "Empanelment status and data location in India for public-sector clients."],
      ["Edge", "Computing done close to where data is created, such as a sensor or gateway at an airport or plant.", "Speed, and keeping working when the link to the cloud drops.", "Physical security of edge devices, patching and remote access to them; common in OT."]
    ]],
    ["models", "Cloud service models", "The deeper into the stack the provider goes, the less you run, but you never hand over your data or who can access it.", [
      ["IaaS (Infrastructure as a Service)", "You rent virtual machines, storage and networks; you run everything from the operating system up. Example: AWS EC2, Azure VMs.", "Flexible, closest to running your own servers.", "Your OS hardening and patching, security groups (cloud firewalls), backups and logging. Provider covers hardware and hypervisor."],
      ["PaaS (Platform as a Service)", "The provider runs the servers, OS and runtime; you deploy your code and data. Example: Azure App Service, AWS RDS databases.", "Developers focus on the application, not servers.", "Your application security, data, access and configuration; the provider's certificates for the platform."],
      ["SaaS (Software as a Service)", "A finished application you use over the internet. Example: Microsoft 365, Salesforce, Zoho, Securonix SIEM.", "No servers or upgrades to manage at all.", "Vendor due diligence and SOC 2, SSO and MFA, user access reviews, data export and exit, where data is stored."],
      ["Serverless (FaaS)", "Small functions that run only when triggered; no server to manage. Example: AWS Lambda, Supabase Edge Functions.", "Pay per run, scales automatically.", "Who can deploy functions, secrets handling, logging; functions are easy to forget in an inventory."],
      ["Containers", "Packaged applications with everything they need to run, started in seconds. Example: Docker.", "Same app runs the same everywhere.", "Image scanning for vulnerabilities, trusted image sources, no secrets inside images."],
      ["Kubernetes (K8s)", "Software that runs and scales many containers across many servers.", "Run large container estates reliably.", "Cluster access (RBAC), network policies, patching of nodes; often misconfigured."]
    ]],
    ["servers", "Servers and infrastructure", "Words you'll hear in every audit walkthrough.", [
      ["Physical (bare-metal) server", "A real computer in a rack, running one operating system or a hypervisor.", "Raw performance, full control.", "Asset tag, location, owner, warranty, secure disposal of disks."],
      ["Virtual machine (VM)", "A software computer that runs on a physical server alongside others.", "Use hardware efficiently; build and copy servers fast.", "VM inventory (they multiply quietly), hardening templates, patching."],
      ["Hypervisor", "The layer that runs VMs on a physical server. Example: VMware ESXi, Hyper-V.", "Shares one machine safely between many VMs.", "Admin access to the hypervisor is admin over every VM on it: treat as privileged."],
      ["Region and availability zone", "A cloud region is a geographic area (for example Mumbai); zones are separate data centres inside it.", "Keep data local and survive a data centre failure.", "Data residency (which region), and that critical systems span more than one zone."],
      ["Load balancer", "Spreads traffic across several servers.", "Availability and scale.", "TLS settings, logging, health checks."],
      ["CDN", "Content delivery network: copies of a website kept close to users worldwide.", "Speed and protection from traffic floods (DDoS).", "Who manages it, what data it caches, contract and region."]
    ]],
    ["git", "Code and change: Git and GitHub", "Git records every change to code; GitHub hosts the code and adds reviews and automation. For GRC, this is change management evidence.", [
      ["Git", "Version control software that records every change to files, who made it and when.", "Teams can work on the same code and undo mistakes.", "It's the audit trail for code changes (ISO 27001 A.8.32, SOC 2 CC8.1)."],
      ["GitHub (and GitLab, Bitbucket)", "Online services that host Git repositories and add reviews, permissions and automation.", "Collaboration and control around code.", "Who has admin access, MFA enforced for all members, branch protection, audit log."],
      ["Repository (repo)", "A project's folder of files plus its full change history.", "One place for the code and its history.", "Inventory of repos, owners, which are public, which hold sensitive code."],
      ["Clone", "Copy a repository from GitHub to your own computer.", "Work locally.", "Code on laptops: disk encryption and leaver process matter."],
      ["Fork", "Your own copy of someone else's repository on GitHub.", "Propose changes to projects you can't write to.", "Forks of private code into personal accounts are a data leak risk."],
      ["Branch", "A separate line of work inside a repo, so changes don't affect the main version until they're ready.", "Work safely in parallel.", "Production code should come only from a protected main branch."],
      ["Commit", "A saved change with a message, author and time.", "A record of what changed and why.", "Commit messages linked to tickets give the 'why' an auditor asks for; signed commits prove who made them."],
      ["Push", "Send your local commits up to the shared repository on GitHub.", "Share your work with the team.", "Who can push directly to main (ideally nobody); no secrets pushed (secret scanning)."],
      ["Pull", "Download the latest changes from GitHub into your local copy and merge them in (git pull = fetch + merge).", "Stay up to date with the team.", "Little GRC impact on its own; don't confuse it with a pull request."],
      ["Fetch", "Download changes from GitHub without merging them yet.", "Look before you merge.", "No direct GRC check."],
      ["Pull request (PR)", "A request on GitHub to merge one branch into another, with discussion, review and checks. GitLab calls it a merge request.", "Someone else reviews a change before it reaches production.", "Your key change control: the author can't approve their own PR, required reviewers, tests passed, linked ticket. Sample PRs in an audit."],
      ["Merge", "Combine the changes from one branch into another.", "Bring finished work into the main version.", "Who merged, and was the PR approved first."],
      ["Rebase", "Replay your commits on top of the latest main branch to keep history tidy.", "Cleaner history.", "Force-pushing rewritten history to shared branches should be blocked."],
      ["Branch protection", "Rules on a branch: require reviews, passing checks, signed commits, no force push, no direct push.", "Enforce change control automatically.", "Screenshot or export of the rules is strong design evidence; check admins can't bypass them."],
      ["CODEOWNERS", "A file naming who must review changes to which folders.", "The right expert reviews sensitive code.", "Security-sensitive paths (authentication, payments) have security reviewers."],
      ["Tag and release", "A named, fixed version of the code, for example v2.4.0.", "Know exactly what is in production.", "Link releases to approved changes and deployment records."],
      ["CI/CD (GitHub Actions)", "Automation that builds, tests and deploys code whenever it changes: continuous integration and continuous delivery.", "Fast, repeatable releases.", "Who can change pipelines, how secrets are stored, that deploys only come from protected branches."],
      ["Secret scanning", "Automatic detection of passwords and keys accidentally committed.", "Leaked keys are a top cause of cloud breaches.", "Enabled on all repos, alerts handled, leaked keys rotated."],
      ["Dependabot and SCA", "Software composition analysis: checks the open-source libraries you use for known vulnerabilities and opens update PRs.", "Most code is third-party libraries.", "Critical alerts fixed within the patch policy timelines."],
      ["SAST and DAST", "Static testing reads the source code for flaws; dynamic testing attacks the running application.", "Find security bugs before attackers do.", "Run in the pipeline, high findings block release or have an approved exception."],
      ["SBOM", "Software bill of materials: a list of every component inside a piece of software. CERT-In has issued SBOM guidelines.", "Know if you're affected when a library is found vulnerable.", "SBOMs from critical vendors and for your own software."],
      ["Infrastructure as Code (IaC)", "Servers and cloud settings written as code (Terraform, CloudFormation) and changed through Git.", "Repeatable, reviewable infrastructure.", "Infra changes go through PRs like code; scanners check the code for insecure settings."]
    ]],
    ["platforms", "GRC platforms, including SAP GRC", "Tools that hold risks, controls, tests and evidence. You'll be asked which ones you've used.", [
      ["SAP GRC", "SAP's governance, risk and compliance suite for companies running SAP ERP. Main parts: Access Control, Process Control, Risk Management, Audit Management.", "Manage access risk and controls inside SAP, where finance and operations data live.", "Common in large Indian groups that run SAP. Knowing its parts helps you talk to SAP security teams and auditors."],
      ["SAP GRC Access Control", "Controls who can do what in SAP. Modules: Access Risk Analysis (ARA) finds segregation-of-duties conflicts; Access Request Management (ARM) handles approvals; Business Role Management (BRM) designs roles; Emergency Access Management (EAM) issues logged 'firefighter' IDs; User Access Review (UAR) runs periodic reviews.", "Stop one person from, for example, creating a vendor and paying it.", "SoD rule set and mitigating controls, firefighter log reviews, review completion. Classic ITGC evidence for SOC 1 and statutory audits."],
      ["SAP GRC Process Control", "Documents business and IT controls, schedules tests and sign-offs, and can monitor SAP settings and transactions automatically.", "Continuous control monitoring for finance processes (SOX-style ICFR).", "Automated control results and exceptions, test evidence, sign-off workflow."],
      ["SAP GRC Risk Management", "Risk register, key risk indicators and risk responses inside SAP.", "Connect risks to the business processes that run in SAP.", "Risk owners, KRIs with thresholds, link to controls."],
      ["SAP Cloud Identity Access Governance (IAG)", "SAP's cloud (SaaS) service for access governance across SAP and non-SAP systems, offered alongside or instead of GRC Access Control.", "Access governance for cloud and hybrid SAP estates.", "Same checks as Access Control: SoD, requests, reviews, privileged access."],
      ["ServiceNow IRM", "Integrated Risk Management on the ServiceNow platform: risks, policies, controls, audits and vendor risk linked to IT service data.", "One platform with the IT tickets and assets.", "Control-to-ticket links make good evidence; check data quality of the CMDB it relies on."],
      ["Archer, MetricStream", "Long-established enterprise GRC platforms for risk registers, compliance, audit and vendor risk.", "Large, regulated organisations with many frameworks.", "Know the concepts; the tools differ mainly in workflow and reporting."],
      ["OneTrust", "Privacy and GRC platform: records of processing, DPIAs, consent, vendor risk.", "Privacy programmes under GDPR and DPDP.", "Records of processing and DPIAs kept current."],
      ["Vanta, Drata", "Compliance automation tools that connect to cloud, HR and code systems to collect evidence for SOC 2 and ISO 27001 automatically.", "Faster certification for cloud-first companies.", "Automated tests still need a human to check scope and exceptions."],
      ["CISO Assistant", "Open-source GRC tool for frameworks, risks, controls and evidence (you can run it free; see Run CISO Assistant).", "Learn GRC tooling without a licence.", "Practise building a register and SoA end to end."],
      ["SailPoint (IGA tools)", "Identity governance tools that automate joiners, movers, leavers, access requests and reviews across many systems.", "Access control at scale beyond one application.", "Leaver timeliness, review completion and SoD across systems."]
    ]],
    ["identity", "Identity and access", "Most audits start with access: who has it, who approved it, who removed it.", [
      ["SSO (single sign-on)", "One login for many applications, through a central identity provider.", "Fewer passwords; one place to remove access.", "All critical apps behind SSO; leavers disabled once, everywhere."],
      ["SAML and OIDC", "The standards that let apps trust a central login. SAML is older and XML-based; OIDC (on top of OAuth 2.0) is newer and used by modern apps.", "Make SSO work between different vendors.", "Which apps use SSO and which still have local passwords."],
      ["Directory (Active Directory, Entra ID)", "The central list of users, groups and computers. Entra ID is Microsoft's cloud directory.", "One source of truth for identities.", "Admin groups, stale accounts, service accounts, link to HR."],
      ["PAM (privileged access management)", "Vaults admin passwords, approves and records admin sessions.", "Admin accounts are the keys to everything.", "All privileged access through PAM; sessions recorded; break-glass accounts controlled."],
      ["IGA (identity governance and administration)", "The process and tools for granting, reviewing and removing access.", "Prove access is appropriate, not just granted.", "Review evidence and leaver timeliness."],
      ["RBAC and ABAC", "Role-based access gives rights by job role; attribute-based access decides from attributes like department, location or data label.", "Consistent, explainable access.", "Roles documented and reviewed; no one has rights outside their role."],
      ["SoD (segregation of duties)", "Splitting tasks so one person can't complete a risky process alone, for example request and approve.", "Prevent fraud and errors.", "SoD rule set, conflicts found, mitigating controls where conflicts can't be avoided."],
      ["JIT access (just-in-time)", "Admin rights given only when needed, for a short time, then removed.", "Reduce standing privileges.", "Approval records and automatic expiry."],
      ["Service account", "An account used by software, not a person.", "Systems need to talk to each other.", "Owner for each, no interactive login, password or key rotation; often forgotten in reviews."]
    ]],
    ["tools", "Security tools", "The tools a SOC runs. GRC uses their data as evidence that controls work.", [
      ["SIEM", "Security information and event management: collects and correlates logs to detect attacks. Example: Securonix, Splunk, Microsoft Sentinel.", "See attacks across many systems in one place.", "Log sources covered, retention (CERT-In: 180 days in India), alert handling."],
      ["SOAR", "Security orchestration, automation and response: playbooks that act on alerts automatically.", "Respond faster and consistently.", "Who can change playbooks; automated actions logged."],
      ["EDR and XDR", "Endpoint detection and response watches laptops and servers for malicious behaviour and can isolate them; XDR extends this across email, network and cloud.", "Stop ransomware and intrusions on devices.", "Coverage: every device in the asset list has a healthy agent."],
      ["CSPM", "Cloud security posture management: scans cloud accounts for risky settings, like a storage bucket open to the internet.", "Most cloud breaches are misconfigurations.", "Critical findings fixed within agreed times; exceptions approved."],
      ["CASB", "Cloud access security broker: sees and controls use of SaaS apps, including unapproved ones (shadow IT).", "Control data going to cloud apps.", "Shadow IT inventory and blocked risky apps."],
      ["DLP", "Data loss prevention: detects or blocks sensitive data leaving by email, upload or USB.", "Stop leaks, accidental or deliberate.", "Policies tuned to real data labels; incidents reviewed."],
      ["WAF", "Web application firewall: filters attacks against websites and APIs.", "Protect internet-facing apps.", "In blocking mode for critical apps; rules reviewed."],
      ["VAPT", "Vulnerability assessment and penetration testing: scanning for weaknesses, then trying to exploit them.", "Find holes before attackers do.", "Scope, frequency (usually yearly and after big changes), findings fixed and retested. CERT-In empanels auditors for this."],
      ["Firewall and network segmentation", "Firewalls allow or block traffic; segmentation splits the network into zones (VLANs, subnets) so an intruder can't move freely.", "Contain attacks.", "Rule reviews, any-to-any rules, OT separated from IT."],
      ["VPN and ZTNA", "A VPN joins a remote user to the network; zero trust network access gives access to one application at a time after checking user and device.", "Safe remote work.", "MFA on all remote access, no shared accounts, vendor access time-limited."],
      ["Zero trust", "A design approach: never trust by network location, always verify user, device and context for every request.", "Perimeters no longer exist with cloud and remote work.", "A direction, not a product: check identity, device and segmentation controls."],
      ["DMZ", "A network zone between the internet and the internal network for public-facing servers.", "Keep internet-facing systems away from internal ones.", "Only needed ports open; DMZ servers hardened and monitored."]
    ]],
    ["data", "Data protection and resilience", "Keeping data confidential and recoverable.", [
      ["Encryption at rest and in transit", "At rest protects stored data (disks, databases, backups); in transit protects data moving over networks (TLS).", "Stolen disks or intercepted traffic are unreadable. DPDP Rules name encryption as a safeguard.", "Algorithms and TLS versions, which data is covered, key management."],
      ["KMS and HSM", "A key management service stores and controls encryption keys; a hardware security module is a tamper-resistant device for keys.", "Encryption is only as strong as key control.", "Who can use and export keys, rotation, separation from the data."],
      ["BYOK", "Bring your own key: you supply and control the encryption keys a cloud or SaaS provider uses.", "Extra control and the ability to cut off access.", "Key ownership and the exit process."],
      ["Tokenisation and masking", "Tokenisation swaps real values (card numbers, Aadhaar) for tokens; masking hides parts of data (XXXX-1234).", "Use data without exposing it.", "Test environments use masked data, not production copies."],
      ["Backup and immutable backup", "Copies of data for recovery; immutable backups can't be changed or deleted for a set time. The 3-2-1 rule: 3 copies, 2 media, 1 off-site.", "Survive ransomware and mistakes.", "Restore tests, not just backup success logs."],
      ["RPO and RTO", "Recovery point objective: how much data you can lose (time since last backup). Recovery time objective: how long you can be down.", "Set recovery targets the business agrees to.", "Targets set by the business and proven by DR tests."],
      ["Data residency and localisation", "Residency is where data is stored; localisation is a legal rule that it must stay in a country.", "Laws and contracts (CERT-In logs, RBI payment data) require local storage.", "Cloud regions, backups and vendors' sub-processors all in the right country."]
    ]],
    ["business", "Business systems and IT controls", "Where finance and operations run, and the controls auditors test around them.", [
      ["ERP", "Enterprise resource planning: one system for finance, purchasing, HR and operations. Example: SAP S/4HANA, Oracle.", "Run the business on one set of data.", "Access, SoD and change control on the ERP are core SOC 1 and statutory audit areas."],
      ["ITGC (IT general controls)", "Baseline IT controls auditors rely on: access to programs and data, program changes, program development and computer operations (jobs, backups).", "If ITGCs fail, auditors can't trust automated controls or system reports.", "User access reviews, leaver removal, change approvals, job failure handling."],
      ["CMDB", "Configuration management database: inventory of IT assets and how they connect.", "Know what you have and what depends on what.", "Accuracy: sample real servers and check they're in it."],
      ["ITSM", "IT service management: tickets for incidents, requests and changes. Example: ServiceNow, Jira Service Management.", "A record of IT work.", "Change and access tickets are evidence; check approvals happen before the work."],
      ["API", "A way for one system to talk to another automatically.", "Integration between apps.", "API keys stored securely, rate limits, logging; APIs are a growing attack surface."]
    ]],
    ["ai", "AI and new technology", "Questions you'll increasingly be asked.", [
      ["ISO/IEC 42001", "The management system standard for AI, like ISO 27001 but for how an organisation develops and uses AI.", "Govern AI risks: bias, data use, transparency.", "Inventory of AI use, risk assessments, data used to train or prompt."],
      ["LLM and generative AI use", "Tools like chat assistants that generate text or code.", "Productivity.", "Approved tools, no client or personal data pasted into public AI tools, output reviewed by a person."],
      ["Shadow IT and shadow AI", "Apps and AI tools staff use without approval.", "People find their own tools.", "CASB or proxy discovery; a simple approval route so people don't go around it."]
    ]]
  ];

  // Who runs each layer, by where the system runs. Y = you, P = provider, S = shared
  const MODELS = ["On-prem", "Colocation", "IaaS", "PaaS", "SaaS"];
  const LAYERS = [
    ["Your data and how it's classified", "YYYYY", "Always yours, in every model. The provider never decides what your data is or who should see it."],
    ["Users, identities and who has access", "YYYYY", "Always yours: you add, approve, review and remove users, even in SaaS."],
    ["Application and its settings", "YYYYS", "In SaaS the provider runs the app, but you configure it (sharing, MFA, retention). Most SaaS breaches are settings, not the provider."],
    ["Runtime, middleware, databases", "YYYPP", "In PaaS the provider runs the database or runtime; you still set who connects."],
    ["Operating system and patching", "YYYPP", "IaaS means you patch the OS. This is the line people forget."],
    ["Virtualisation (hypervisor)", "YYPPP", ""],
    ["Physical servers and storage", "YYPPP", "In colocation the servers are yours, the building isn't."],
    ["Physical network", "YSPPP", "In colocation the provider brings power and carrier links; your switches and firewalls are yours."],
    ["Building, power, cooling, guards", "YPPPP", "Anything but on-prem: rely on the provider's SOC 2 or ISO 27001 report and check its scope."]
  ];
  const WHO = { Y: ["You", "you"], P: ["Provider", "prov"], S: ["Shared", "shared"] };

  let q = "", sec = "", model = 2;
  const match = t => !q || t.join(" ").toLowerCase().includes(q);

  function matrix() {
    return `<section class="card tt-matrix" id="tt-who"><h2>Who is responsible for what</h2>
      <p class="sub" style="margin-top:0">Pick where a system runs. Everything marked <b>You</b> is yours to secure and to evidence; for <b>Provider</b> rows you rely on the provider's SOC 2 or ISO 27001 report and contract.</p>
      <div class="filters" role="group" aria-label="Where it runs">${MODELS.map((m, i) => `<button class="chip ${model === i ? "on" : ""}" data-ttm="${i}" aria-pressed="${model === i}">${m}</button>`).join("")}</div>
      <div class="tbl-wrap"><table class="tbl tt-tbl"><thead><tr><th scope="col">Layer</th>${MODELS.map((m, i) => `<th scope="col" class="${model === i ? "cur" : ""}">${m}</th>`).join("")}</tr></thead><tbody>
      ${LAYERS.map(([l, w, note]) => `<tr><th scope="row">${esc(l)}${note ? `<small>${esc(note)}</small>` : ""}</th>${[...w].map((c, i) => `<td class="tt-${WHO[c][1]} ${model === i ? "cur" : ""}">${WHO[c][0]}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
      <p class="tt-sum"><b>${MODELS[model]}:</b> you own ${LAYERS.filter(x => x[1][model] === "Y").length} of ${LAYERS.length} layers, share ${LAYERS.filter(x => x[1][model] === "S").length}, and rely on the provider for ${LAYERS.filter(x => x[1][model] === "P").length}. <b>Hybrid</b> means each system sits in its own column; <b>multi-cloud</b> means one column per provider, each with its own contract and report.</p></section>`;
  }
  function gitFlow() {
    return `<figure class="card tt-git" id="tt-gitflow"><h2>Git and GitHub in one picture</h2>
      <svg viewBox="0 0 760 250" role="img" aria-label="Your laptop and GitHub: clone and pull bring code down, commit saves locally, push sends it up, a pull request is reviewed and merged into main">
        <rect x="20" y="40" width="250" height="170" rx="14" class="tt-box"/><text x="145" y="68" text-anchor="middle" class="tt-h">Your laptop (local)</text>
        <rect x="490" y="40" width="250" height="170" rx="14" class="tt-box"/><text x="615" y="68" text-anchor="middle" class="tt-h">GitHub (remote)</text>
        <text x="145" y="110" text-anchor="middle" class="tt-t">edit files</text><text x="145" y="140" text-anchor="middle" class="tt-t">git commit (save a change)</text><text x="145" y="170" text-anchor="middle" class="tt-t">on a branch, e.g. fix-login</text>
        <text x="615" y="105" text-anchor="middle" class="tt-t">branch fix-login</text><text x="615" y="135" text-anchor="middle" class="tt-t">Pull request: review, tests</text><text x="615" y="165" text-anchor="middle" class="tt-t">approved, then merge</text><text x="615" y="190" text-anchor="middle" class="tt-t">into protected main</text>
        <path d="M275 95 H485" class="tt-ar"/><text x="380" y="88" text-anchor="middle" class="tt-l">git push (send up)</text>
        <path d="M485 150 H275" class="tt-ar"/><path d="M487 95 l-12 -7 v14 z" class="tt-ah"/><path d="M273 150 l12 -7 v14 z" class="tt-ah"/><text x="380" y="143" text-anchor="middle" class="tt-l">git pull / clone (bring down)</text>
      </svg>
      <figcaption><b>Why GRC cares:</b> a pull request that someone other than the author approved, with tests passing and a ticket linked, is your change-management evidence for ISO 27001 A.8.32 and SOC 2 CC8.1. Branch protection proves nobody can skip it. <b>Push</b> and <b>pull</b> just move code; a <b>pull request</b> is the control.</figcaption></figure>`;
  }
  function view() {
    const shown = SECTIONS.filter(s => !sec || s[0] === sec).map(s => [s, s[3].filter(match)]).filter(([, t]) => t.length);
    const total = SECTIONS.reduce((n, s) => n + s[3].length, 0);
    return `<div class="page grc-tech"><a class="kicker" href="#/grc">← Learn GRC · Understand</a>
      <h1 class="h-display">Tech terms <em>for GRC</em></h1>
      <p class="lede">The technology words a GRC Manager is expected to understand: where systems run and who is responsible, cloud models, Git and GitHub, SAP GRC and other platforms, identity, security tools and data protection. Each term says what it is, why it exists, and what you'd check. ${total} terms, also in the <a href="#/grc/glossary">GRC glossary</a>.</p>
      ${matrix()}
      ${gitFlow()}
      <div class="tt-find"><label class="sr-only" for="ttQ">Search terms</label><input id="ttQ" type="search" placeholder="Search, e.g. pull request, SaaS, firefighter" value="${esc(q)}"></div>
      <div class="filters" role="group" aria-label="Sections"><button class="chip ${!sec ? "on" : ""}" data-tts="">All</button>${SECTIONS.map(s => `<button class="chip ${sec === s[0] ? "on" : ""}" data-tts="${s[0]}">${esc(s[1])}</button>`).join("")}</div>
      ${shown.length ? shown.map(([s, terms]) => `<section class="tt-sec" id="tt-${s[0]}"><h2 class="h-section">${esc(s[1])}</h2><p class="sub">${esc(s[2])}</p>
        <div class="tt-cards">${terms.map(([n, what, why, check]) => `<article class="tt-card"><h3>${esc(n)}</h3><dl><dt>What it is</dt><dd>${esc(what)}</dd><dt>Why it exists</dt><dd>${esc(why)}</dd><dt>What GRC checks</dt><dd>${esc(check)}</dd></dl></article>`).join("")}</div></section>`).join("")
        : `<p class="sub">No term matches "${esc(q)}".</p>`}
      <p class="hint">See also <a href="#/grc/role">the GRC Manager job, line by line</a>, the <a href="#/grc/dataflow">data flow map</a> and <a href="#/grc/setup">Run CISO Assistant</a>.</p></div>`;
  }
  function bind() {
    const rr = () => A.rerender();
    $$("[data-ttm]").forEach(b => b.addEventListener("click", () => { model = +b.dataset.ttm; rr(); }));
    $$("[data-tts]").forEach(b => b.addEventListener("click", () => { sec = b.dataset.tts; rr(); }));
    const i = $("#ttQ"); if (i) { let t; i.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => { q = i.value.trim().toLowerCase(); rr(); const j = $("#ttQ"); if (j) { j.focus(); j.setSelectionRange(j.value.length, j.value.length); } }, 250); }); }
  }

  // add the terms to the GRC glossary, skipping any short form it already has
  const have = new Set((window.ABBR_EXTRA || []).flatMap(x => [x[0].toLowerCase(), String(x[1] || "").toLowerCase()]).concat((window.GRC_TERMS || []).map(x => x[0].toLowerCase())));
  const TOPIC = { where: "Cloud and hosting", models: "Cloud and hosting", servers: "Cloud and hosting", git: "Code and change (Git)", platforms: "GRC platforms", identity: "Technology and access", tools: "Security tools", data: "Privacy and data", business: "Business systems", ai: "AI and new technology" };
  window.GRC_TERMS = window.GRC_TERMS || [];
  SECTIONS.forEach(([id, , , terms]) => terms.forEach(([n, what, why]) => {
    const short = n.split(" (")[0].toLowerCase(), inner = ((n.match(/\(([^)]+)\)/) || [])[1] || "").toLowerCase();
    if (have.has(n.toLowerCase()) || have.has(short) || (inner && have.has(inner))) return;
    window.GRC_TERMS.push([n, what + " " + why, TOPIC[id]]); have.add(n.toLowerCase());
  }));
  window.GRC_TECH = { view, bind };
})();
