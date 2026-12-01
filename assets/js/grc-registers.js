/* LearNtime - GRC registers: risk register, exceptions and risk acceptance, ISO 27001 Statement of
   Applicability, and control testing with sampling. Everything is saved with the learner's GRC data and
   linked to the control workbench by control ID (IAM-05, MON-01 ...). */
(function () {
  "use strict";
  const A = window.App, { esc, $, $$ } = A;
  const st = () => { const S = A.state(); S.grcReg = S.grcReg || {}; const R = S.grcReg; R.risks = R.risks || []; R.exc = R.exc || []; R.soa = R.soa || {}; R.tests = R.tests || []; return R; };
  const save = () => A.save();
  const today = () => new Date().toISOString().slice(0, 10);
  const days = d => d ? Math.round((new Date(d + "T00:00:00") - new Date(today() + "T00:00:00")) / 864e5) : null;
  const ctrls = () => window.GRC_CONTROLS || [];
  const ctrl = id => ctrls().find(c => c.id === id);
  const cLinks = ids => (ids || []).map(id => { const c = ctrl(id); return c ? `<a href="#/grc/controls/${id}" title="${esc(c.title)}">${id}</a>` : `<span class="rg-bad" title="Not in the workbench">${esc(id)}?</span>`; }).join(", ") || `<span class="hint">none</span>`;
  const parseIds = t => String(t || "").toUpperCase().split(/[\s,;]+/).filter(Boolean).slice(0, 12);
  const csv = (rows, name) => { const out = rows.map(r => r.map(x => { x = String(x == null ? "" : x); return /[",\n]/.test(x) ? `"${x.replace(/"/g, '""')}"` : x; }).join(",")).join("\r\n");
    const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["﻿" + out], { type: "text/csv;charset=utf-8" })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
  const nextId = (list, p) => p + "-" + String(list.reduce((m, x) => Math.max(m, +(String(x.id).split("-")[1] || 0)), 0) + 1).padStart(3, "0");
  const opt = (arr, cur) => arr.map(v => Array.isArray(v) ? v : [v, v]).map(([v, t]) => `<option value="${esc(v)}" ${String(v) === String(cur) ? "selected" : ""}>${esc(t)}</option>`).join("");
  const head = (title, em, lede) => `<a class="kicker" href="#/grc">← Learn GRC · Registers</a><h1 class="h-display">${title} <em>${em}</em></h1><p class="lede">${lede}</p>`;

  /* ================= Risk register ================= */
  const BAND = s => s >= 20 ? ["Critical", "crit"] : s >= 12 ? ["High", "high"] : s >= 6 ? ["Medium", "med"] : ["Low", "low"];
  const badge = (l, i) => { const s = l * i, [t, c] = BAND(s); return `<span class="rg-score rg-${c}" title="Likelihood ${l} × impact ${i}">${s} ${t}</span>`; };
  const CATS = ["Cyber", "Privacy", "Third party", "OT and safety", "Compliance", "Operational", "People"];
  const TREAT = ["Mitigate", "Accept", "Transfer", "Avoid"];
  const RISK_EX = [
    { title: "Ransomware encrypts the SIEM and case management", cat: "Cyber", owner: "Head of SOC", l: 3, i: 5, ctl: "OPS-04 OPS-05 IAM-04", rl: 2, ri: 4, tr: "Mitigate", plan: "Quarterly restore test of SIEM and SOAR from immutable backups.", due: 60, rev: 90 },
    { title: "Leaver keeps access to a client's SIEM tenant", cat: "Cyber", owner: "IT Manager", l: 3, i: 4, ctl: "IAM-02 IAM-03", rl: 2, ri: 4, tr: "Mitigate", plan: "Automate HR-to-SSO leaver feed; daily reconciliation report.", due: 45, rev: 90 },
    { title: "CERT-In 6-hour report missed for a client incident", cat: "Compliance", owner: "Incident Manager", l: 2, i: 5, ctl: "INC-01 INC-02", rl: 1, ri: 5, tr: "Mitigate", plan: "Pre-agreed reporting templates and on-call reporter per shift.", due: 30, rev: 90 },
    { title: "OEM vendor remote session used to reach airport OT", cat: "OT and safety", owner: "OT Lead", l: 2, i: 5, ctl: "OT-02 IAM-04", rl: 2, ri: 3, tr: "Mitigate", plan: "Move all OEM access to the recorded jump host; remove direct tools.", due: 90, rev: 90 },
    { title: "Payroll vendor breach exposes employee Aadhaar and PAN", cat: "Privacy", owner: "CHRO", l: 2, i: 4, ctl: "TPR-02 TPR-03 PRV-03", rl: 2, ri: 3, tr: "Transfer", plan: "DPA with breach notice in 24 hours; cyber insurance covers notification costs.", due: 120, rev: 180 },
    { title: "Legacy SCADA at a power client can't take EDR", cat: "OT and safety", owner: "OT Lead", l: 3, i: 4, ctl: "OT-01 OT-03", rl: 3, ri: 3, tr: "Accept", plan: "Passive monitoring and network isolation until the 2027 upgrade.", due: 365, rev: 90 }
  ];
  function riskForm(r) {
    r = r || { l: 3, i: 3, rl: 2, ri: 2, tr: "Mitigate", cat: "Cyber" };
    const sc = Array.from({ length: 5 }, (_, i) => i + 1);
    return `<form class="rg-form" id="rkForm" data-id="${esc(r.id || "")}"><h2>${r.id ? "Edit " + esc(r.id) : "Add a risk"}</h2>
      <label class="wide">Risk (what could happen, and to what)<input name="title" required maxlength="140" value="${esc(r.title || "")}" placeholder="e.g. Leaver keeps access to a client's SIEM tenant"></label>
      <label>Category<select name="cat">${opt(CATS, r.cat)}</select></label>
      <label>Owner (a named person or role)<input name="owner" required maxlength="60" value="${esc(r.owner || "")}"></label>
      <fieldset><legend>Inherent risk (before controls)</legend><label>Likelihood<select name="l">${opt(sc, r.l)}</select></label><label>Impact<select name="i">${opt(sc, r.i)}</select></label></fieldset>
      <fieldset><legend>Residual risk (after controls)</legend><label>Likelihood<select name="rl">${opt(sc, r.rl)}</select></label><label>Impact<select name="ri">${opt(sc, r.ri)}</select></label></fieldset>
      <label class="wide">Controls that treat it (workbench IDs)<input name="ctl" maxlength="120" value="${esc((r.ctl || []).join(" "))}" placeholder="e.g. IAM-02 IAM-03"></label>
      <label>Treatment<select name="tr">${opt(TREAT, r.tr)}</select></label>
      <label>Action due<input type="date" name="due" value="${esc(r.due || "")}"></label>
      <label class="wide">Action plan<input name="plan" maxlength="200" value="${esc(r.plan || "")}"></label>
      <label>Next review<input type="date" name="rev" value="${esc(r.rev || "")}"></label>
      <div class="btn-row wide"><button class="btn primary small" type="submit">${r.id ? "Save changes" : "Add risk"}</button>${r.id ? `<button class="btn small" type="button" id="rkCancel">Cancel</button>` : ""}</div></form>`;
  }
  const heat = (list, kL, kI, title) => {
    const cell = (l, i) => list.filter(r => r[kL] === l && r[kI] === i).length;
    return `<figure class="rg-heat"><figcaption>${title}</figcaption><div class="rg-grid" role="table" aria-label="${title}: likelihood by impact">
      ${[5, 4, 3, 2, 1].map(l => `<div role="row" class="rg-row"><span class="rg-ax" role="rowheader">${l}</span>${[1, 2, 3, 4, 5].map(i => { const n = cell(l, i), [, c] = BAND(l * i);
        return `<span role="cell" class="rg-cell rg-${c}" aria-label="Likelihood ${l}, impact ${i}: ${n} risk${n === 1 ? "" : "s"}">${n || ""}</span>`; }).join("")}</div>`).join("")}
      <div class="rg-row rg-foot"><span></span>${[1, 2, 3, 4, 5].map(i => `<span class="rg-ax">${i}</span>`).join("")}</div></div><small>Likelihood (up) × impact (across)</small></figure>`;
  };
  let rkEdit = null;
  function risks() {
    const R = st(), L = R.risks, over = L.filter(r => r.rev && days(r.rev) < 0).length, highRes = L.filter(r => r.rl * r.ri >= 12).length;
    const acceptGap = L.filter(r => r.tr === "Accept" && !R.exc.some(e => e.risk === r.id));
    return `<div class="page grc-reg">${head("Risk", "register", "What could go wrong, who owns it, how bad it is before and after controls, and what you're doing about it. Every risk links to the workbench controls that treat it.")}
      <section class="rg-kpis"><div><b>${L.length}</b><span>risks</span></div><div><b class="${highRes ? "bad" : ""}">${highRes}</b><span>high or critical after controls</span></div><div><b class="${over ? "bad" : ""}">${over}</b><span>reviews overdue</span></div><div><b class="${acceptGap.length ? "bad" : ""}">${acceptGap.length}</b><span>accepted without a signed acceptance</span></div></section>
      ${acceptGap.length ? `<p class="df-alert">${acceptGap.map(r => esc(r.id)).join(", ")} ${acceptGap.length === 1 ? "is" : "are"} marked Accept but ${acceptGap.length === 1 ? "has" : "have"} no record in the <a href="#/grc/exceptions">exceptions and risk acceptance register</a>. An auditor will ask who accepted it, when, and until when. <button class="btn small" type="button" data-rkacc="${esc(acceptGap[0].id)}">Create the acceptance for ${esc(acceptGap[0].id)}</button></p>` : ""}
      ${L.length ? `<div class="rg-heats">${heat(L, "l", "i", "Inherent")}${heat(L, "rl", "ri", "Residual")}</div>` : ""}
      ${rkEdit === null ? `<details class="card rg-add" ${L.length ? "" : "open"}><summary>Add a risk</summary>${riskForm()}</details>` : `<div class="card">${riskForm(L.find(r => r.id === rkEdit))}</div>`}
      <div class="btn-row">${L.length ? `<button class="btn small" id="rkCsv">Download CSV</button>` : ""}<button class="btn small" id="rkEx">${L.length ? "Add" : "Load"} six GRAMAX-style examples</button></div>
      ${L.length ? `<div class="tbl-wrap"><table class="tbl rg-tbl"><thead><tr><th>ID</th><th>Risk</th><th>Owner</th><th>Inherent</th><th>Residual</th><th>Treatment</th><th>Controls</th><th>Review</th><th><span class="sr-only">Actions</span></th></tr></thead><tbody>
        ${L.map(r => { const d = days(r.rev); return `<tr><td class="mono">${esc(r.id)}</td><td><b>${esc(r.title)}</b><small>${esc(r.cat)}${r.plan ? " · " + esc(r.plan) : ""}</small></td><td>${esc(r.owner)}</td><td>${badge(r.l, r.i)}</td><td>${badge(r.rl, r.ri)}</td><td>${esc(r.tr)}</td><td>${cLinks(r.ctl)}</td>
          <td class="${d !== null && d < 0 ? "rg-bad" : ""}">${r.rev ? esc(r.rev) + (d < 0 ? " (overdue)" : "") : "-"}</td><td class="rg-act"><button class="btn small" data-rked="${esc(r.id)}">Edit</button><button class="btn small" data-rkdel="${esc(r.id)}" aria-label="Delete ${esc(r.id)}">×</button></td></tr>`; }).join("")}</tbody></table></div>` : ""}
      <p class="hint">Scores are likelihood × impact on 1 to 5 scales: 1 to 5 Low, 6 to 11 Medium, 12 to 19 High, 20 to 25 Critical. ISO 27001 clause 6.1.2 asks for a repeatable method like this; RSK-01 in the <a href="#/grc/controls/RSK-01">workbench</a> is the control that runs it.</p></div>`;
  }
  function bindRisks() {
    const R = st(), rr = () => A.rerender();
    const f = $("#rkForm"); if (f) f.addEventListener("submit", e => { e.preventDefault(); const d = new FormData(f), id = f.dataset.id;
      const rec = { title: String(d.get("title")).trim(), cat: d.get("cat"), owner: String(d.get("owner")).trim(), l: +d.get("l"), i: +d.get("i"), rl: +d.get("rl"), ri: +d.get("ri"), ctl: parseIds(d.get("ctl")), tr: d.get("tr"), due: d.get("due"), plan: String(d.get("plan") || "").trim(), rev: d.get("rev") };
      if (rec.rl * rec.ri > rec.l * rec.i) { A.toast("Residual risk can't be higher than inherent risk. Check the scores."); return; }
      const bad = rec.ctl.filter(x => !ctrl(x)); if (bad.length) A.toast(`Not in the workbench: ${bad.join(", ")}. Saved anyway; check the IDs.`);
      if (id) Object.assign(R.risks.find(r => r.id === id), rec); else R.risks.push(Object.assign({ id: nextId(R.risks, "R") }, rec));
      rkEdit = null; save(); rr(); });
    const c = $("#rkCancel"); if (c) c.addEventListener("click", () => { rkEdit = null; rr(); });
    $$("[data-rked]").forEach(b => b.addEventListener("click", () => { rkEdit = b.dataset.rked; rr(); scrollTo(0, 0); }));
    $$("[data-rkdel]").forEach(b => b.addEventListener("click", () => { if (!confirm(`Delete ${b.dataset.rkdel}?`)) return; R.risks = R.risks.filter(r => r.id !== b.dataset.rkdel); save(); rr(); }));
    $$("[data-rkacc]").forEach(b => b.addEventListener("click", () => { const r = R.risks.find(x => x.id === b.dataset.rkacc); excDraft = { risk: r.id, what: r.ctl.join(" ") || r.title, reason: r.plan || "", owner: r.owner }; location.hash = "#/grc/exceptions"; }));
    const ex = $("#rkEx"); if (ex) ex.addEventListener("click", () => { const add = n => { const d = new Date(); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
      RISK_EX.forEach(x => R.risks.push(Object.assign({ id: nextId(R.risks, "R") }, x, { ctl: parseIds(x.ctl), due: add(x.due), rev: add(x.rev) }))); save(); rr(); });
    const cs = $("#rkCsv"); if (cs) cs.addEventListener("click", () => csv([["ID", "Risk", "Category", "Owner", "Likelihood", "Impact", "Inherent score", "Residual likelihood", "Residual impact", "Residual score", "Residual band", "Treatment", "Controls", "Action plan", "Action due", "Next review"]]
      .concat(R.risks.map(r => [r.id, r.title, r.cat, r.owner, r.l, r.i, r.l * r.i, r.rl, r.ri, r.rl * r.ri, BAND(r.rl * r.ri)[0], r.tr, r.ctl.join(" "), r.plan, r.due, r.rev])), "risk-register.csv"));
  }

  /* ================= Exceptions and risk acceptance ================= */
  let excDraft = null;
  const excState = e => { const d = days(e.exp); return d === null ? ["No expiry", "bad"] : d < 0 ? ["Expired", "bad"] : d <= 30 ? [`Expires in ${d} day${d === 1 ? "" : "s"}`, "warn"] : ["Active", "ok"]; };
  function exceptions() {
    const R = st(), L = R.exc, dr = excDraft || {};
    const exp = L.filter(e => excState(e)[1] !== "ok").length;
    return `<div class="page grc-reg">${head("Exceptions and", "risk acceptance", "When a policy or control can't be met, record who asked, why, what compensates, who accepted the risk and until when. Every exception must expire.")}
      <section class="rg-kpis"><div><b>${L.length}</b><span>exceptions</span></div><div><b class="${exp ? "bad" : ""}">${exp}</b><span>expired, expiring or without an end date</span></div><div><b>${L.filter(e => e.approver && e.owner && e.approver.trim().toLowerCase() === e.owner.trim().toLowerCase()).length}</b><span>approved by the requester (not allowed)</span></div></section>
      <details class="card rg-add" ${L.length && !excDraft ? "" : "open"}><summary>Record an exception or acceptance</summary>
      <form class="rg-form" id="exForm"><h2>New exception</h2>
        <label class="wide">What can't be met (policy, control ID or requirement)<input name="what" required maxlength="140" value="${esc(dr.what || "")}" placeholder="e.g. OPS-04 EDR on legacy SCADA hosts"></label>
        <label class="wide">Why<input name="reason" required maxlength="200" value="${esc(dr.reason || "")}" placeholder="e.g. Vendor doesn't support agents until the 2027 upgrade"></label>
        <label class="wide">Compensating controls<input name="comp" maxlength="200" placeholder="e.g. Passive OT monitoring, host firewall, no internet route"></label>
        <label>Linked risk<select name="risk"><option value="">None</option>${opt(R.risks.map(r => [r.id, r.id + " " + r.title.slice(0, 50)]), dr.risk)}</select></label>
        <label>Requested by (risk owner)<input name="owner" required maxlength="60" value="${esc(dr.owner || "")}"></label>
        <label>Accepted by (must be someone else, with authority)<input name="approver" required maxlength="60"></label>
        <label>Accepted on<input type="date" name="on" value="${today()}"></label>
        <label>Expires (12 months at most)<input type="date" name="exp" required></label>
        <div class="btn-row wide"><button class="btn primary small" type="submit">Save</button></div></form></details>
      ${L.length ? `<div class="btn-row"><button class="btn small" id="exCsv">Download CSV</button></div><div class="tbl-wrap"><table class="tbl rg-tbl"><thead><tr><th>ID</th><th>What and why</th><th>Compensating</th><th>Risk</th><th>Owner</th><th>Accepted by</th><th>Status</th><th><span class="sr-only">Actions</span></th></tr></thead><tbody>
        ${L.map(e => { const [s, c] = excState(e), sod = e.approver.trim().toLowerCase() === e.owner.trim().toLowerCase();
          return `<tr><td class="mono">${esc(e.id)}</td><td><b>${esc(e.what)}</b><small>${esc(e.reason)}</small></td><td>${esc(e.comp || "-")}</td><td>${e.risk ? `<a href="#/grc/risks">${esc(e.risk)}</a>` : "-"}</td><td>${esc(e.owner)}</td>
            <td class="${sod ? "rg-bad" : ""}">${esc(e.approver)}${sod ? " (same person)" : ""}<small>${esc(e.on || "")}</small></td><td><span class="rg-st rg-${c}">${esc(s)}</span><small>${esc(e.exp || "")}</small></td>
            <td class="rg-act"><button class="btn small" data-exren="${esc(e.id)}">Renew 6 months</button><button class="btn small" data-exdel="${esc(e.id)}" aria-label="Delete ${esc(e.id)}">×</button></td></tr>`; }).join("")}</tbody></table></div>` : `<p class="hint">No exceptions yet.</p>`}
      <p class="hint">RSK-03 in the <a href="#/grc/controls/RSK-03">workbench</a> is the control behind this register: reviewed quarterly, nothing open-ended, and the person who accepts the risk is never the person who asked.</p></div>`;
  }
  function bindExceptions() {
    const R = st(), rr = () => A.rerender();
    const f = $("#exForm"); if (f) f.addEventListener("submit", e => { e.preventDefault(); const d = new FormData(f);
      const rec = { what: String(d.get("what")).trim(), reason: String(d.get("reason")).trim(), comp: String(d.get("comp") || "").trim(), risk: d.get("risk"), owner: String(d.get("owner")).trim(), approver: String(d.get("approver")).trim(), on: d.get("on"), exp: d.get("exp") };
      if (rec.approver.toLowerCase() === rec.owner.toLowerCase()) { A.toast("The person accepting the risk must not be the person asking for the exception."); return; }
      const span = rec.on && rec.exp ? (new Date(rec.exp) - new Date(rec.on)) / 864e5 : 0; if (span > 366) { A.toast("Keep exceptions to 12 months at most, then review them again."); return; }
      if (span < 0) { A.toast("The expiry date is before the acceptance date."); return; }
      R.exc.push(Object.assign({ id: nextId(R.exc, "EX") }, rec)); excDraft = null; save(); rr(); });
    $$("[data-exren]").forEach(b => b.addEventListener("click", () => { const x = R.exc.find(e => e.id === b.dataset.exren), d = new Date(); d.setMonth(d.getMonth() + 6); x.exp = d.toISOString().slice(0, 10); x.on = today(); save(); A.toast(`${x.id} renewed to ${x.exp}. Record who approved the renewal.`); rr(); }));
    $$("[data-exdel]").forEach(b => b.addEventListener("click", () => { if (!confirm(`Delete ${b.dataset.exdel}?`)) return; R.exc = R.exc.filter(e => e.id !== b.dataset.exdel); save(); rr(); }));
    const cs = $("#exCsv"); if (cs) cs.addEventListener("click", () => csv([["ID", "What", "Why", "Compensating controls", "Linked risk", "Requested by", "Accepted by", "Accepted on", "Expires", "Status"]].concat(R.exc.map(e => [e.id, e.what, e.reason, e.comp, e.risk, e.owner, e.approver, e.on, e.exp, excState(e)[0]])), "exceptions-register.csv"));
  }

  /* ================= Statement of Applicability ================= */
  const SOA_ST = ["Not started", "Planned", "Partly in place", "Implemented"];
  let soaF = { theme: "", show: "all" };
  const soaBy = () => { const m = {}; ctrls().forEach(c => (c.iso || []).forEach(i => { (m[i] = m[i] || []).push(c.id); })); return m; };
  function soa() {
    const R = st(), I = window.ISO_2022 || [], by = soaBy(), row = id => R.soa[id] || { app: "yes", st: "Not started", why: "", ev: "" };
    const themes = [...new Set(I.map(x => x.theme))];
    const done = I.filter(x => row(x.id).app === "no" || row(x.id).st === "Implemented").length, excl = I.filter(x => row(x.id).app === "no"), noWhy = excl.filter(x => !row(x.id).why.trim());
    const list = I.filter(x => (!soaF.theme || x.theme === soaF.theme) && (soaF.show === "all" || (soaF.show === "gaps" && row(x.id).app === "yes" && row(x.id).st !== "Implemented") || (soaF.show === "excluded" && row(x.id).app === "no")));
    return `<div class="page grc-reg">${head("Statement of", "Applicability", "ISO 27001:2022 Annex A, all 93 controls: is each one applicable, why or why not, how far it's implemented, and which workbench controls deliver it. Certification auditors read this first.")}
      <section class="rg-kpis"><div><b>${done}/${I.length}</b><span>implemented or justified as excluded</span></div><div><b>${excl.length}</b><span>excluded</span></div><div><b class="${noWhy.length ? "bad" : ""}">${noWhy.length}</b><span>excluded with no justification</span></div></section>
      <div class="meter" style="margin:4px 0 16px"><i style="width:${Math.round(done / Math.max(1, I.length) * 100)}%"></i></div>
      <div class="filters">${[["", "All themes"]].concat(themes.map(t => [t, t])).map(([k, t]) => `<button class="chip ${soaF.theme === k ? "on" : ""}" data-sth="${esc(k)}">${esc(t)}</button>`).join("")}</div>
      <div class="filters">${[["all", "Every control"], ["gaps", "Applicable, not yet implemented"], ["excluded", "Excluded"]].map(([k, t]) => `<button class="chip ${soaF.show === k ? "on" : ""}" data-ssh="${k}">${t}</button>`).join("")}<button class="chip" id="soaCsv">Download CSV</button></div>
      <div class="tbl-wrap"><table class="tbl rg-tbl soa-tbl"><thead><tr><th>Control</th><th>Applicable</th><th>Status</th><th>Justification</th><th>Workbench</th></tr></thead><tbody>
      ${list.map(x => { const r = row(x.id); return `<tr class="${r.app === "no" && !r.why.trim() ? "rg-need" : ""}"><td><b class="mono">${esc(x.id)}</b> ${esc(x.name)}${x.new ? ` <span class="tag new">New in 2022</span>` : ""}<small>${esc(x.desc)}</small></td>
        <td><select data-sapp="${esc(x.id)}" aria-label="${esc(x.id)} applicable">${opt([["yes", "Yes"], ["no", "No"]], r.app)}</select></td>
        <td>${r.app === "no" ? `<span class="hint">Excluded</span>` : `<select data-sst="${esc(x.id)}" aria-label="${esc(x.id)} status">${opt(SOA_ST, r.st)}</select>`}</td>
        <td><input data-swhy="${esc(x.id)}" maxlength="200" value="${esc(r.why)}" aria-label="${esc(x.id)} justification" placeholder="${r.app === "no" ? "Required: why it doesn't apply" : "Why it applies (risk, law, contract)"}"></td>
        <td>${cLinks(by[x.id])}</td></tr>`; }).join("")}</tbody></table></div>
      <p class="hint">Exclusions need a reason an auditor will accept, such as "we have no software development, so 8.25 to 8.31 don't apply". Workbench links come from each control's ISO mapping.</p></div>`;
  }
  function bindSoa() {
    const R = st(), rr = () => A.rerender(), row = id => (R.soa[id] = R.soa[id] || { app: "yes", st: "Not started", why: "", ev: "" });
    $$("[data-sth]").forEach(b => b.addEventListener("click", () => { soaF.theme = b.dataset.sth; rr(); }));
    $$("[data-ssh]").forEach(b => b.addEventListener("click", () => { soaF.show = b.dataset.ssh; rr(); }));
    $$("[data-sapp]").forEach(s => s.addEventListener("change", () => { row(s.dataset.sapp).app = s.value; save(); rr(); }));
    $$("[data-sst]").forEach(s => s.addEventListener("change", () => { row(s.dataset.sst).st = s.value; save(); }));
    $$("[data-swhy]").forEach(i => i.addEventListener("change", () => { row(i.dataset.swhy).why = i.value.trim(); save(); }));
    const cs = $("#soaCsv"); if (cs) cs.addEventListener("click", () => { const by = soaBy(); csv([["Control", "Name", "Theme", "Applicable", "Status", "Justification", "Workbench controls"]].concat((window.ISO_2022 || []).map(x => { const r = R.soa[x.id] || { app: "yes", st: "Not started", why: "" };
      return [x.id, x.name, x.theme, r.app === "no" ? "No" : "Yes", r.app === "no" ? "Excluded" : r.st, r.why, (by[x.id] || []).join(" ")]; })), "statement-of-applicability.csv"); });
  }

  /* ================= Control testing with sampling ================= */
  // Common audit sample sizes by how often a control runs (AICPA-style guidance used for SOC 2 and ISO audits)
  const SAMPLE = { "Annual": [1, "runs once a year: test the one occurrence"], "Half-yearly": [2, "runs twice a year: test both"], "Quarterly": [2, "runs 4 times a year: test 2"], "Monthly": [2, "runs 12 times a year: test 2 to 5"],
    "Weekly": [5, "runs about 52 times a year: test 5 to 15"], "Daily": [25, "runs about 250 to 365 times a year: test 20 to 40"], "Continuous": [25, "automated or many times a day: test 25 to 60, or test the configuration once plus change control"] };
  const sampleFor = (freq, pop) => { if (freq !== "Event-driven") return SAMPLE[freq] || [5, ""]; const p = +pop || 0;
    return p <= 0 ? [0, "happens when needed: enter how many times it happened in the period"] : p <= 4 ? [p, `happened ${p} time${p === 1 ? "" : "s"} in the period: test every one`] : p <= 52 ? [5, `happened ${p} times in the period: test 5`] : p <= 250 ? [15, `happened ${p} times in the period: test 15`] : [25, `happened ${p} times in the period: test 25`]; };
  const verdict = t => t.type === "TOD" ? (t.ex ? ["Design not adequate", "bad"] : ["Design adequate", "ok"]) : !t.n ? ["Not tested", "warn"] : t.ex === 0 ? (t.n >= t.need ? ["Operating effectively", "ok"] : ["No exceptions, but sample too small", "warn"]) : t.ex === 1 && t.n >= 25 ? ["One exception: investigate before concluding", "warn"] : ["Not operating effectively", "bad"];
  let tsSel = "";
  function testing(pre) {
    const R = st(), C = ctrls(); if (pre && ctrl(pre)) tsSel = pre; if (!tsSel && C[0]) tsSel = C[0].id;
    const c = ctrl(tsSel), mine = R.tests.filter(t => t.c === tsSel);
    return `<div class="page grc-reg">${head("Control", "testing", "Test that a control is designed right (test of design), then that it actually worked all period (test of operating effectiveness), on a sample sized to how often it runs.")}
      <label class="rg-pick">Control<select id="tsCtl">${opt(C.map(x => [x.id, x.id + " " + x.title]), tsSel)}</select></label>
      ${c ? `<div class="rg-two"><section class="card"><h2>${esc(c.id)} ${esc(c.title)}</h2><p class="sub" style="margin-top:0">${esc(c.freq)} · owner ${esc(c.owner)} · <a href="#/grc/controls/${c.id}">open in the workbench</a></p>
          <h3>Test of design</h3><p>${esc(c.tod)}</p><h3>Test of operating effectiveness</h3><p>${esc(c.toe)}</p><h3>Evidence to ask for</h3><p>${esc(c.evidence)}</p></section>
        <form class="card rg-form" id="tsForm"><h2>Record a test</h2>
          <label>Type<select name="type">${opt([["TOE", "Operating effectiveness"], ["TOD", "Design"]])}</select></label>
          <label>Period tested<input name="period" maxlength="40" placeholder="e.g. Apr 2026 to Sep 2026"></label>
          ${c.freq === "Event-driven" ? `<label>How many times it happened in the period<input type="number" min="0" name="pop" id="tsPop" value="0"></label>` : ""}
          <p class="rg-need-box wide" id="tsNeed"></p>
          <label>Items tested<input type="number" min="0" name="n" value="0"></label>
          <label>Exceptions found<input type="number" min="0" name="ex" value="0"></label>
          <label>Tested by<input name="by" maxlength="60" required></label>
          <label>Date<input type="date" name="on" value="${today()}"></label>
          <label class="wide">Sample and evidence references<input name="note" maxlength="300" placeholder="e.g. 25 leavers from HR export of 30 Sep; tickets 4412 to 4436"></label>
          <div class="btn-row wide"><button class="btn primary small" type="submit">Save result</button></div></form></div>` : `<p class="hint">The control workbench didn't load.</p>`}
      <h2 class="h-section">Results ${R.tests.length ? `<button class="btn small" id="tsCsv">Download CSV</button>` : ""}</h2>
      ${R.tests.length ? `<div class="tbl-wrap"><table class="tbl rg-tbl"><thead><tr><th>Control</th><th>Type</th><th>Period</th><th>Sample</th><th>Exceptions</th><th>Conclusion</th><th>Tester</th><th><span class="sr-only">Actions</span></th></tr></thead><tbody>
        ${R.tests.slice().reverse().map(t => { const [v, k] = verdict(t); return `<tr class="${t.c === tsSel ? "rg-cur" : ""}"><td><a href="#/grc/controls/${esc(t.c)}">${esc(t.c)}</a></td><td>${t.type === "TOD" ? "Design" : "Operating"}</td><td>${esc(t.period || "-")}</td><td>${t.type === "TOD" ? "-" : `${t.n} of ${t.need} needed`}</td><td>${t.ex}</td><td><span class="rg-st rg-${k}">${esc(v)}</span></td><td>${esc(t.by)}<small>${esc(t.on)}</small></td><td><button class="btn small" data-tsdel="${esc(t.id)}" aria-label="Delete test ${esc(t.id)}">×</button></td></tr>`; }).join("")}</tbody></table></div>` : `<p class="hint">No tests recorded yet${mine.length ? "" : ""}.</p>`}
      <p class="hint">Sample sizes follow common audit practice: the more often a control runs, the bigger the sample. A single exception in a large sample needs investigating before you call the control effective; in a small sample it means it isn't.</p></div>`;
  }
  function bindTesting() {
    const R = st(), rr = () => A.rerender(), sel = $("#tsCtl"); if (sel) sel.addEventListener("change", () => { tsSel = sel.value; location.hash = "#/grc/testing/" + sel.value; });
    const f = $("#tsForm"); if (!f) return; const c = ctrl(tsSel);
    const need = () => { const d = new FormData(f), [n, why] = sampleFor(c.freq, d.get("pop")); $("#tsNeed").innerHTML = d.get("type") === "TOD" ? "Design test: walk through one example end to end and inspect the configuration or procedure." : `<b>Sample needed: ${n}.</b> This control ${esc(why)}.`; return n; };
    need(); f.addEventListener("input", need);
    f.addEventListener("submit", e => { e.preventDefault(); const d = new FormData(f), n = +d.get("n") || 0, ex = +d.get("ex") || 0;
      if (ex > n) { A.toast("Exceptions can't be more than the items tested."); return; }
      R.tests.push({ id: nextId(R.tests, "T"), c: tsSel, type: d.get("type"), period: String(d.get("period") || "").trim(), n, ex, need: need(), by: String(d.get("by")).trim(), on: d.get("on"), note: String(d.get("note") || "").trim() });
      save(); A.toast("Test saved"); rr(); });
    $$("[data-tsdel]").forEach(b => b.addEventListener("click", () => { R.tests = R.tests.filter(t => t.id !== b.dataset.tsdel); save(); rr(); }));
    const cs = $("#tsCsv"); if (cs) cs.addEventListener("click", () => csv([["ID", "Control", "Type", "Period", "Sample tested", "Sample needed", "Exceptions", "Conclusion", "Tested by", "Date", "Evidence"]].concat(R.tests.map(t => [t.id, t.c, t.type === "TOD" ? "Design" : "Operating effectiveness", t.period, t.n, t.need, t.ex, verdict(t)[0], t.by, t.on, t.note])), "control-tests.csv"));
  }

  window.GRC_REGISTERS = {
    view: (page, b) => page === "risks" ? risks() : page === "exceptions" ? exceptions() : page === "soa" ? soa() : testing(b),
    bind: page => page === "risks" ? bindRisks() : page === "exceptions" ? bindExceptions() : page === "soa" ? bindSoa() : bindTesting()
  };
})();
