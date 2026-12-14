/* LearNtime - The GRC system: frameworks, controls, policies, procedures and documents joined up.
   1. Documents register (#/grc/docs): the learner's ISMS document set (policies, standards, procedures,
      records) with owner, version, approval, review dates and the controls each one covers; seeded from the
      library templates and the documents ISO 27001 requires.
   2. Golden thread (#/grc/system): pick a framework requirement or a control and see every linked control,
      policy, procedure, expected evidence, test result, risk, exception and SoA entry, plus a coverage table. */
(function () {
  "use strict";
  const A = window.App, { esc, $, $$ } = A;

  // which library template policies and procedures implement each workbench control
  const POL = {
    "GOV-01": ["comply-information", "comply-policy"], "GOV-02": ["comply-information", "comply-conduct"], "GOV-03": ["comply-information"], "GOV-04": ["comply-information"], "GOV-05": ["comply-information"],
    "RSK-01": ["comply-risk", "comply-cyber"], "RSK-02": ["comply-cyber"], "RSK-03": ["comply-risk"],
    "PPL-01": ["comply-conduct"], "PPL-02": ["comply-conduct", "comply-confidentiality"], "PPL-03": ["comply-policy"], "PPL-04": ["comply-conduct"],
    "IAM-01": ["comply-access"], "IAM-02": ["comply-access"], "IAM-03": ["comply-access"], "IAM-04": ["comply-access", "comply-password"], "IAM-05": ["comply-password", "comply-remote"],
    "AST-01": ["comply-workstation"], "AST-02": ["comply-classification"], "AST-03": ["comply-media", "comply-retention"],
    "OPS-01": ["comply-workstation", "comply-application"], "OPS-02": ["comply-application"], "OPS-03": ["comply-workstation"], "OPS-04": ["comply-workstation"], "OPS-05": ["comply-availability", "comply-disaster"],
    "OPS-06": ["comply-availability"], "OPS-07": ["comply-datacenter", "comply-remote"], "OPS-08": ["comply-media", "comply-classification"], "OPS-09": ["comply-encryption"], "OPS-10": ["comply-classification", "comply-development"],
    "MON-01": ["comply-log"], "MON-02": ["comply-log", "comply-incident"], "MON-03": ["comply-office", "comply-datacenter"],
    "CHG-01": ["comply-change"], "CHG-02": ["comply-development", "comply-application"],
    "INC-01": ["comply-incident"], "INC-02": ["comply-incident"], "INC-03": ["comply-incident"],
    "BCM-01": ["comply-continuity"], "BCM-02": ["comply-disaster"],
    "TPR-01": ["comply-vendor"], "TPR-02": ["comply-vendor"], "TPR-03": ["comply-vendor"], "TPR-04": ["comply-vendor", "comply-availability"],
    "PRV-01": ["comply-confidentiality", "comply-classification"], "PRV-02": ["comply-confidentiality"], "PRV-03": ["comply-retention"],
    "PHY-01": ["comply-office", "comply-datacenter"], "PHY-02": ["comply-datacenter"], "PHY-03": ["comply-office", "comply-remote", "comply-workstation"],
    "OT-01": [], "OT-02": [], "OT-03": []
  };
  // documents with no template in the library: [id, type, title, controls, clause, where to build it]
  const EXTRA = [
    ["std-ot", "Standard", "OT security standard (zones, conduits, remote access, patching)", ["OT-01", "OT-02", "OT-03"], "IEC 62443", ""],
    ["pol-privacy", "Policy", "Privacy policy and privacy notice (DPDP)", ["PRV-01", "PRV-02", "PRV-03"], "DPDP Act s.5, s.8", ""],
    ["proc-onboard", "Procedure", "Onboard new user", ["IAM-01"], "A.5.16, A.5.18", "comply-onboarding"],
    ["proc-offboard", "Procedure", "Offboard user", ["IAM-02"], "A.5.18, A.6.5", "comply-offboarding"],
    ["proc-patch", "Procedure", "Apply OS patches", ["OPS-03", "OPS-02"], "A.8.8", "comply-patch"],
    ["proc-assets", "Procedure", "Collect workstation details", ["AST-01"], "A.5.9", "comply-proc-workstation"],
    ["proc-access-review", "Procedure", "Quarterly user access review", ["IAM-03"], "A.5.18", ""],
    ["proc-pam", "Procedure", "Privileged and just-in-time access request", ["IAM-04"], "A.8.2", ""],
    ["proc-change", "Procedure", "Change request, approval and release", ["CHG-01", "CHG-02"], "A.8.32", ""],
    ["proc-backup", "Procedure", "Backup and restore test", ["OPS-05", "BCM-02"], "A.8.13", ""],
    ["proc-incident", "Procedure", "Incident triage and CERT-In 6-hour reporting", ["INC-01", "INC-02", "INC-03"], "A.5.24 to A.5.28", ""],
    ["proc-vendor", "Procedure", "Vendor onboarding and due diligence", ["TPR-01", "TPR-02", "TPR-03"], "A.5.19 to A.5.21", ""],
    ["proc-dsr", "Procedure", "Data principal requests (access, correction, erasure)", ["PRV-02"], "DPDP s.11 to s.14", ""],
    ["proc-oem", "Procedure", "OEM and vendor remote access to OT", ["OT-02"], "IEC 62443-2-4", ""],
    ["proc-risk", "Procedure", "Risk assessment workshop", ["RSK-01"], "6.1.2, 8.2", ""],
    ["proc-exception", "Procedure", "Policy exception and risk acceptance", ["RSK-03"], "6.1.3", ""],
    ["proc-awareness", "Procedure", "Awareness training and phishing simulation", ["PPL-03"], "A.6.3", ""],
    ["proc-disposal", "Procedure", "Secure disposal of media and devices", ["AST-03"], "A.7.14, A.8.10", ""],
    ["rec-scope", "Record", "ISMS scope", ["GOV-01"], "Clause 4.3 (required)", ""],
    ["rec-objectives", "Record", "Information security objectives and measures", ["GOV-03"], "Clause 6.2 (required)", ""],
    ["rec-riskmethod", "Record", "Risk assessment and treatment method", ["RSK-01"], "Clause 6.1.2 (required)", ""],
    ["rec-risks", "Record", "Risk register and treatment plan", ["RSK-01"], "Clauses 6.1.3, 8.2, 8.3 (required)", "#/grc/risks"],
    ["rec-soa", "Record", "Statement of Applicability", ["GOV-01"], "Clause 6.1.3 d (required)", "#/grc/soa"],
    ["rec-legal", "Record", "Legal, regulatory and contractual register", ["GOV-04"], "A.5.31", ""],
    ["rec-assets", "Record", "Asset inventory", ["AST-01"], "A.5.9", ""],
    ["rec-training", "Record", "Competence and training records", ["PPL-03"], "Clause 7.2 (required)", ""],
    ["rec-audit", "Record", "Internal audit programme and reports", ["GOV-05"], "Clause 9.2 (required)", ""],
    ["rec-mr", "Record", "Management review minutes", ["GOV-03"], "Clause 9.3 (required)", ""],
    ["rec-capa", "Record", "Nonconformities and corrective actions", ["GOV-05"], "Clause 10.2 (required)", ""],
    ["rec-exceptions", "Record", "Exceptions and risk acceptance register", ["RSK-03"], "6.1.3", "#/grc/exceptions"],
    ["rec-vendors", "Record", "Vendor register", ["TPR-01"], "A.5.19", "#/grc/vendors"],
    ["rec-tests", "Record", "Control test results", ["GOV-05"], "Clause 9.1", "#/grc/testing"]
  ];
  const TYPES = ["Policy", "Standard", "Procedure", "Record"];
  const STATUS = ["Not started", "Draft", "In review", "Approved", "Retired"];
  const FWS = [["iso", "ISO 27001:2022"], ["soc", "SOC 2"], ["csf", "NIST CSF 2.0"], ["india", "India: DPDP & CERT-In"], ["iec", "IEC 62443 (OT)"]];

  const ctrls = () => window.GRC_CONTROLS || [];
  const ctrl = id => ctrls().find(c => c.id === id);
  const lib = id => (window.GRC_LIBRARY || []).find(d => d.id === id);
  const reg = () => { const S = A.state(); S.grcReg = S.grcReg || {}; const R = S.grcReg; ["risks", "exc", "tests"].forEach(k => { R[k] = R[k] || []; }); R.soa = R.soa || {}; R.docs = R.docs || []; return R; };
  const today = () => new Date().toISOString().slice(0, 10);
  const days = d => d ? Math.round((new Date(d + "T00:00:00") - new Date(today() + "T00:00:00")) / 864e5) : null;
  const opt = (arr, cur) => arr.map(v => Array.isArray(v) ? v : [v, v]).map(([v, t]) => `<option value="${esc(v)}" ${String(v) === String(cur) ? "selected" : ""}>${esc(t)}</option>`).join("");
  const csv = (rows, name) => { const out = rows.map(r => r.map(x => { x = String(x == null ? "" : x); return /[",\n]/.test(x) ? `"${x.replace(/"/g, '""')}"` : x; }).join(",")).join("\r\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["﻿" + out], { type: "text/csv;charset=utf-8" })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
  const fwIds = (c, fw) => c[fw] || [];
  const fwList = fw => fw === "iso" ? (window.ISO_2022 || []).map(x => [x.id, x.name]) : ((window.GRC_FW || {})[fw === "soc" ? "soc2" : fw] || []);
  const rating = c => A.grcOverall ? A.grcOverall(c) : "Not tested";
  const lastTest = id => reg().tests.filter(t => t.c === id).slice(-1)[0];
  const testVerdict = t => !t ? "" : t.type === "TOD" ? (t.ex ? "Design not adequate" : "Design adequate") : t.ex === 0 && t.n >= t.need ? "Operating effectively" : t.ex === 0 ? "Sample too small" : "Exceptions found";
  const docsFor = id => reg().docs.filter(d => (d.controls || []).includes(id) && d.status !== "Retired");
  const statusCls = s => ({ "Approved": "ok", "In review": "warn", "Draft": "warn", "Not started": "bad", "Retired": "" })[s] || "";

  // the starter document set: every library policy template, then the procedures and records above
  function seed() {
    const out = [], polCtrls = {};
    Object.entries(POL).forEach(([c, ps]) => ps.forEach(p => { (polCtrls[p] = polCtrls[p] || []).push(c); }));
    (window.GRC_LIBRARY || []).filter(d => d.group === "SOC 2 policy templates").forEach(d => out.push({ id: "d-" + d.id, type: "Policy", title: d.title, tpl: d.id, controls: polCtrls[d.id] || [], clause: "", owner: "", approver: "", ver: "0.1", approved: "", review: "", status: "Not started" }));
    EXTRA.forEach(([id, type, title, cs, clause, tpl]) => out.push({ id: "d-" + id, type, title, tpl: tpl && !tpl.startsWith("#") ? tpl : "", link: tpl && tpl.startsWith("#") ? tpl : "", controls: cs, clause, owner: "", approver: "", ver: "0.1", approved: "", review: "", status: "Not started" }));
    out.forEach(d => { const c = ctrl(d.controls[0]); if (c) d.owner = c.owner; });
    return out;
  }

  /* ================= Documents register ================= */
  let dF = { type: "", status: "", q: "" }, dEdit = null;
  function docForm(d) {
    d = d || { type: "Policy", status: "Draft", ver: "0.1", controls: [] };
    return `<form class="rg-form" id="docForm" data-id="${esc(d.id || "")}"><h2>${d.id ? "Edit document" : "Add a document"}</h2>
      <label class="wide">Title<input name="title" required maxlength="140" value="${esc(d.title || "")}"></label>
      <label>Type<select name="type">${opt(TYPES, d.type)}</select></label>
      <label>Status<select name="status">${opt(STATUS, d.status)}</select></label>
      <label>Owner<input name="owner" maxlength="60" value="${esc(d.owner || "")}"></label>
      <label>Approver<input name="approver" maxlength="60" value="${esc(d.approver || "")}"></label>
      <label>Version<input name="ver" maxlength="10" value="${esc(d.ver || "")}"></label>
      <label>Approved on<input type="date" name="approved" value="${esc(d.approved || "")}"></label>
      <label>Next review<input type="date" name="review" value="${esc(d.review || "")}"></label>
      <label>Clause or requirement<input name="clause" maxlength="60" value="${esc(d.clause || "")}"></label>
      <label class="wide">Controls it covers (workbench IDs)<input name="controls" maxlength="160" value="${esc((d.controls || []).join(" "))}" placeholder="e.g. IAM-01 IAM-02"></label>
      <label class="wide">Where it lives (link or note)<input name="where" maxlength="200" value="${esc(d.where || "")}" placeholder="e.g. Shelf file name, SharePoint link"></label>
      <div class="btn-row wide"><button class="btn primary small" type="submit">${d.id ? "Save" : "Add"}</button>${d.id ? `<button class="btn small" type="button" id="docCancel">Cancel</button>` : ""}</div></form>`;
  }
  function docsView() {
    const D = reg().docs, appr = D.filter(d => d.status === "Approved").length, over = D.filter(d => d.status === "Approved" && d.review && days(d.review) < 0).length;
    const noPol = ctrls().filter(c => !docsFor(c.id).some(d => (d.type === "Policy" || d.type === "Standard") && d.status === "Approved")).length;
    const req = D.filter(d => /required/.test(d.clause || "")), reqDone = req.filter(d => d.status === "Approved").length;
    const list = D.filter(d => (!dF.type || d.type === dF.type) && (!dF.status || d.status === dF.status) && (!dF.q || (d.title + " " + (d.controls || []).join(" ")).toLowerCase().includes(dF.q)));
    return `<div class="page grc-reg"><a class="kicker" href="#/grc">← Learn GRC · Build the system</a>
      <h1 class="h-display">Policies, procedures <em>and documents</em></h1>
      <p class="lede">Your ISMS document set in one register: each policy, standard, procedure and record with its owner, version, approval, review date and the controls it covers. ISO 27001 clause 7.5 calls this documented information. Follow any control through to its evidence on <a href="#/grc/system">the golden thread</a>.</p>
      ${D.length ? `<section class="rg-kpis"><div><b>${appr}/${D.length}</b><span>approved</span></div><div><b class="${reqDone < req.length ? "bad" : ""}">${reqDone}/${req.length}</b><span>ISO-required records approved</span></div><div><b class="${noPol ? "bad" : ""}">${noPol}</b><span>controls without an approved policy or standard</span></div><div><b class="${over ? "bad" : ""}">${over}</b><span>reviews overdue</span></div></section>` : ""}
      ${D.length ? "" : `<section class="card"><h2>Start with the standard document set</h2><p>Loads ${(window.GRC_LIBRARY || []).filter(d => d.group === "SOC 2 policy templates").length} policies from the library templates, plus ${EXTRA.length} standards, procedures and records an ISO 27001 or SOC 2 programme needs, each linked to its controls and set to <b>Not started</b>.</p><button class="btn primary" id="docSeed">Load the standard set</button></section>`}
      ${dEdit !== null ? `<div class="card">${docForm(D.find(d => d.id === dEdit))}</div>` : `<details class="card rg-add"><summary>Add a document</summary>${docForm()}</details>`}
      ${D.length ? `<div class="filters"><label class="sr-only" for="docQ">Search documents</label><input id="docQ" class="doc-q" type="search" placeholder="Search title or control ID" value="${esc(dF.q)}">
        ${[["", "All types"]].concat(TYPES.map(t => [t, t])).map(([k, t]) => `<button class="chip ${dF.type === k ? "on" : ""}" data-dft="${k}">${t}</button>`).join("")}
        <select id="docSt" aria-label="Status">${opt([["", "Any status"]].concat(STATUS.map(s => [s, s])), dF.status)}</select><button class="chip" id="docCsv">Download CSV</button></div>
      <div class="tbl-wrap"><table class="tbl rg-tbl doc-tbl"><thead><tr><th scope="col">Document</th><th scope="col">Type</th><th scope="col">Controls</th><th scope="col">Owner</th><th scope="col">Version</th><th scope="col">Status</th><th scope="col">Next review</th><th scope="col"><span class="sr-only">Actions</span></th></tr></thead><tbody>
        ${list.map(d => { const dd = days(d.review), t = d.tpl && lib(d.tpl);
          return `<tr><td><b>${esc(d.title)}</b>${d.clause ? `<small>${esc(d.clause)}</small>` : ""}${t ? `<small><a href="#/grc/library/${esc(d.tpl)}">Open template</a></small>` : d.link ? `<small><a href="${esc(d.link)}">Open the tool</a></small>` : ""}${d.where ? `<small>${esc(d.where)}</small>` : ""}</td>
            <td>${esc(d.type)}</td><td>${(d.controls || []).map(id => `<a href="#/grc/system/${id}">${id}</a>`).join(", ") || "-"}</td><td>${esc(d.owner || "-")}</td><td>${esc(d.ver || "-")}</td>
            <td><select data-dst="${esc(d.id)}" aria-label="Status of ${esc(d.title)}" class="doc-st ${statusCls(d.status)}">${opt(STATUS, d.status)}</select></td>
            <td class="${dd !== null && dd < 0 && d.status === "Approved" ? "rg-bad" : ""}">${esc(d.review || "-")}${dd !== null && dd < 0 && d.status === "Approved" ? " (overdue)" : ""}</td>
            <td class="rg-act"><button class="btn small" data-ded="${esc(d.id)}">Edit</button><button class="btn small" data-ddel="${esc(d.id)}" aria-label="Delete ${esc(d.title)}">×</button></td></tr>`; }).join("")}</tbody></table></div>` : ""}
      <p class="hint">Setting a document to Approved fills in today's date and a review date one year out if they're empty. Policies say what and why; standards make them measurable; procedures say how; records prove it happened. See <a href="#/grc/structure">vision to procedures</a>.</p></div>`;
  }
  function bindDocs() {
    const R = reg(), rr = () => A.rerender();
    const s = $("#docSeed"); if (s) s.addEventListener("click", () => { R.docs = seed(); A.save(); A.toast(`${R.docs.length} documents added`); rr(); });
    const f = $("#docForm"); if (f) f.addEventListener("submit", e => { e.preventDefault(); const d = new FormData(f), id = f.dataset.id;
      const rec = { title: String(d.get("title")).trim(), type: d.get("type"), status: d.get("status"), owner: String(d.get("owner") || "").trim(), approver: String(d.get("approver") || "").trim(), ver: String(d.get("ver") || "").trim(), approved: d.get("approved"), review: d.get("review"), clause: String(d.get("clause") || "").trim(), controls: String(d.get("controls") || "").toUpperCase().split(/[\s,;]+/).filter(Boolean), where: String(d.get("where") || "").trim() };
      if (rec.status === "Approved" && rec.approver && rec.owner && rec.approver.toLowerCase() === rec.owner.toLowerCase()) A.toast("Owner and approver are the same person; top management usually approves policies.");
      if (id) Object.assign(R.docs.find(x => x.id === id), rec); else R.docs.push(Object.assign({ id: "d-u" + Date.now().toString(36) }, rec));
      dEdit = null; A.save(); rr(); });
    const c = $("#docCancel"); if (c) c.addEventListener("click", () => { dEdit = null; rr(); });
    $$("[data-ded]").forEach(b => b.addEventListener("click", () => { dEdit = b.dataset.ded; rr(); scrollTo(0, 0); }));
    $$("[data-ddel]").forEach(b => b.addEventListener("click", () => { if (!confirm("Delete this document from the register?")) return; R.docs = R.docs.filter(d => d.id !== b.dataset.ddel); A.save(); rr(); }));
    $$("[data-dst]").forEach(sel => sel.addEventListener("change", () => { const d = R.docs.find(x => x.id === sel.dataset.dst); d.status = sel.value;
      if (d.status === "Approved") { if (!d.approved) d.approved = today(); if (!d.review) { const n = new Date(); n.setFullYear(n.getFullYear() + 1); d.review = n.toISOString().slice(0, 10); } }
      A.save(); rr(); }));
    $$("[data-dft]").forEach(b => b.addEventListener("click", () => { dF.type = b.dataset.dft; rr(); }));
    const st = $("#docSt"); if (st) st.addEventListener("change", () => { dF.status = st.value; rr(); });
    const q = $("#docQ"); if (q) { let t; q.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => { dF.q = q.value.trim().toLowerCase(); rr(); const j = $("#docQ"); if (j) { j.focus(); j.setSelectionRange(j.value.length, j.value.length); } }, 250); }); }
    const cs = $("#docCsv"); if (cs) cs.addEventListener("click", () => csv([["Title", "Type", "Status", "Owner", "Approver", "Version", "Approved on", "Next review", "Clause", "Controls", "Template", "Where"]].concat(R.docs.map(d => [d.title, d.type, d.status, d.owner, d.approver, d.ver, d.approved, d.review, d.clause, (d.controls || []).join(" "), d.tpl ? (lib(d.tpl) || {}).title : "", d.where])), "isms-documents.csv"));
  }

  /* ================= Golden thread ================= */
  let gt = { fw: "iso", req: "5.15", mode: "req", cov: "" };
  function controlCard(c) {
    const R = reg(), docs = docsFor(c.id), pols = docs.filter(d => d.type === "Policy" || d.type === "Standard"), procs = docs.filter(d => d.type === "Procedure"), recs = docs.filter(d => d.type === "Record");
    const tpls = (POL[c.id] || []).filter(p => !docs.some(d => d.tpl === p)).map(lib).filter(Boolean);
    const t = lastTest(c.id), risks = R.risks.filter(r => (r.ctl || []).includes(c.id)), ex = R.exc.filter(e => (e.what || "").toUpperCase().includes(c.id)), soa = (c.iso || []).filter(i => /^\d/.test(i)).map(i => [i, R.soa[i]]);
    const docRow = d => `<li><span class="rg-st rg-${statusCls(d.status) || "warn"}">${esc(d.status)}</span> ${esc(d.title)} ${d.ver ? `<small>v${esc(d.ver)}</small>` : ""}</li>`;
    const step = (n, title, body) => `<div class="gt-step"><span class="gt-n">${n}</span><div><h4>${title}</h4>${body}</div></div>`;
    return `<article class="card gt-card"><header><a class="cf-id" href="#/grc/controls/${c.id}">${c.id}</a><h3>${esc(c.title)}</h3><small>${esc(c.dom)} · ${esc(c.type)} · owner ${esc(c.owner)} · ${esc(c.freq)}</small></header>
      ${step(1, "Required by", FWS.map(([k, n]) => fwIds(c, k).length ? `<p><b>${n}:</b> ${fwIds(c, k).map(i => `<a href="#/grc/map/${k}/${encodeURIComponent(i)}">${esc(i)}</a>`).join(", ")}</p>` : "").join("") || "<p>-</p>")}
      ${step(2, "Policies and standards", pols.length ? `<ul class="gt-docs">${pols.map(docRow).join("")}</ul>` : `<p class="rg-bad">None in your register.</p>`)}
      ${tpls.length ? `<p class="gt-tpl">Templates: ${tpls.map(d => `<a href="#/grc/library/${d.id}">${esc(d.title)}</a> <button type="button" class="btn small" data-gtadd="${d.id}" data-gtc="${c.id}">Add to register</button>`).join(" ")}</p>` : ""}
      ${step(3, "Procedures", procs.length ? `<ul class="gt-docs">${procs.map(docRow).join("")}</ul>` : `<p class="rg-bad">No procedure in your register.</p>`)}
      ${step(4, "Evidence an auditor will ask for", `<p>${esc(c.evidence)}</p>${recs.length ? `<ul class="gt-docs">${recs.map(docRow).join("")}</ul>` : ""}`)}
      ${step(5, "Tested?", `<p>Workbench rating: <b>${esc(rating(c))}</b>${t ? ` · Formal test (${t.type === "TOD" ? "design" : "operating"}, ${esc(t.on)}): <b>${esc(testVerdict(t))}</b>` : ` · <a href="#/grc/testing/${c.id}">Record a formal test</a>`}</p>`)}
      ${step(6, "Risks it treats", risks.length ? `<ul>${risks.map(r => `<li><a href="#/grc/risks">${esc(r.id)}</a> ${esc(r.title)}</li>`).join("")}</ul>` : `<p class="hint">Not linked to any risk in your register.</p>`)}
      ${ex.length ? step(7, "Exceptions", `<ul>${ex.map(e => `<li><a href="#/grc/exceptions">${esc(e.id)}</a> ${esc(e.what)} <small>until ${esc(e.exp || "-")}</small></li>`).join("")}</ul>`) : ""}
      ${soa.length ? step(ex.length ? 8 : 7, "Statement of Applicability", `<p>${soa.map(([i, r]) => `<a href="#/grc/soa">${esc(i)}</a>: ${r ? (r.app === "no" ? "excluded" : esc(r.st)) : "not set"}`).join(" · ")}</p>`) : ""}
    </article>`;
  }
  function coverage() {
    const rows = ctrls().map(c => { const d = docsFor(c.id), pol = d.some(x => (x.type === "Policy" || x.type === "Standard") && x.status === "Approved"), proc = d.some(x => x.type === "Procedure" && x.status === "Approved"),
      r = rating(c), t = lastTest(c.id), tested = r === "Effective" || (t && testVerdict(t) === "Operating effectively"), risk = reg().risks.some(x => (x.ctl || []).includes(c.id));
      return { c, pol, proc, tested, risk, gaps: [!pol, !proc, !tested].filter(Boolean).length }; });
    const n = k => rows.filter(x => x[k]).length, L = rows.length;
    const shown = rows.filter(x => !gt.cov || (gt.cov === "gaps" ? x.gaps : x.gaps === 0)).sort((a, b) => b.gaps - a.gaps);
    const tick = v => v ? `<span class="gt-y" aria-label="yes">✓</span>` : `<span class="gt-x" aria-label="no">✗</span>`;
    return `<section class="gt-cov"><h2 class="h-section" id="gt-cov">Coverage across all ${L} controls</h2>
      <div class="rg-kpis"><div><b>${n("pol")}/${L}</b><span>with an approved policy or standard</span></div><div><b>${n("proc")}/${L}</b><span>with an approved procedure</span></div><div><b>${n("tested")}/${L}</b><span>tested and effective</span></div><div><b>${n("risk")}/${L}</b><span>linked to a risk</span></div></div>
      <div class="filters">${[["", "All"], ["gaps", "With gaps"], ["done", "Fully covered"]].map(([k, t]) => `<button class="chip ${gt.cov === k ? "on" : ""}" data-gcov="${k}">${t}</button>`).join("")}</div>
      <div class="tbl-wrap"><table class="tbl rg-tbl gt-tbl"><thead><tr><th scope="col">Control</th><th scope="col">Policy</th><th scope="col">Procedure</th><th scope="col">Tested</th><th scope="col">Risk linked</th></tr></thead><tbody>
        ${shown.map(x => `<tr><th scope="row"><a href="#/grc/system/${x.c.id}">${x.c.id}</a> ${esc(x.c.title)}</th><td>${tick(x.pol)}</td><td>${tick(x.proc)}</td><td>${tick(x.tested)}</td><td>${tick(x.risk)}</td></tr>`).join("")}</tbody></table></div></section>`;
  }
  function systemView(focus) {
    if (focus && ctrl(focus)) { gt.mode = "ctl"; gt.ctl = focus; }
    const list = fwList(gt.fw), reqOk = list.some(x => x[0] === gt.req); if (!reqOk && list[0]) gt.req = list[0][0];
    const hits = gt.mode === "ctl" ? [ctrl(gt.ctl)].filter(Boolean) : ctrls().filter(c => fwIds(c, gt.fw).includes(gt.req));
    const reqName = (list.find(x => x[0] === gt.req) || [])[1] || "";
    const noDocs = !reg().docs.length;
    return `<div class="page grc-system"><a class="kicker" href="#/grc">← Learn GRC · Build the system</a>
      <h1 class="h-display">The golden <em>thread</em></h1>
      <p class="lede">How the pieces of a GRC programme connect: a framework requirement is met by controls; each control is set by a policy, carried out through a procedure, proven by evidence, checked by a test, and treats risks. Pick a requirement or a control to follow the thread.</p>
      <ol class="gt-chain" aria-label="The chain">${[["Framework", "#/grc/map/iso"], ["Control", "#/grc/controls"], ["Policy", "#/grc/docs"], ["Procedure", "#/grc/docs"], ["Evidence", "#/grc/calendar"], ["Test", "#/grc/testing"], ["Risk", "#/grc/risks"], ["SoA", "#/grc/soa"]].map(([t, h]) => `<li><a href="${h}">${t}</a></li>`).join("")}</ol>
      ${noDocs ? `<p class="df-alert">Your document register is empty, so policies and procedures show as missing. <a href="#/grc/docs">Load the standard document set</a> first.</p>` : ""}
      <div class="filters" role="tablist" aria-label="Start from">${[["req", "Start from a framework requirement"], ["ctl", "Start from a control"]].map(([k, t]) => `<button class="chip ${gt.mode === k ? "on" : ""}" role="tab" aria-selected="${gt.mode === k}" data-gmode="${k}">${t}</button>`).join("")}</div>
      <div class="gt-pick">${gt.mode === "req" ? `<label>Framework<select id="gtFw">${opt(FWS, gt.fw)}</select></label><label>Requirement<select id="gtReq">${opt(list.map(([i, n]) => [i, i + " " + n]), gt.req)}</select></label>`
        : `<label>Control<select id="gtCtl">${opt(ctrls().map(c => [c.id, c.id + " " + c.title]), gt.ctl)}</select></label>`}</div>
      ${gt.mode === "req" ? `<p class="gt-sum"><b>${esc(gt.req)} ${esc(reqName)}</b> is met by <b>${hits.length}</b> control${hits.length === 1 ? "" : "s"} in the workbench${hits.length ? "" : ". No workbench control maps to it yet: add a control, or record it as excluded in the SoA"}.</p>` : ""}
      ${hits.map(controlCard).join("")}
      ${coverage()}
    </div>`;
  }
  function bindSystem() {
    const rr = () => A.rerender();
    const fw = $("#gtFw"); if (fw) fw.addEventListener("change", () => { gt.fw = fw.value; gt.req = (fwList(gt.fw)[0] || [])[0]; rr(); });
    const rq = $("#gtReq"); if (rq) rq.addEventListener("change", () => { gt.req = rq.value; rr(); });
    const ct = $("#gtCtl"); if (ct) ct.addEventListener("change", () => { gt.ctl = ct.value; location.hash = "#/grc/system/" + ct.value; });
    $$("[data-gmode]").forEach(b => b.addEventListener("click", () => { gt.mode = b.dataset.gmode; if (gt.mode === "ctl" && !gt.ctl) gt.ctl = (ctrls()[0] || {}).id; if (gt.mode === "req" && /\/grc\/system\//.test(location.hash)) { location.hash = "#/grc/system"; return; } rr(); }));
    $$("[data-gcov]").forEach(b => b.addEventListener("click", () => { gt.cov = b.dataset.gcov; rr(); }));
    $$("[data-gtadd]").forEach(b => b.addEventListener("click", () => { const R = reg(), t = lib(b.dataset.gtadd), polCtrls = Object.entries(POL).filter(([, ps]) => ps.includes(t.id)).map(([c]) => c);
      R.docs.push({ id: "d-" + t.id + "-" + Date.now().toString(36), type: "Policy", title: t.title, tpl: t.id, controls: polCtrls, clause: "", owner: (ctrl(b.dataset.gtc) || {}).owner || "", approver: "", ver: "0.1", approved: "", review: "", status: "Draft" });
      A.save(); A.toast(`${t.title} added to your register as Draft`); rr(); }));
  }

  window.GRC_SYSTEM = { view: (page, b) => page === "docs" ? docsView() : systemView(b), bind: page => page === "docs" ? bindDocs() : bindSystem(), POL };
})();
