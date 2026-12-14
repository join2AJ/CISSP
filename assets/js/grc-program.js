/* LearNtime - GRC programme views, computed from the learner's own data:
   - Overview (#/grc/program): framework progress, trend over time, tests by owner (overdue, due soon, OK),
     controls passing by category, risk scores over time and the residual heat map.
   - Audits (#/grc/audits): audit timeline and an evidence tracker per control.
   - Questionnaires (#/grc/questionnaires): draft answers to security questionnaires from controls, documents
     and an answer library; approve, edit, export.
   - Trust centre (#/grc/trust): a shareable page of frameworks, controls, policies, sub-processors and FAQ,
     downloadable as one HTML file.
   - Vendor reviews (#/grc/vreviews): documents, questionnaire, findings and a decision per vendor. */
(function () {
  "use strict";
  const A = window.App, { esc, $, $$ } = A;
  const FWS = [["iso", "ISO 27001:2022"], ["soc", "SOC 2"], ["csf", "NIST CSF 2.0"], ["india", "India: DPDP & CERT-In"], ["iec", "IEC 62443 (OT)"]];
  const ctrls = () => window.GRC_CONTROLS || [];
  const ctrl = id => ctrls().find(c => c.id === id);
  const S = () => A.state();
  const reg = () => { const s = S(); s.grcReg = s.grcReg || {}; const R = s.grcReg; ["risks", "exc", "tests", "docs", "audits", "qs", "answers", "hist"].forEach(k => { R[k] = R[k] || []; }); R.soa = R.soa || {}; R.vrev = R.vrev || {}; R.trust = R.trust || {}; return R; };
  const save = () => A.save();
  const today = () => new Date().toISOString().slice(0, 10);
  const addDays = (d, n) => { const x = new Date(d + "T00:00:00"); x.setDate(x.getDate() + n); return x.toISOString().slice(0, 10); };
  const days = d => d ? Math.round((new Date(d + "T00:00:00") - new Date(today() + "T00:00:00")) / 864e5) : null;
  const opt = (arr, cur) => arr.map(v => Array.isArray(v) ? v : [v, v]).map(([v, t]) => `<option value="${esc(v)}" ${String(v) === String(cur) ? "selected" : ""}>${esc(t)}</option>`).join("");
  const csv = (rows, name) => { const out = rows.map(r => r.map(x => { x = String(x == null ? "" : x); return /[",\n]/.test(x) ? `"${x.replace(/"/g, '""')}"` : x; }).join(",")).join("\r\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["﻿" + out], { type: "text/csv;charset=utf-8" })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
  const uid = p => p + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);

  /* ---------- shared measures ---------- */
  const lastTest = id => reg().tests.filter(t => t.c === id).slice(-1)[0];
  const testOk = t => t && t.type !== "TOD" && t.ex === 0 && t.n >= t.need;
  const passing = c => (A.grcOverall && A.grcOverall(c) === "Effective") || testOk(lastTest(c.id));
  const lastTested = c => { const t = lastTest(c.id), w = (S().grcTests || {})[c.id]; const a = t ? t.on : "", b = w && w.at ? new Date(w.at).toISOString().slice(0, 10) : ""; return a > b ? a : b; };
  const EVERY = { "Annual": 365, "Half-yearly": 182, "Quarterly": 91, "Monthly": 30, "Weekly": 7, "Daily": 7, "Continuous": 91, "Event-driven": 182 };
  const dueState = c => { const l = lastTested(c); if (!l) return "overdue"; const due = addDays(l, EVERY[c.freq] || 365), d = days(due); return d < 0 ? "overdue" : d <= 30 ? "soon" : "ok"; };
  const fwCtrls = fw => ctrls().filter(c => (c[fw] || []).length);
  const fwPct = fw => { const L = fwCtrls(fw); return L.length ? Math.round(L.filter(passing).length / L.length * 100) : 0; };
  const docPct = fw => { const L = fwCtrls(fw), D = reg().docs.filter(d => d.status === "Approved"); return L.length ? Math.round(L.filter(c => D.some(d => (d.controls || []).includes(c.id))).length / L.length * 100) : 0; };
  const riskSum = k => reg().risks.reduce((n, r) => n + (k === "i" ? r.l * r.i : r.rl * r.ri), 0);
  function snapshot() {
    const H = reg().hist, d = today(), snap = { d, inh: riskSum("i"), res: riskSum("r") }; FWS.forEach(([k]) => { snap[k] = fwPct(k); });
    const i = H.findIndex(x => x.d === d); if (i >= 0) H[i] = snap; else H.push(snap); while (H.length > 400) H.shift();
  }
  const ring = (pct, label, sub) => `<div class="pg-ring" style="--p:${pct}"><div><b>${pct}%</b></div><span>${esc(label)}</span>${sub ? `<small>${esc(sub)}</small>` : ""}</div>`;
  function lineChart(series, opts) {
    const W = 640, H = 220, P = 34, pts = series[0].v.length; if (pts < 2) return `<p class="hint">The chart fills in as you use the tools: one point per day you open this page.</p>`;
    const max = opts.max || Math.max(1, ...series.flatMap(s => s.v)), x = i => P + i * (W - P - 10) / (pts - 1), y = v => H - P + 8 - v / max * (H - P - 10);
    return `<svg class="pg-line" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(opts.label)}">${[0, .5, 1].map(f => `<line x1="${P}" x2="${W - 10}" y1="${y(max * f)}" y2="${y(max * f)}" class="pg-grid"/><text x="${P - 6}" y="${y(max * f) + 4}" text-anchor="end" class="pg-ax">${Math.round(max * f)}${opts.unit || ""}</text>`).join("")}
      ${series.map(s => `<polyline fill="none" stroke-width="2.5" class="pg-s ${s.cls}" ${s.dash ? 'stroke-dasharray="6 5"' : ""} points="${s.v.map((v, i) => x(i).toFixed(1) + "," + y(v).toFixed(1)).join(" ")}"/>`).join("")}
      <text x="${P}" y="${H - 6}" class="pg-ax">${esc(opts.from)}</text><text x="${W - 10}" y="${H - 6}" text-anchor="end" class="pg-ax">${esc(opts.to)}</text></svg>
      <p class="pg-legend">${series.map(s => `<span><i class="pg-s ${s.cls}"></i>${esc(s.name)}</span>`).join("")}</p>`;
  }
  const bar = (parts, total) => `<span class="pg-bar">${parts.map(([n, cls, t]) => n ? `<i class="${cls}" style="width:${n / Math.max(1, total) * 100}%" title="${esc(t)}: ${n}"></i>` : "").join("")}</span>`;

  /* ================= Overview ================= */
  function kpis() {
    const R = reg(), st = MON.map(monState), open = MON.reduce((n, m) => n + monRec(m[0]).fails.filter(f => !f.done).length, 0);
    const late = MON.reduce((n, m) => n + monRec(m[0]).fails.filter(f => !f.done && days(f.due) < 0).length, 0);
    const qOpen = R.qs.reduce((n, q) => n + q.items.filter(i => i.status !== "Approved").length, 0), V = S().grcVendors || [], undec = V.filter(v => !(R.vrev[v.id] && R.vrev[v.id].decision !== "No decision yet")).length;
    const tile = (h, n, t, cls) => `<a class="pg-kpi ${cls || ""}" href="${h}"><b>${n}</b><span>${t}</span></a>`;
    return `<div class="pg-kpis">${tile("#/grc/monitors", st.filter(x => x[0] === "ok").length + "/" + MON.length, "monitors passing")}${tile("#/grc/monitors", open, `failing items${late ? `, ${late} overdue` : ""}`, late ? "bad" : "")}${tile("#/grc/questionnaires", qOpen, "questionnaire answers not approved yet")}${tile("#/grc/vreviews", undec, "vendors without a review decision", undec ? "warn" : "")}</div>`;
  }
  function overview() {
    snapshot(); save();
    const R = reg(), H = R.hist, C = ctrls(), owners = [...new Set(C.map(c => c.owner))].sort(), doms = [...new Set(C.map(c => c.dom))];
    const st = C.map(c => dueState(c)), over = st.filter(x => x === "overdue").length, soon = st.filter(x => x === "soon").length;
    const heat = (l, i) => R.risks.filter(r => r.rl === l && r.ri === i).length;
    const band = s => s >= 20 ? "crit" : s >= 12 ? "high" : s >= 6 ? "med" : "low";
    return `<div class="page grc-prog"><a class="kicker" href="#/grc">← Learn GRC · Programme</a>
      <h1 class="h-display">Programme <em>overview</em></h1>
      <p class="lede">Your GRC programme at a glance, computed from your own work in LearNtime: controls you've tested in the workbench or control testing, documents you've approved, and your risk register. A control counts as passing when it's rated Effective or its latest operating test had no exceptions with a big enough sample.</p>
      ${kpis()}
      <section class="pg-rings">${FWS.map(([k, n]) => ring(fwPct(k), n, `${fwCtrls(k).filter(passing).length} of ${fwCtrls(k).length} controls passing · documents ${docPct(k)}%`)).join("")}</section>
      <div class="pg-grid2">
        <section class="card"><h2>Framework progress</h2>${lineChart(FWS.map(([k, n], i) => ({ name: n, cls: "s" + i, v: H.map(h => h[k] || 0), dash: i % 2 })), { label: "Framework progress over time", max: 100, unit: "%", from: H[0] ? H[0].d : "", to: H.length ? H[H.length - 1].d : "" })}</section>
        <section class="card"><h2>Upcoming audits</h2>${R.audits.filter(a => a.status !== "Completed").length ? `<ul class="pg-aud">${R.audits.filter(a => a.status !== "Completed").sort((a, b) => (a.start || "").localeCompare(b.start || "")).map(a => { const d = days(a.start);
          return `<li><a href="#/grc/audits/${a.id}"><b>${esc(fwName(a.fw))}</b> <small>${esc(a.kind)}${a.firm ? " · " + esc(a.firm) : ""}</small></a><span>${a.start ? esc(a.start) + (d !== null ? ` (${d >= 0 ? "in " + d + " days" : -d + " days ago"})` : "") : "no date"}</span>${bar(evParts(a), evItems(a).length)}</li>`; }).join("")}</ul>` : `<p class="hint">No audits planned. <a href="#/grc/audits">Plan one</a>.</p>`}</section>
      </div>
      <div class="pg-grid2">
        <section class="card"><h2>Control tests by owner</h2><p class="sub" style="margin-top:0"><b class="pg-bad">${over}</b> overdue · <b class="pg-warn">${soon}</b> due within 30 days · based on each control's frequency and when you last tested it.</p>
          <ul class="pg-owners">${owners.map(o => { const L = C.filter(c => c.owner === o), s = L.map(dueState); return `<li><span>${esc(o)}</span>${bar([[s.filter(x => x === "overdue").length, "b-over", "Overdue"], [s.filter(x => x === "soon").length, "b-soon", "Due soon"], [s.filter(x => x === "ok").length, "b-ok", "OK"]], L.length)}<small>${L.length}</small></li>`; }).join("")}</ul>
          <p class="pg-legend"><span><i class="b-over"></i>Overdue</span><span><i class="b-soon"></i>Due soon</span><span><i class="b-ok"></i>OK</span></p></section>
        <section class="card"><h2>Controls passing by category</h2><ul class="pg-owners">${doms.map(d => { const L = C.filter(c => c.dom === d), p = L.filter(passing).length; return `<li><span>${esc(d)}</span>${bar([[p, "b-ok", "Passing"], [L.length - p, "b-none", "Not yet"]], L.length)}<small>${p}/${L.length}</small></li>`; }).join("")}</ul></section>
      </div>
      <div class="pg-grid2">
        <section class="card"><h2>Risk scores over time</h2>${R.risks.length ? lineChart([{ name: "Inherent", cls: "s1", v: H.map(h => h.inh || 0) }, { name: "Residual", cls: "s0", v: H.map(h => h.res || 0) }], { label: "Total inherent and residual risk score over time", from: H[0] ? H[0].d : "", to: H.length ? H[H.length - 1].d : "" }) : `<p class="hint">Add risks in the <a href="#/grc/risks">risk register</a> to see this.</p>`}</section>
        <section class="card"><h2>Residual risk today</h2>${R.risks.length ? `<div class="rg-grid pg-heat" role="table" aria-label="Residual risk heat map">${[5, 4, 3, 2, 1].map(l => `<div class="rg-row" role="row"><span class="rg-ax" role="rowheader">${l}</span>${[1, 2, 3, 4, 5].map(i => { const n = heat(l, i); return `<span role="cell" class="rg-cell rg-${band(l * i)}" aria-label="Likelihood ${l}, impact ${i}: ${n}">${n || ""}</span>`; }).join("")}</div>`).join("")}<div class="rg-row rg-foot"><span></span>${[1, 2, 3, 4, 5].map(i => `<span class="rg-ax">${i}</span>`).join("")}</div></div><small class="hint">Likelihood up, impact across</small>` : `<p class="hint">No risks yet.</p>`}</section>
      </div>
      <p class="hint">Programme: <a href="#/grc/monitors">Monitors</a> · <a href="#/grc/audits">Audits</a> · <a href="#/grc/questionnaires">Questionnaires</a> · <a href="#/grc/trust">Trust centre</a> · <a href="#/grc/vreviews">Vendor reviews</a> · <a href="#/grc/system">The golden thread</a></p></div>`;
  }

  /* ================= Audits ================= */
  const fwName = k => (FWS.find(f => f[0] === k) || [k, k])[1];
  const EVS = [["notready", "Not ready"], ["ready", "Ready for audit"], ["flagged", "Flagged by auditor"], ["accepted", "Accepted"], ["na", "Not applicable"]];
  const evItems = a => fwCtrls(a.fw);
  const evOf = (a, id) => (a.ev || {})[id] || (passing(ctrl(id) || {}) ? "ready" : "notready");
  const evParts = a => { const L = evItems(a), n = k => L.filter(c => evOf(a, c.id) === k).length; return [[n("notready"), "b-over", "Not ready"], [n("flagged"), "b-soon", "Flagged"], [n("ready"), "b-ready", "Ready"], [n("accepted"), "b-ok", "Accepted"], [n("na"), "b-none", "Not applicable"]]; };
  let audF = "";
  function audits(id) {
    const R = reg(), a = id && R.audits.find(x => x.id === id);
    if (a) {
      const L = evItems(a).filter(c => !audF || evOf(a, c.id) === audF), parts = evParts(a);
      return `<div class="page grc-prog"><a class="kicker" href="#/grc/audits">← All audits</a>
        <h1 class="h-display">${esc(fwName(a.fw))} <em>audit</em></h1>
        <p class="lede">${esc(a.kind)}${a.firm ? " · " + esc(a.firm) : ""} · ${esc(a.status)}</p>
        <div class="pg-grid2"><section class="card"><h2>Timeline</h2><ol class="pg-tl">${[["Auditor gets access", a.access], ["Audit starts", a.start], ["Audit ends", a.end]].map(([t, d]) => `<li class="${d && days(d) <= 0 ? "done" : ""}"><b>${t}</b><span>${esc(d || "not set")}</span></li>`).join("")}</ol>
          <form id="audDates" class="rg-form"><label>Access<input type="date" name="access" value="${esc(a.access || "")}"></label><label>Start<input type="date" name="start" value="${esc(a.start || "")}"></label><label>End<input type="date" name="end" value="${esc(a.end || "")}"></label><label>Status<select name="status">${opt(["Upcoming", "In progress", "Completed"], a.status)}</select></label><div class="btn-row wide"><button class="btn small" type="submit">Save dates</button></div></form></section>
        <section class="card"><h2>Evidence tracker</h2>${bar(parts, evItems(a).length)}<ul class="pg-evl">${parts.map(([n, cls, t]) => `<li><i class="${cls}"></i>${t}: <b>${n}</b></li>`).join("")}</ul>
          <p class="hint">Controls already passing start as Ready. Mark them Accepted as the auditor signs off, or Flagged with a note.</p></section></div>
        <div class="filters">${[["", "All"]].concat(EVS).map(([k, t]) => `<button class="chip ${audF === k ? "on" : ""}" data-audf="${k}">${t}</button>`).join("")}<button class="chip" id="audCsv">Download CSV</button></div>
        <div class="tbl-wrap"><table class="tbl rg-tbl"><thead><tr><th scope="col">Control</th><th scope="col">Evidence requested</th><th scope="col">Owner</th><th scope="col">Status</th><th scope="col">Note</th></tr></thead><tbody>
          ${L.map(c => `<tr><td><a href="#/grc/system/${c.id}">${c.id}</a> ${esc(c.title)}<small>${(c[a.fw] || []).slice(0, 4).map(esc).join(", ")}</small></td><td><small>${esc(c.evidence)}</small></td><td>${esc(c.owner)}</td>
            <td><select data-aev="${c.id}" aria-label="Status of ${c.id}">${opt(EVS, evOf(a, c.id))}</select></td><td><input data-anote="${c.id}" value="${esc((a.notes || {})[c.id] || "")}" aria-label="Note for ${c.id}" maxlength="200"></td></tr>`).join("")}</tbody></table></div></div>`;
    }
    return `<div class="page grc-prog"><a class="kicker" href="#/grc">← Learn GRC · Programme</a>
      <h1 class="h-display">Audits</h1>
      <p class="lede">Plan each audit, share the timeline, and track evidence control by control: not ready, ready, flagged by the auditor, accepted or not applicable.</p>
      <details class="card rg-add" ${R.audits.length ? "" : "open"}><summary>Plan an audit</summary><form id="audNew" class="rg-form">
        <label>Framework<select name="fw">${opt(FWS)}</select></label><label>Type<select name="kind">${opt(["External", "Internal"])}</select></label>
        <label>Audit firm or auditor<input name="firm" maxlength="60"></label><label>Auditor gets access<input type="date" name="access"></label>
        <label>Audit starts<input type="date" name="start"></label><label>Audit ends<input type="date" name="end"></label>
        <div class="btn-row wide"><button class="btn primary small" type="submit">Add audit</button></div></form></details>
      ${R.audits.length ? R.audits.map(a => { const parts = evParts(a), n = evItems(a).length;
        return `<section class="card pg-audc"><header><h2>${esc(fwName(a.fw))}</h2><span class="rg-st rg-${a.status === "Completed" ? "ok" : "warn"}">${esc(a.status)}</span><small>${esc(a.kind)}${a.firm ? " · " + esc(a.firm) : ""}</small><a class="btn small" href="#/grc/audits/${a.id}">Open audit</a><button class="btn small" data-adel="${a.id}" aria-label="Delete audit">×</button></header>
          <div class="pg-grid2"><ol class="pg-tl">${[["Auditor gets access", a.access], ["Audit starts", a.start], ["Audit ends", a.end]].map(([t, d]) => `<li class="${d && days(d) <= 0 ? "done" : ""}"><b>${t}</b><span>${esc(d || "not set")}</span></li>`).join("")}</ol>
          <div>${bar(parts, n)}<ul class="pg-evl">${parts.map(([v, cls, t]) => `<li><i class="${cls}"></i>${t}: <b>${v}</b></li>`).join("")}</ul></div></div></section>`; }).join("") : ""}</div>`;
  }
  function bindAudits(id) {
    const R = reg(), rr = () => A.rerender(), a = id && R.audits.find(x => x.id === id);
    const nf = $("#audNew"); if (nf) nf.addEventListener("submit", e => { e.preventDefault(); const d = new FormData(nf);
      R.audits.push({ id: uid("au"), fw: d.get("fw"), kind: d.get("kind"), firm: String(d.get("firm") || "").trim(), access: d.get("access"), start: d.get("start"), end: d.get("end"), status: "Upcoming", ev: {}, notes: {} }); save(); rr(); });
    $$("[data-adel]").forEach(b => b.addEventListener("click", () => { if (!confirm("Delete this audit?")) return; R.audits = R.audits.filter(x => x.id !== b.dataset.adel); save(); rr(); }));
    if (!a) return;
    const df = $("#audDates"); if (df) df.addEventListener("submit", e => { e.preventDefault(); const d = new FormData(df); ["access", "start", "end", "status"].forEach(k => { a[k] = d.get(k); }); save(); rr(); });
    $$("[data-aev]").forEach(s => s.addEventListener("change", () => { a.ev = a.ev || {}; a.ev[s.dataset.aev] = s.value; save(); rr(); }));
    $$("[data-anote]").forEach(i => i.addEventListener("change", () => { a.notes = a.notes || {}; a.notes[i.dataset.anote] = i.value.trim(); save(); }));
    $$("[data-audf]").forEach(b => b.addEventListener("click", () => { audF = b.dataset.audf; rr(); }));
    const cs = $("#audCsv"); if (cs) cs.addEventListener("click", () => csv([["Control", "Title", "Requirement", "Owner", "Evidence", "Status", "Note"]].concat(evItems(a).map(c => [c.id, c.title, (c[a.fw] || []).join(" "), c.owner, c.evidence, (EVS.find(x => x[0] === evOf(a, c.id)) || [])[1], (a.notes || {})[c.id] || ""])), `audit-${a.fw}.csv`));
  }

  /* ================= Questionnaires ================= */
  // knowledge base: words to match, controls behind the answer, a base answer
  const KB = [
    [["information security polic", "policies and standards", "security polic"], ["GOV-01"], "Yes. Information security policies are approved by management, published to all staff and reviewed at least once a year."],
    [["security function", "security team", "responsible for information security", "ciso", "security organi"], ["GOV-02"], "Yes. A named security function with defined roles and responsibilities (RACI) owns information security, reporting to senior management."],
    [["awareness", "training", "phishing"], ["PPL-03"], "Yes. All staff complete security awareness training at joining and every year, with regular phishing simulations."],
    [["background", "screening", "verification check"], ["PPL-01"], "Yes. All new hires pass background verification (identity, education, employment and criminal checks where lawful) before access is granted."],
    [["confidentiality", "non-disclosure", "nda"], ["PPL-02"], "Yes. All employees and contractors sign confidentiality agreements and the acceptable use policy before access is granted."],
    [["asset management", "asset inventory", "inventory of"], ["AST-01"], "Yes. We keep an asset inventory with a named owner for each asset, reviewed quarterly."],
    [["classif"], ["AST-02"], "Yes. Information is classified by sensitivity, with handling rules for each level."],
    [["install", "unauthorized software", "unlicensed", "allowlist", "whitelist"], ["OPS-01"], "Yes. Users can't install software without approval; endpoints follow hardened baselines."],
    [["mobile device", "mdm"], ["OPS-01", "OPS-04"], "Yes. Devices that access company data are managed: disk encryption, screen lock, anti-malware and remote wipe are enforced."],
    [["encrypt", "aes", "tls", "at rest", "in transit", "key management", "kms"], ["OPS-09"], "Yes. Data is encrypted in transit (TLS 1.2 or higher) and at rest (AES-256), with keys held in a managed key service and access restricted."],
    [["multi-factor", "mfa", "2fa", "two-factor"], ["IAM-05"], "Yes. Multi-factor authentication is enforced for all staff, remote access, administrators and production systems."],
    [["access review", "recertif", "review of user access"], ["IAM-03"], "Yes. User access to critical systems is reviewed every quarter and removals are tracked to completion."],
    [["terminat", "offboard", "leaver", "revoke access"], ["IAM-02"], "Yes. Access is removed on the last working day, driven by the HR exit date, and checked monthly."],
    [["privileged", "admin access", "administrator"], ["IAM-04"], "Yes. Privileged access is limited, approved, time-bound where possible and logged."],
    [["access control", "least privilege", "role-based", "rbac"], ["IAM-01"], "Yes. Access is role-based and least privilege, approved by the manager and system owner before it's granted."],
    [["penetration", "pen test", "vulnerab", "scan"], ["OPS-02"], "Yes. We scan for vulnerabilities continuously and run independent penetration tests at least yearly; findings are fixed within agreed timelines."],
    [["patch"], ["OPS-03"], "Yes. Security patches are applied within defined timelines based on severity."],
    [["malware", "antivirus", "anti-virus", "edr", "endpoint detection"], ["OPS-04"], "Yes. All endpoints run EDR or anti-malware with central monitoring."],
    [["backup", "restore"], ["OPS-05"], "Yes. Data is backed up daily, backups are protected from tampering, and restores are tested regularly."],
    [["continuity", "disaster", "recovery", "rto", "rpo"], ["BCM-01", "BCM-02"], "Yes. We maintain business continuity and disaster recovery plans with defined RTO and RPO, tested at least yearly."],
    [["log", "monitor", "siem", "audit trail"], ["MON-01", "MON-02"], "Yes. Security events are logged centrally, retained for at least 180 days and monitored for alerts."],
    [["incident response", "incident management", "breach notif", "notify"], ["INC-01", "INC-02"], "Yes. A documented incident response plan covers triage, containment, customer notification and regulatory reporting (CERT-In within 6 hours)."],
    [["change management", "change control", "release"], ["CHG-01"], "Yes. Production changes are requested, reviewed, approved and tested before release, with separation of duties."],
    [["secure development", "sdlc", "code review", "owasp", "secure coding"], ["CHG-02"], "Yes. Our secure development lifecycle includes code review, dependency scanning and security testing before release."],
    [["vendor", "third part", "third-part", "subprocessor", "sub-processor", "supplier"], ["TPR-01", "TPR-02", "TPR-03"], "Yes. Vendors are risk-tiered, assessed before onboarding and reviewed yearly; contracts include security and data protection terms."],
    [["firewall", "network segment", "segregat"], ["OPS-07"], "Yes. Networks are segmented and protected by firewalls with reviewed rules."],
    [["physical", "data center", "datacenter", "office access", "cctv"], ["PHY-01"], "Yes. Physical access to offices and equipment is restricted and logged."],
    [["retention", "delet", "dispos"], ["PRV-03", "AST-03"], "Yes. Data is kept only as long as needed under our retention schedule and securely deleted after."]
  ];
  const LEGAL = ["personal data", "privacy", "gdpr", "dpdp", "data subject", "data principal", "consent", "experienced a security incident", "breach in the past", "lawsuit", "litigation", "insurance"];
  const SAMPLE = ["Do you have approved information security policies and standards?", "Is there an information security function responsible for security?", "Do you have a security awareness programme that includes mandatory training?",
    "Are employees subject to background investigation checks?", "Are employees covered by confidentiality or non-disclosure agreements?", "Do you have an IT asset management policy?", "Do you define data classification for information assets?",
    "Do you restrict users from installing unauthorised or unlicensed software?", "Do you have a mobile device management (MDM) policy?", "Are you using encryption to protect data at rest (AES-256 or higher) and in transit?",
    "Is multi-factor authentication enforced for remote and privileged access?", "How often are user access reviews performed?", "How is access removed when an employee leaves?", "How often are third-party penetration tests conducted?",
    "Do you back up data and test restores?", "Do you have a business continuity and disaster recovery plan?", "Do you have centralised logging and security monitoring?", "Do you have an incident response plan, and how will you notify us of a breach?",
    "Is there a formal change management process?", "Do you follow a secure software development lifecycle?", "How do you assess and monitor your third parties and sub-processors?", "Has your company experienced a security incident in the past 3 years?",
    "How do you handle personal data and data subject requests?", "Where is our data stored and processed?"];
  const words = s => (String(s).toLowerCase().match(/[a-z0-9]+/g) || []).filter(w => w.length > 2 && !/^(the|and|you|your|are|for|does|have|with|how|any|all|our|what|this|that|from|into|its|has|been|use|used|using|which|there|they|their|who|when|where|will|can)$/.test(w));
  function draft(q) {
    const R = reg(), ql = q.toLowerCase();
    // 1. an approved answer from the library
    const qw = new Set(words(q)); let best = null, bs = 0;
    R.answers.forEach(x => { const xw = words(x.q); const inter = xw.filter(w => qw.has(w)).length, sc = inter / Math.max(1, new Set([...xw, ...qw]).size); if (sc > bs) { bs = sc; best = x; } });
    if (best && bs >= 0.45) return { a: best.a, src: "Answer library", conf: bs >= 0.7 ? "High" : "Medium", owner: best.owner || "" };
    if (LEGAL.some(k => ql.includes(k))) return { a: "", src: "Privacy or legal", conf: "None", owner: "Legal" };
    const hit = KB.map(k => [k, k[0].filter(w => ql.includes(w)).length]).filter(x => x[1]).sort((a, b) => b[1] - a[1])[0];
    if (!hit) return { a: "", src: "No match", conf: "None", owner: "" };
    const [, ids, base] = hit[0], C = ids.map(ctrl).filter(Boolean), docs = R.docs.filter(d => d.status === "Approved" && (d.controls || []).some(i => ids.includes(i)));
    const pass = C.filter(passing), extra = [];
    if (docs.length) extra.push(`Documented in our ${docs.slice(0, 2).map(d => d.title).join(" and ")} (approved${docs[0].approved ? " " + docs[0].approved : ""}).`);
    if (pass.length) extra.push(`Tested and operating effectively (${pass.map(c => c.id).join(", ")}).`);
    return { a: base + (extra.length ? " " + extra.join(" ") : ""), src: ids.join(", "), conf: docs.length && pass.length ? "High" : docs.length || pass.length ? "Medium" : "Low", owner: C[0] ? C[0].owner : "" };
  }
  function questionnaires(id) {
    const R = reg(), q = id && R.qs.find(x => x.id === id);
    if (q) {
      const n = k => q.items.filter(i => i.status === k).length;
      return `<div class="page grc-prog"><a class="kicker" href="#/grc/questionnaires">← All questionnaires</a>
        <h1 class="h-display">${esc(q.name)}</h1>
        <p class="lede">${q.due ? "Due " + esc(q.due) + " · " : ""}${q.items.length} questions · <b>${n("Approved")}</b> approved · <b>${n("Needs approval")}</b> need approval · <b>${n("Needs an owner")}</b> need an owner</p>
        <div class="btn-row"><button class="btn primary small" id="qDraft">Draft answers</button><button class="btn small" id="qBulk">Approve all drafted answers with high confidence</button><button class="btn small" id="qCsv">Download CSV</button></div>
        <p class="hint">Answers are matched to your controls, approved documents, test results and answer library. Privacy and legal questions are left for Legal. Always read a draft before approving it; approved answers go into your answer library for next time.</p>
        <div class="tbl-wrap"><table class="tbl rg-tbl pg-q"><thead><tr><th scope="col">Question</th><th scope="col">Answer</th><th scope="col">Source</th><th scope="col">Owner</th><th scope="col">Status</th></tr></thead><tbody>
          ${q.items.map((it, i) => `<tr><td>${esc(it.q)}</td><td><textarea data-qa="${i}" aria-label="Answer ${i + 1}" rows="4">${esc(it.a || "")}</textarea>${it.conf && it.conf !== "None" ? `<small class="pg-conf c-${it.conf.toLowerCase()}">${esc(it.conf)} confidence${it.conf === "Low" ? ": no approved document or passing test behind it yet" : ""}</small>` : ""}</td>
            <td><small>${esc(it.src || "-")}</small></td><td><input data-qo="${i}" value="${esc(it.owner || "")}" aria-label="Owner ${i + 1}" maxlength="40"></td>
            <td><select data-qs="${i}" aria-label="Status ${i + 1}">${opt(["Needs an owner", "Needs approval", "Approved"], it.status)}</select></td></tr>`).join("")}</tbody></table></div></div>`;
    }
    return `<div class="page grc-prog"><a class="kicker" href="#/grc">← Learn GRC · Programme</a>
      <h1 class="h-display">Security <em>questionnaires</em></h1>
      <p class="lede">Customers send security questionnaires before they sign. Paste the questions, and LearNtime drafts each answer from your controls, approved documents, test results and past approved answers. You review, edit and approve, then export.</p>
      <details class="card rg-add" ${R.qs.length ? "" : "open"}><summary>New questionnaire</summary><form id="qNew" class="rg-form">
        <label>Customer or name<input name="name" required maxlength="60" placeholder="e.g. Delhi airport annual review"></label><label>Due<input type="date" name="due"></label>
        <label class="wide">Questions, one per line<textarea name="qs" rows="8" placeholder="Paste from Excel or the customer's portal"></textarea></label>
        <div class="btn-row wide"><button class="btn primary small" type="submit">Create and draft answers</button><button class="btn small" type="button" id="qSample">Use a sample (24 common questions)</button></div></form></details>
      ${R.qs.length ? `<div class="tbl-wrap"><table class="tbl rg-tbl"><thead><tr><th scope="col">Questionnaire</th><th scope="col">Due</th><th scope="col">Progress</th><th scope="col"><span class="sr-only">Actions</span></th></tr></thead><tbody>
        ${R.qs.map(x => { const ap = x.items.filter(i => i.status === "Approved").length; return `<tr><td><a href="#/grc/questionnaires/${x.id}"><b>${esc(x.name)}</b></a></td><td>${esc(x.due || "-")}</td><td>${bar([[ap, "b-ok", "Approved"], [x.items.filter(i => i.status === "Needs approval").length, "b-ready", "Needs approval"], [x.items.filter(i => i.status === "Needs an owner").length, "b-over", "Needs an owner"]], x.items.length)}<small>${ap}/${x.items.length} approved</small></td><td><button class="btn small" data-qdel="${x.id}" aria-label="Delete ${esc(x.name)}">×</button></td></tr>`; }).join("")}</tbody></table></div>` : ""}
      <h2 class="h-section">Answer library <small class="mj-n">${R.answers.length}</small></h2>
      ${R.answers.length ? `<ul class="pg-lib">${R.answers.slice(0, 50).map((x, i) => `<li><b>${esc(x.q)}</b><span>${esc(x.a)}</span><button class="btn small" data-adl="${i}" aria-label="Remove from library">×</button></li>`).join("")}</ul>` : `<p class="hint">Approved answers collect here and are reused for matching questions.</p>`}</div>`;
  }
  const fill = q => q.items.forEach(it => { if (it.status === "Approved") return; const d = draft(it.q); Object.assign(it, d, { status: d.a ? "Needs approval" : "Needs an owner" }); });
  function bindQuestionnaires(id) {
    const R = reg(), rr = () => A.rerender(), q = id && R.qs.find(x => x.id === id);
    const make = (name, due, list) => { const x = { id: uid("q"), name, due, items: list.map(t => ({ q: t, a: "", status: "Needs an owner" })) }; fill(x); R.qs.unshift(x); save(); location.hash = "#/grc/questionnaires/" + x.id; };
    const nf = $("#qNew"); if (nf) nf.addEventListener("submit", e => { e.preventDefault(); const d = new FormData(nf), list = String(d.get("qs") || "").split(/\r?\n/).map(s => s.replace(/^["\d.)\s-]+/, "").trim()).filter(s => s.length > 8);
      if (!list.length) { A.toast("Paste at least one question"); return; } make(String(d.get("name")).trim(), d.get("due"), list); });
    const sm = $("#qSample"); if (sm) sm.addEventListener("click", () => make("Sample customer questionnaire", addDays(today(), 21), SAMPLE));
    $$("[data-qdel]").forEach(b => b.addEventListener("click", () => { if (!confirm("Delete this questionnaire?")) return; R.qs = R.qs.filter(x => x.id !== b.dataset.qdel); save(); rr(); }));
    $$("[data-adl]").forEach(b => b.addEventListener("click", () => { R.answers.splice(+b.dataset.adl, 1); save(); rr(); }));
    if (!q) return;
    const learn = it => { const i = R.answers.findIndex(x => x.q.toLowerCase() === it.q.toLowerCase()); const rec = { q: it.q, a: it.a, owner: it.owner || "" }; if (i >= 0) R.answers[i] = rec; else R.answers.unshift(rec); };
    $("#qDraft").addEventListener("click", () => { fill(q); save(); A.toast("Answers drafted"); rr(); });
    $("#qBulk").addEventListener("click", () => { let n = 0; q.items.forEach(it => { if (it.status === "Needs approval" && it.conf === "High" && it.a) { it.status = "Approved"; learn(it); n++; } }); save(); A.toast(n ? `${n} answers approved` : "No high-confidence drafts to approve"); rr(); });
    $("#qCsv").addEventListener("click", () => csv([["Question", "Answer", "Owner", "Status", "Source"]].concat(q.items.map(i => [i.q, i.a, i.owner, i.status, i.src])), `questionnaire-${q.name.replace(/\W+/g, "-").toLowerCase()}.csv`));
    $$("[data-qa]").forEach(t => t.addEventListener("change", () => { const it = q.items[+t.dataset.qa]; it.a = t.value.trim(); if (it.status === "Needs an owner" && it.a) it.status = "Needs approval"; if (it.status === "Approved") learn(it); save(); }));
    $$("[data-qo]").forEach(t => t.addEventListener("change", () => { q.items[+t.dataset.qo].owner = t.value.trim(); save(); }));
    $$("[data-qs]").forEach(s => s.addEventListener("change", () => { const it = q.items[+s.dataset.qs]; if (s.value === "Approved" && !it.a) { A.toast("Write an answer before approving"); s.value = it.status; return; } it.status = s.value; if (it.status === "Approved") learn(it); save(); }));
  }

  /* ================= Trust centre ================= */
  function trustData() {
    const R = reg(), T = R.trust, docs = R.docs.filter(d => d.status === "Approved" && (d.type === "Policy" || d.type === "Standard")), V = S().grcVendors || [];
    const certs = FWS.map(([k, n]) => { const done = R.audits.find(a => a.fw === k && a.status === "Completed"), up = R.audits.find(a => a.fw === k && a.status !== "Completed"); return { n, st: done ? "Audited" : up ? "In progress" : "", pct: fwPct(k) }; }).filter(x => x.st);
    const groups = [...new Set(ctrls().map(c => c.dom))].map(d => ({ d, items: ctrls().filter(c => c.dom === d && passing(c)).map(c => c.title) })).filter(g => g.items.length);
    return { name: T.name || "Your company", about: T.about || "", email: T.email || "", certs, groups, docs: docs.map(d => d.title), subs: V.map(v => [v.name, v.service, v.parent]), faq: R.answers.slice(0, T.faqN || 8) };
  }
  function trustHtml(t, standalone) {
    return `<header class="tc-head"><h1>Security at ${esc(t.name)}</h1>${t.about ? `<p>${esc(t.about)}</p>` : ""}${t.email ? `<p>Contact: <a href="mailto:${esc(t.email)}">${esc(t.email)}</a></p>` : ""}</header>
      <section><h2>Compliance</h2>${t.certs.length ? `<ul class="tc-badges">${t.certs.map(c => `<li><b>${esc(c.n)}</b><span>${esc(c.st)}</span></li>`).join("")}</ul>` : `<p>Programme in progress.</p>`}</section>
      <section><h2>Controls</h2>${t.groups.length ? `<div class="tc-groups">${t.groups.map(g => `<div><h3>${esc(g.d)}</h3><ul>${g.items.map(i => `<li>✓ ${esc(i)}</li>`).join("")}</ul></div>`).join("")}</div>` : `<p>Control testing in progress.</p>`}</section>
      <section><h2>Policies</h2>${t.docs.length ? `<ul class="tc-docs">${t.docs.map(d => `<li>${esc(d)} <small>available on request</small></li>`).join("")}</ul>` : "<p>On request.</p>"}</section>
      <section><h2>Sub-processors</h2>${t.subs.length ? `<table><thead><tr><th>Name</th><th>Purpose</th><th>Country</th></tr></thead><tbody>${t.subs.map(s => `<tr><td>${esc(s[0])}</td><td>${esc(s[1] || "")}</td><td>${esc(s[2] || "")}</td></tr>`).join("")}</tbody></table>` : "<p>None listed.</p>"}</section>
      <section><h2>Frequently asked</h2>${standalone ? `<input id="tcQ" type="search" placeholder="Search answers" aria-label="Search answers">` : ""}${t.faq.length ? `<dl class="tc-faq">${t.faq.map(f => `<div><dt>${esc(f.q)}</dt><dd>${esc(f.a)}</dd></div>`).join("")}</dl>` : "<p>Approve questionnaire answers to build this list.</p>"}</section>`;
  }
  function trust() {
    const t = trustData(), T = reg().trust;
    return `<div class="page grc-prog"><a class="kicker" href="#/grc">← Learn GRC · Programme</a>
      <h1 class="h-display">Trust <em>centre</em></h1>
      <p class="lede">A public security page built from your programme: frameworks you've been audited for, controls that pass, approved policies, your sub-processors (vendor register) and approved questionnaire answers. Preview it here and download it as a single web page to host or send.</p>
      <form id="tcForm" class="rg-form card"><label>Company name<input name="name" maxlength="60" value="${esc(T.name || "")}"></label><label>Security contact email<input name="email" type="email" maxlength="80" value="${esc(T.email || "")}"></label>
        <label class="wide">About your security (one or two sentences)<input name="about" maxlength="300" value="${esc(T.about || "")}"></label><label>FAQ answers to show<input name="faqN" type="number" min="0" max="50" value="${esc(T.faqN || 8)}"></label>
        <div class="btn-row wide"><button class="btn small" type="submit">Save</button><button class="btn primary small" type="button" id="tcDl">Download the page</button></div></form>
      <p class="df-alert">Only publish what's true and approved. The page lists controls only when they pass in your tests, and frameworks only when you've added an audit for them. Check it before sharing.</p>
      <div class="tc-preview card" aria-label="Preview">${trustHtml(t)}</div></div>`;
  }
  function bindTrust() {
    const T = reg().trust, f = $("#tcForm");
    f.addEventListener("submit", e => { e.preventDefault(); const d = new FormData(f); T.name = String(d.get("name") || "").trim(); T.email = String(d.get("email") || "").trim(); T.about = String(d.get("about") || "").trim(); T.faqN = Math.min(50, Math.max(0, +d.get("faqN") || 0)); save(); A.rerender(); });
    $("#tcDl").addEventListener("click", () => { const t = trustData();
      const css = "body{font-family:system-ui,sans-serif;max-width:900px;margin:0 auto;padding:24px;color:#1d1b17;background:#fbf8f1;line-height:1.5}h1{font-size:30px}h2{margin-top:28px;border-bottom:2px solid #1f5c43;padding-bottom:4px}ul{padding-left:0;list-style:none}.tc-badges{display:flex;gap:12px;flex-wrap:wrap}.tc-badges li{border:1px solid #ccc;border-radius:12px;padding:10px 14px;background:#fff}.tc-badges span{display:block;color:#1f5c43;font-size:13px}.tc-groups{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:12px}.tc-groups h3{font-size:16px;margin:6px 0}.tc-groups li{font-size:14px;margin:3px 0}table{border-collapse:collapse;width:100%}td,th{border-bottom:1px solid #ddd;padding:6px;text-align:left}dt{font-weight:700;margin-top:10px}dd{margin:2px 0 0}input{padding:8px;width:100%;max-width:400px;margin:6px 0}small{color:#666}";
      const js = "var q=document.getElementById('tcQ');if(q)q.addEventListener('input',function(){var v=q.value.toLowerCase();document.querySelectorAll('.tc-faq div').forEach(function(d){d.style.display=d.textContent.toLowerCase().indexOf(v)>-1?'':'none'})});";
      const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Security at ${esc(t.name)}</title><style>${css}</style></head><body>${trustHtml(t, true)}<p><small>Updated ${today()}</small></p><script>${js}<\/script></body></html>`;
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([html], { type: "text/html" })); a.download = "trust-centre.html"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); });
  }

  /* ================= Vendor reviews ================= */
  const DECIDE = ["No decision yet", "Approved", "Approved with conditions", "Rejected"];
  const CERTCHK = [["acc", "Certification body is accredited (IAF member: NABCB, UKAS, ANAB)"], ["scope", "Scope covers the service we buy"], ["ver", "ISO/IEC 27001:2022 and in date"], ["soa", "Statement of Applicability reviewed"], ["socper", "SOC 2 Type II period is recent (or bridge letter)"], ["socex", "SOC 2 exceptions and CUECs reviewed"]];
  function vreviews(id) {
    const V = S().grcVendors || [], R = reg();
    if (!V.length) return `<div class="page grc-prog"><a class="kicker" href="#/grc">← Learn GRC · Registers</a><h1 class="h-display">Vendor <em>reviews</em></h1><p class="lede">Add vendors in the <a href="#/grc/vendors">vendor register</a> first; each gets a security review here.</p></div>`;
    const v = id && V.find(x => x.id === id), rv = x => R.vrev[x.id] || { docs: {}, chk: {}, qsent: "", qans: 0, qtot: 0, findings: [], decision: "No decision yet", next: "" };
    if (v) { const r = rv(v);
      return `<div class="page grc-prog"><a class="kicker" href="#/grc/vreviews">← All vendor reviews</a><h1 class="h-display">${esc(v.name)} <em>security review</em></h1><p class="lede">${esc(v.service || "")}</p>
        <form id="vrForm" class="rg-form card"><h2>Documentation</h2>
          ${[["soc2", "SOC 2 report"], ["iso", "ISO 27001 certificate"], ["pentest", "Penetration test summary"], ["dpa", "Data processing agreement"]].map(([k, n]) => `<label>${n}<select name="doc-${k}">${opt(["Not requested", "Requested", "Available", "Not available"], (r.docs || {})[k] || "Not requested")}</select></label>`).join("")}
          <fieldset class="wide"><legend>Is the evidence real and relevant?</legend>${CERTCHK.map(([k, n]) => `<label class="pg-chk"><input type="checkbox" name="chk-${k}" ${(r.chk || {})[k] ? "checked" : ""}> ${n}</label>`).join("")}</fieldset>
          <h2>Questionnaire</h2><label>Sent on<input type="date" name="qsent" value="${esc(r.qsent || "")}"></label><label>Questions answered<input type="number" min="0" name="qans" value="${r.qans || 0}"></label><label>Total questions<input type="number" min="0" name="qtot" value="${r.qtot || 0}"></label>
          <h2>Findings</h2><label class="wide">One per line: severity, then the finding (e.g. "High: no MFA on admin console")<textarea name="findings" rows="4">${esc((r.findings || []).join("\n"))}</textarea></label>
          <h2>Decision</h2><label>Decision<select name="decision">${opt(DECIDE, r.decision)}</select></label><label>Next review<input type="date" name="next" value="${esc(r.next || "")}"></label>
          <div class="btn-row wide"><button class="btn primary small" type="submit">Save review</button></div></form></div>`; }
    return `<div class="page grc-prog"><a class="kicker" href="#/grc">← Learn GRC · Registers</a><h1 class="h-display">Vendor <em>reviews</em></h1>
      <p class="lede">For each vendor: which evidence you have (SOC 2, ISO 27001 certificate, pen test, DPA), whether it's genuine and in scope, the questionnaire, findings and the decision.</p>
      <div class="tbl-wrap"><table class="tbl rg-tbl"><thead><tr><th scope="col">Vendor</th><th scope="col">Evidence</th><th scope="col">Questionnaire</th><th scope="col">Findings</th><th scope="col">Decision</th><th scope="col">Next review</th></tr></thead><tbody>
        ${V.map(x => { const r = rv(x), av = Object.values(r.docs || {}).filter(s => s === "Available").length, f = (r.findings || []).length, hi = (r.findings || []).filter(l => /^high/i.test(l)).length, d = days(r.next);
          return `<tr><td><a href="#/grc/vreviews/${x.id}"><b>${esc(x.name)}</b></a><small>${esc(x.service || "")}</small></td><td>${av}/4 available</td><td>${r.qtot ? `${r.qans}/${r.qtot} answered` : "-"}</td><td>${f ? `${f}${hi ? ` <span class="rg-bad">(${hi} high)</span>` : ""}` : "-"}</td>
            <td><span class="rg-st rg-${r.decision === "Approved" ? "ok" : r.decision === "Rejected" ? "bad" : "warn"}">${esc(r.decision)}</span></td><td class="${d !== null && d < 0 ? "rg-bad" : ""}">${esc(r.next || "-")}</td></tr>`; }).join("")}</tbody></table></div></div>`;
  }
  function bindVreviews(id) {
    const f = $("#vrForm"); if (!f) return; const R = reg();
    f.addEventListener("submit", e => { e.preventDefault(); const d = new FormData(f), r = { docs: {}, chk: {} };
      ["soc2", "iso", "pentest", "dpa"].forEach(k => { r.docs[k] = d.get("doc-" + k); }); CERTCHK.forEach(([k]) => { r.chk[k] = !!d.get("chk-" + k); });
      r.qsent = d.get("qsent"); r.qans = +d.get("qans") || 0; r.qtot = +d.get("qtot") || 0; r.findings = String(d.get("findings") || "").split(/\r?\n/).map(s => s.trim()).filter(Boolean); r.decision = d.get("decision"); r.next = d.get("next");
      if (r.decision === "Approved" && r.findings.some(l => /^high/i.test(l))) A.toast("Approved with a high finding open: consider 'Approved with conditions' and an exception.");
      R.vrev[id] = r; save(); A.toast("Review saved"); location.hash = "#/grc/vreviews"; });
  }

  /* ================= Monitors (recurring checks with failing items and an SLA) ================= */
  // id, title, what it checks, team, SLA days, how often, controls, how to check it by hand, evidence to keep
  const MON = [
    ["ssh", "Public SSH and RDP denied", "No cloud security group or firewall rule allows SSH (22) or RDP (3389) from the internet (0.0.0.0/0).", "Engineering", 3, 7, ["OPS-07", "OPS-01"], "AWS: EC2 > Security groups, filter inbound rules for 0.0.0.0/0 on 22 and 3389. Azure: NSG effective rules. Or run Prowler / ScoutSuite.", "Export of inbound rules, or the scanner report"],
    ["mfa", "MFA on for every user", "Every account in the identity provider, email and cloud consoles has MFA enrolled and enforced.", "IT", 7, 30, ["IAM-05"], "Entra ID: Authentication methods > User registration details, filter MFA not registered. Google Workspace: 2SV enrolment report.", "MFA registration report with the date"],
    ["leaver", "Leavers removed within 1 day", "Accounts of people who left are disabled within 24 hours of their exit date.", "IT", 1, 30, ["IAM-02"], "Compare the HR exit list for the month with the IdP disable dates.", "HR exit list matched to disable times"],
    ["uar", "Quarterly access review done", "Access to each critical system was reviewed this quarter and removals were completed.", "Security", 14, 91, ["IAM-03"], "Check each system owner signed the review and the ticket for removals is closed.", "Signed review sheets and closed removal tickets"],
    ["priv", "Admin accounts limited and named", "Admin and root accounts are few, named to a person, and not used for daily work.", "IT", 7, 91, ["IAM-04"], "List Global Admin / root / Domain Admin members; compare with the approved list.", "Admin membership export and approved list"],
    ["disk", "Laptops encrypted", "Every company laptop has full-disk encryption (BitLocker or FileVault) on.", "IT", 7, 30, ["OPS-09", "OPS-01"], "Intune or Jamf compliance report: encryption status per device.", "MDM compliance export"],
    ["edr", "EDR running on every endpoint", "Every laptop and server in the asset list reports to the EDR console in the last 7 days.", "IT", 3, 7, ["OPS-04", "AST-01"], "Compare the asset inventory with the EDR device list; anything missing or stale is a failure.", "EDR device list matched to the inventory"],
    ["vuln", "Critical vulnerabilities fixed in SLA", "No critical vulnerability older than its fix deadline (e.g. 15 days).", "Engineering", 15, 7, ["OPS-02", "OPS-03"], "Scanner (Qualys, Nessus, Defender) report filtered on critical and age.", "Scanner export with ages"],
    ["backup", "Backups ran and a restore was tested", "Backup jobs succeeded every day this month, and one restore was tested this quarter.", "IT", 3, 30, ["OPS-05", "BCM-02"], "Backup console job history; restore test record.", "Job history screenshot and restore test record"],
    ["logs", "Logs reach the SIEM", "Every critical system sent logs to the SIEM in the last 24 hours.", "Security", 2, 7, ["MON-01", "MON-02"], "SIEM data source health page; list sources silent for 24h.", "Data source health export"],
    ["train", "Security training complete", "Every employee finished security awareness training in the last 12 months, and new joiners within 30 days.", "People", 30, 30, ["PPL-03"], "Training platform completion report against the HR headcount.", "Completion report against headcount"],
    ["bgv", "Background checks before access", "Every new joiner had a background check completed before or soon after joining.", "People", 30, 91, ["PPL-01"], "HR joiner list against the BGV vendor's reports.", "Joiner list with BGV dates"],
    ["policy", "Policies accepted by staff", "Every employee accepted the current acceptable use and security policies.", "People", 30, 91, ["GOV-01", "PPL-02"], "HR system or policy tool acceptance report.", "Acceptance report"],
    ["vendor", "Vendor reviews in date", "Every high-risk vendor has a review in the last 12 months and a signed DPA.", "Security", 30, 30, ["TPR-01", "TPR-02", "TPR-03"], "Vendor register: next review dates and DPA column.", "Vendor register export"],
    ["change", "Production changes approved", "Every production change in the period has an approved ticket, and none were approved by their author.", "Engineering", 7, 30, ["CHG-01"], "Sample deploys from CI/CD and match each to its approved ticket.", "Sample of deploys with ticket links"],
    ["inc", "Incidents closed and reported in time", "Every security incident has an owner, a root cause and, where needed, a CERT-In report within 6 hours.", "Security", 7, 30, ["INC-01", "INC-02"], "Incident register: time detected vs time reported, open items.", "Incident register export"]
  ];
  const mons = () => { const R = reg(); R.mon = R.mon || {}; return R.mon; };
  const monRec = id => mons()[id] || { runs: [], fails: [] };
  function monState(m) { const r = monRec(m[0]), last = r.runs[r.runs.length - 1];
    if (!last) return ["notrun", "Not run yet"];
    const open = (r.fails || []).filter(f => !f.done), late = open.filter(f => days(f.due) < 0).length;
    if (late) return ["over", `${late} overdue`]; if (open.length) return ["fail", `${open.length} need remediation`];
    if (days(addDays(last.on, m[5])) < 0) return ["stale", "Due to run again"]; return ["ok", "Passing"]; }
  let monF = "", monTab = "results", monLast = "";
  function monitors(id) {
    if (id !== monLast) { monTab = "results"; monLast = id; }
    const m = id && MON.find(x => x[0] === id);
    if (m) {
      const r = monRec(m[0]), [k, label] = monState(m), last = r.runs[r.runs.length - 1], open = (r.fails || []).filter(f => !f.done), cs = m[6].map(ctrl).filter(Boolean);
      const auds = reg().audits.filter(a => cs.some(c => (c[a.fw] || []).length));
      const tabs = [["results", "Results"], ["evidence", "Evidence"], ["history", "History", r.runs.length], ["controls", "Controls", cs.length], ["audits", "Audits", auds.length]];
      let body = "";
      if (monTab === "results") body = `<form id="monRun" class="rg-form card"><h2>Record a check</h2><label>Checked on<input type="date" name="on" value="${today()}"></label><label>Checked by<input name="by" maxlength="40" value="${esc(last ? last.by : "")}"></label>
          <label class="wide">Failing items, one per line (e.g. "web-server-01: port 22 open to 0.0.0.0/0"). Leave empty if everything passed.<textarea name="fails" rows="4"></textarea></label>
          <label class="wide">Items checked<input type="number" name="n" min="0" value="${last ? last.n : ""}"></label><div class="btn-row wide"><button class="btn primary small" type="submit">Save result</button></div></form>
        <h2 class="h-section">Test results ${open.length ? `<span class="rg-st rg-bad">${open.length} need remediation</span>` : ""}</h2>
        ${open.length ? `<ul class="pg-fails">${open.map(f => { const d = days(f.due); return `<li><label class="pg-chk"><input type="checkbox" data-mfix="${esc(f.id)}"> <b>${esc(f.item)}</b></label><span class="${d < 0 ? "rg-bad" : "pg-warn"}">${d < 0 ? `Due ${-d} day${d === -1 ? "" : "s"} ago` : d === 0 ? "Due today" : `Due in ${d} day${d === 1 ? "" : "s"}`}</span></li>`; }).join("")}</ul><p class="hint">Tick an item once it's fixed. Each item is due ${m[4]} day${m[4] > 1 ? "s" : ""} (the SLA) after the check that found it.</p>` : last ? `<p class="pg-pass">✓ All ${last.n || ""} items passed on ${esc(last.on)}.</p>` : `<p class="hint">No results yet. Run the check below and record it above.</p>`}`;
      else if (monTab === "evidence") body = `<section class="card"><h2>How to check</h2><p>${esc(m[7])}</p><h2>Evidence to keep</h2><p>${esc(m[8])}</p><p class="hint">Save it to your evidence folder named <code>${esc(m[6][0])}_${esc(m[0])}_YYYY-MM-DD</code> so auditors can find it.</p></section>`;
      else if (monTab === "history") body = r.runs.length ? `<div class="tbl-wrap"><table class="tbl rg-tbl"><thead><tr><th scope="col">Date</th><th scope="col">By</th><th scope="col">Items</th><th scope="col">Failing</th></tr></thead><tbody>${r.runs.slice().reverse().map(x => `<tr><td>${esc(x.on)}</td><td>${esc(x.by || "-")}</td><td>${x.n || "-"}</td><td>${x.f ? `<span class="rg-bad">${x.f}</span>` : "0"}</td></tr>`).join("")}</tbody></table></div>` : `<p class="hint">No runs yet.</p>`;
      else if (monTab === "controls") body = `<ul class="pg-lib">${cs.map(c => `<li><b><a href="#/grc/system/${c.id}">${c.id}</a> ${esc(c.title)}</b><span>${esc(c.owner)} · ${esc(c.freq)} · ISO ${(c.iso || []).join(", ")}</span></li>`).join("")}</ul>`;
      else body = auds.length ? `<ul class="pg-lib">${auds.map(a => `<li><b><a href="#/grc/audits/${a.id}">${esc(fwName(a.fw))} audit</a></b><span>${esc(a.status)} · starts ${esc(a.start || "not set")}</span></li>`).join("")}</ul>` : `<p class="hint">No audit covers these controls yet. <a href="#/grc/audits">Plan one</a>.</p>`;
      return `<div class="page grc-prog"><a class="kicker" href="#/grc/monitors">← Monitors</a>
        <h1 class="h-display">${esc(m[1])}</h1><p class="lede">${esc(m[2])}</p>
        <p class="pg-meta"><span>${esc(m[3])}</span><span>${last ? "Checked " + esc(last.on) : "Never checked"}</span><span>Every ${m[5]} days</span><span>SLA: ${m[4]} day${m[4] > 1 ? "s" : ""}</span><span class="rg-st rg-${k === "ok" ? "ok" : k === "over" || k === "fail" ? "bad" : "warn"}">${esc(label)}</span></p>
        <div class="pg-tabs" role="tablist">${tabs.map(([t, n, c]) => `<button role="tab" aria-selected="${monTab === t}" class="${monTab === t ? "on" : ""}" data-mtab="${t}">${n}${c ? ` <small>${c}</small>` : ""}</button>`).join("")}</div>${body}</div>`;
    }
    const all = MON.map(x => [x, monState(x)]), cnt = k => all.filter(x => x[1][0] === k).length, list = all.filter(x => !monF || x[1][0] === monF || (monF === "fail" && x[1][0] === "over"));
    return `<div class="page grc-prog"><a class="kicker" href="#/grc">← Learn GRC · Programme</a>
      <h1 class="h-display">Monitors</h1>
      <p class="lede">Recurring checks that prove controls keep working between audits. Tools like Vanta or Drata run these automatically through integrations; here you run each check by hand, record what failed, and every failing item gets a due date from the SLA.</p>
      <div class="filters">${[["", "All", MON.length], ["fail", "Need remediation", cnt("fail") + cnt("over")], ["over", "Overdue", cnt("over")], ["stale", "Due to run", cnt("stale")], ["notrun", "Not run yet", cnt("notrun")], ["ok", "Passing", cnt("ok")]].map(([k, t, n]) => `<button class="chip ${monF === k ? "on" : ""}" data-monf="${k}">${t} <small>${n}</small></button>`).join("")}</div>
      <div class="tbl-wrap"><table class="tbl rg-tbl"><thead><tr><th scope="col">Check</th><th scope="col">Team</th><th scope="col">Last run</th><th scope="col">SLA</th><th scope="col">Controls</th><th scope="col">Status</th></tr></thead><tbody>
        ${list.map(([x, [k, label]]) => { const last = monRec(x[0]).runs.slice(-1)[0]; return `<tr><td><a href="#/grc/monitors/${x[0]}"><b>${esc(x[1])}</b></a></td><td>${esc(x[3])}</td><td>${last ? esc(last.on) : "-"}</td><td>${x[4]}d</td><td>${x[6].join(", ")}</td><td><span class="rg-st rg-${k === "ok" ? "ok" : k === "over" || k === "fail" ? "bad" : "warn"}">${esc(label)}</span></td></tr>`; }).join("")}</tbody></table></div></div>`;
  }
  function bindMonitors(id) {
    const rr = () => A.rerender();
    $$("[data-monf]").forEach(b => b.addEventListener("click", () => { monF = b.dataset.monf; rr(); }));
    $$("[data-mtab]").forEach(b => b.addEventListener("click", () => { monTab = b.dataset.mtab; rr(); }));
    const m = id && MON.find(x => x[0] === id); if (!m) return;
    const M = mons(), r = M[id] = M[id] || { runs: [], fails: [] };
    const f = $("#monRun"); if (f) f.addEventListener("submit", e => { e.preventDefault(); const d = new FormData(f), on = d.get("on") || today();
      const items = String(d.get("fails") || "").split(/\r?\n/).map(s => s.trim()).filter(Boolean);
      r.runs.push({ on, by: String(d.get("by") || "").trim(), n: +d.get("n") || 0, f: items.length });
      items.forEach(item => { if (!r.fails.some(x => !x.done && x.item === item)) r.fails.push({ id: uid("f"), item, found: on, due: addDays(on, m[4]), done: "" }); });
      save(); A.toast(items.length ? `${items.length} failing item${items.length > 1 ? "s" : ""} logged` : "Passed"); rr(); });
    $$("[data-mfix]").forEach(c => c.addEventListener("change", () => { const x = r.fails.find(y => y.id === c.dataset.mfix); if (x) x.done = today(); save(); A.toast("Marked fixed"); rr(); }));
  }

  window.GRC_PROGRAM = {
    MON, monState,
    view: (p, b) => p === "program" ? overview() : p === "audits" ? audits(b) : p === "questionnaires" ? questionnaires(b) : p === "trust" ? trust() : p === "monitors" ? monitors(b) : vreviews(b),
    bind: (p, b) => p === "audits" ? bindAudits(b) : p === "questionnaires" ? bindQuestionnaires(b) : p === "trust" ? bindTrust() : p === "vreviews" ? bindVreviews(b) : p === "monitors" ? bindMonitors(b) : null
  };
})();
