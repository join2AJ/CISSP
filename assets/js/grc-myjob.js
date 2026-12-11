/* LearNtime - My job: a private page for the learner's own offer letter.
   Nothing personal is stored in this file. The learner loads their offer letter PDF; it is read in the
   browser with PDF.js, the key terms are pulled out and saved only to their own account (S.grcJob).
   They can correct any field, keep the PDF in their private shelf, or remove everything. */
(function () {
  "use strict";
  const A = window.App, { esc, $, $$ } = A;
  const db = window.DB;
  const st = () => A.state().grcJob || null;
  const save = j => { A.state().grcJob = j; A.save(); };
  let pdfjs = null, busy = "";
  const loadPdf = async () => { if (!pdfjs) { pdfjs = await import(new URL("assets/vendor/pdfjs/pdf.min.mjs", location.href).href); pdfjs.GlobalWorkerOptions.workerSrc = new URL("assets/vendor/pdfjs/pdf.worker.min.mjs", location.href).href; } return pdfjs; };
  const num = s => { const n = parseFloat(String(s || "").replace(/[^\d.]/g, "")); return isFinite(n) ? n : 0; };
  const inr = n => "₹" + Math.round(n).toLocaleString("en-IN");
  const COMP = [["basic", "Basic"], ["hra", "HRA"], ["other", "Other allowance"], ["gross", "Total gross"], ["pf", "Employer PF"], ["medical", "Medical insurance"], ["bonus", "Annual bonus (variable)"]];

  // pull the key terms out of the letter's text
  function parse(t) {
    const g = (re, i = 1) => { const m = t.match(re); return m ? m[i].replace(/\s+/g, " ").trim() : ""; };
    const row = name => { const m = t.match(new RegExp(name + "\\s+([\\d,]+(?:\\.\\d+)?)\\s+([\\d,]+(?:\\.\\d+)?)", "i")); return m ? num(m[2]) : 0; };
    const words = { one: 1, two: 2, three: 3, four: 4, six: 6, twelve: 12 };
    const months = s => { const m = String(s).match(/(\d+)|\b(one|two|three|four|six|twelve)\b/i); return m ? (m[1] ? +m[1] : words[m[2].toLowerCase()]) : 0; };
    const j = {
      company: g(/offer to join\s+(.+?)\s*\(/i) || g(/For\s+(.+?Limited)/i),
      role: g(/designation shall be\s+(.+?)\./i) || g(/as\s+(.+?)\s+at the Job Role Level/i),
      level: g(/Job Role Level\s*(?:at \w+ shall be\s*)?[“"]?([A-Z0-9]{1,4})[”"]?/),
      letterDate: g(/Date:\s*([A-Z][a-z]+ \d{1,2}, \d{4})/),
      joining: g(/Joining Date shall be:\s*([A-Z][a-z]+ \d{1,2}, \d{4})/i),
      place: g(/based at\s+(.+?)\.\s/i),
      probation: months(g(/(\w+)[- ]month probation/i)) || 6,
      notice: months(g(/Notice period of\s+([^.]+?)\s+will/i)),
      nonSolicit: g(/for\s+(\d+)\s+year after your exit/i),
      joiningBonus: num(g(/joining bonus of\s+([\d,]+)/i)),
      clawback: months(g(/leave the company within\s+(\d+)\s+months/i)),
      outside: /moonlighting|secondary employment|freelancing/i.test(t),
      ip: /Inventions/i.test(t), nda: /NON-DISCLOSURE|Confidential Information/i.test(t), garden: /garden leave/i.test(t),
      transfer: /right to transfer/i.test(t), shifts: /different shifts/i.test(t), bgv: /background (screening|check)/i.test(t),
      checks: {}
    };
    COMP.forEach(([k, n]) => { j[k] = row({ basic: "BASIC", hra: "HRA", other: "OTHER ALLOWANCE", gross: "TOTAL GROSS", pf: "EMPLOYER PF", medical: "ANNUAL MEDICAL INSURANCE", bonus: "ANNUAL BONUS" }[k]); });
    if (!j.gross) j.gross = j.basic + j.hra + j.other;
    return j;
  }

  // new tax regime (Budget 2025 slabs, standard deduction ₹75,000, 4% cess); an estimate only
  function tax(income) {
    const ti = Math.max(0, income - 75000); if (ti <= 1200000) return 0;
    const slabs = [[400000, 0], [800000, .05], [1200000, .10], [1600000, .15], [2000000, .20], [2400000, .25], [Infinity, .30]];
    let prev = 0, t = 0; for (const [cap, r] of slabs) { if (ti > prev) t += (Math.min(ti, cap) - prev) * r; prev = cap; }
    return t * 1.04;
  }
  const addMonths = (s, m) => { const d = new Date(s); if (isNaN(d)) return null; d.setMonth(d.getMonth() + m); return d; };
  const fmt = d => d ? d.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" }) : "-";
  const daysTo = d => d ? Math.ceil((d - new Date()) / 864e5) : null;

  const CLAUSES = [
    ["bgv", "Background check", "The offer depends on background verification. Anything you declared (education, past jobs, dates, salary) will be checked.", "Make sure dates and titles on your CV match your relieving and experience letters exactly."],
    ["probation", "Probation", "For the first months either side can end the job on short notice (often two weeks). If the company doesn't extend it in writing, you're confirmed automatically.", "Agree clear goals for probation in week one; ask for a mid-probation check-in."],
    ["notice", "Notice period", "Once confirmed, both sides must give this much notice. The company decides whether you can buy it out or use leave against it.", "Plan exits around it, and note it affects future offers: recruiters will ask."],
    ["joiningBonus", "Joining bonus and lock-in", "Paid with the first salary, but refundable in full if you leave within the lock-in period; it can be deducted from final dues.", "Treat it as earned only after the lock-in ends."],
    ["bonus", "Variable pay", "Linked to company and individual performance, not guaranteed, paid only if you're on the rolls when it's paid out, and the scheme can change.", "Ask HR how targets are set, when it's paid, and the last two years' payout percentages."],
    ["nda", "Confidentiality and NDA", "You can't share non-public information about the company, its clients or vendors, during or after employment. Third parties' secrets (including past employers') are off limits too.", "As GRC Manager you'll handle client and audit data: follow classification rules strictly, and don't take any of it to future roles."],
    ["ip", "Inventions and IP", "Work you create that relates to the business, comes from your job, or uses company resources belongs to the company. Things made entirely on your own time without company resources stay yours.", "Keep personal projects (like this site or a channel) on your own devices and time, with no company information."],
    ["outside", "Outside work", "No competing business, and no secondary job, freelancing, consulting or moonlighting in cybersecurity without the company's written consent.", "This covers freelance ISO 27001 consulting or audits (such as the PPLIO contract) and could cover paid training or content. If you want any of it, ask for written consent before joining, or decline it."],
    ["nonSolicit", "Non-solicitation", "While employed and for the stated period after leaving, you can't recruit or encourage the company's employees or contractors to leave.", "Applies even if you later run a team elsewhere."],
    ["garden", "Garden leave", "Senior managers (usually Vice President and above) may be kept on paid leave during notice.", "Usually not relevant at Manager level."],
    ["transfer", "Transfers, shifts and client sites", "You can be moved between offices, asked to work shifts, or deployed at client locations, with travel costs paid outside Delhi NCR as per policy.", "Ask how often GRC staff work at client sites or in shifts."]
  ];
  const CHECKLIST = [
    ["accept", "Reply to the offer email to accept (by the date given, if any)"],
    ["resign", "Resign at your current job and agree your last working day"],
    ["letters", "Collect offer, relieving and experience letters from your last 3 employers"],
    ["ids", "Self-attested copies of PAN and Aadhaar"],
    ["marks", "Self-attested copies of all education marksheets"],
    ["photos", "Two passport photos of yourself, and separately of any dependents"],
    ["print", "Print the offer letter and sign every page"],
    ["uan", "Keep your PF UAN and bank details ready for payroll and nominations"],
    ["consent", "Decide on any outside work (consulting, freelance audits, paid content) and ask for written consent before joining"],
    ["plan", "Prepare your first 90 days: read the role breakdown and pick 3 early wins"]
  ];

  function view() {
    const j = st();
    if (!j) return `<div class="page-narrow grc-myjob"><a class="kicker" href="#/grc">← Learn GRC · You</a>
      <h1 class="h-display">My <em>job</em></h1>
      <p class="lede">Load your offer letter to see its terms in plain words: your pay and what reaches your bank each month, the key dates, what each clause means for you, and a checklist for joining.</p>
      <section class="card mj-load"><h2>Load your offer letter</h2>
        <p>Pick the PDF. It's read on this device; only the summary is saved, to your own account. Nothing is shared or published.</p>
        <label class="btn primary" for="mjFile">Choose the PDF</label><input id="mjFile" type="file" accept="application/pdf" class="sr-only">
        ${busy ? `<p class="up-busy" role="status">${esc(busy)}</p>` : ""}
        <p class="hint">Works with most Indian offer letters that list salary components in a table. You can correct anything it misses.</p></section></div>`;
    const ctc = j.gross + j.pf + j.medical + j.bonus, fixed = ctc - j.bonus, empPf = j.pf || Math.min(j.basic, 180000) * .12;
    const yearTax = tax(j.gross + j.bonus), inhand = (j.gross - empPf - tax(j.gross)) / 12;
    const join = new Date(j.joining), probEnd = addMonths(j.joining, j.probation || 6), lockEnd = addMonths(j.joining, (j.clawback || 12) + 1), d = daysTo(join);
    const ck = j.checks || {}, done = CHECKLIST.filter(c => ck[c[0]]).length;
    const present = c => ({ bgv: j.bgv, probation: !!j.probation, notice: !!j.notice, joiningBonus: !!j.joiningBonus, bonus: !!j.bonus, nda: j.nda, ip: j.ip, outside: j.outside, nonSolicit: !!j.nonSolicit, garden: j.garden, transfer: j.transfer || j.shifts })[c];
    const detail = c => ({ probation: `${j.probation} months, until about ${fmt(probEnd)}`, notice: `${j.notice} months`, joiningBonus: `${inr(j.joiningBonus)}, refundable if you leave within ${j.clawback || 12} months (until about ${fmt(lockEnd)})`, bonus: `up to ${inr(j.bonus)} a year`, nonSolicit: `${j.nonSolicit} year after you leave` })[c] || "";
    return `<div class="page grc-myjob"><a class="kicker" href="#/grc">← Learn GRC · You</a>
      <h1 class="h-display">My <em>job</em></h1>
      <p class="lede">${esc(j.role || "Your role")}${j.company ? ` at ${esc(j.company.replace(/\.$/, ""))}` : ""}. Private to you: saved only in your account.</p>
      <section class="mj-hero card"><div><span class="kicker">Joining</span><b>${fmt(isNaN(join) ? null : join)}</b><small>${d === null ? "" : d > 0 ? `in ${d} day${d === 1 ? "" : "s"}` : d === 0 ? "today" : `${-d} days ago`}</small></div>
        <div><span class="kicker">Level</span><b>${esc(j.level || "-")}</b><small>${esc(j.place || "")}</small></div>
        <div><span class="kicker">Probation ends</span><b>${fmt(probEnd)}</b><small>${j.probation} months</small></div>
        <div><span class="kicker">Notice period</span><b>${j.notice || "-"} months</b><small>after confirmation</small></div></section>

      <h2 class="h-section">Pay</h2>
      <div class="mj-pay"><div class="tbl-wrap"><table class="tbl"><thead><tr><th scope="col">Component</th><th scope="col">Monthly</th><th scope="col">Annual</th></tr></thead><tbody>
        ${COMP.map(([k, n]) => `<tr class="${k === "gross" ? "mj-sum" : ""}"><th scope="row">${n}</th><td>${inr(j[k] / 12)}</td><td>${inr(j[k])}</td></tr>`).join("")}
        <tr class="mj-sum"><th scope="row">Total CTC</th><td>${inr(ctc / 12)}</td><td>${inr(ctc)}</td></tr></tbody></table></div>
        <div class="mj-cards">
          <div class="card"><span class="kicker">Fixed pay (CTC without bonus)</span><b>${inr(fixed)}</b><small>${Math.round(j.bonus / Math.max(1, ctc) * 100)}% of CTC is variable</small></div>
          <div class="card"><span class="kicker">Estimated in-hand per month</span><b>${inr(inhand)}</b><small>Gross minus your PF (${inr(empPf / 12)}) and income tax (about ${inr(tax(j.gross) / 12)})</small></div>
          ${j.joiningBonus ? `<div class="card"><span class="kicker">Joining bonus</span><b>${inr(j.joiningBonus)}</b><small>With the first salary; refundable until about ${fmt(lockEnd)}</small></div>` : ""}
          <div class="card"><span class="kicker">Income tax for a full year</span><b>${inr(yearTax)}</b><small>Including the variable bonus if paid</small></div></div></div>
      <p class="hint">Tax is an estimate under the new regime (Budget 2025 slabs, ₹75,000 standard deduction, 4% cess), without other income or deductions. Delhi has no professional tax. Your first payslip is the real figure. Gratuity (after 5 years) and group insurance are on top of CTC.</p>

      <h2 class="h-section">What the clauses mean for you</h2>
      <div class="mj-clauses">${CLAUSES.filter(c => present(c[0])).map(([k, t, what, you]) => `<article class="card mj-cl ${k === "outside" ? "mj-flag" : ""}"><h3>${esc(t)}${detail(k) ? `<small>${esc(detail(k))}</small>` : ""}</h3><p>${esc(what)}</p><p class="mj-you"><b>For you:</b> ${esc(you)}</p></article>`).join("")}</div>

      <h2 class="h-section">Before you join <small class="mj-n">${done} of ${CHECKLIST.length}</small></h2>
      <ul class="mj-check">${CHECKLIST.map(([k, t]) => `<li><label><input type="checkbox" data-mjc="${k}" ${ck[k] ? "checked" : ""}> ${esc(t)}</label></li>`).join("")}</ul>
      <p class="hint">Your first 90 days: <a href="#/grc/role">the job, line by line</a> · <a href="#/grc/structure">getting certified and whose job it is</a> · <a href="#/grc/skills">skills employers ask for</a>.</p>

      <details class="card mj-edit"><summary>Correct the details</summary>
        <form id="mjForm" class="rg-form">
          ${[["company", "Company"], ["role", "Role"], ["level", "Level"], ["place", "Based at"], ["joining", "Joining date (e.g. January 11, 2027)"], ["letterDate", "Letter date"]].map(([k, l]) => `<label>${l}<input name="${k}" value="${esc(j[k] || "")}"></label>`).join("")}
          ${[["probation", "Probation (months)"], ["notice", "Notice (months)"], ["clawback", "Joining bonus lock-in (months)"], ["joiningBonus", "Joining bonus (₹)"], ["nonSolicit", "Non-solicitation (years)"]].map(([k, l]) => `<label>${l}<input type="number" min="0" name="${k}" value="${esc(j[k] || 0)}"></label>`).join("")}
          ${COMP.map(([k, n]) => `<label>${n} (annual ₹)<input type="number" min="0" name="${k}" value="${Math.round(j[k] || 0)}"></label>`).join("")}
          <div class="btn-row wide"><button class="btn primary small" type="submit">Save</button></div></form></details>
      <div class="btn-row mj-actions">${db && db.mode === "cloud" && db.user ? `<label class="btn small" for="mjShelf">Keep the PDF in My shelf (private)</label><input id="mjShelf" type="file" accept="application/pdf" class="sr-only">` : ""}
        <label class="btn small" for="mjFile">Load a different letter</label><input id="mjFile" type="file" accept="application/pdf" class="sr-only">
        <button class="btn small" id="mjDel">Remove my offer details</button></div>
      ${busy ? `<p class="up-busy" role="status">${esc(busy)}</p>` : ""}
    </div>`;
  }

  async function read(file) {
    busy = "Reading the letter…"; A.rerender();
    try {
      const { getDocument } = await loadPdf();
      const doc = await getDocument({ data: new Uint8Array(await file.arrayBuffer()), isEvalSupported: false }).promise;
      let text = ""; for (let i = 1; i <= doc.numPages; i++) { const c = await (await doc.getPage(i)).getTextContent(); text += " " + c.items.map(x => x.str).join(" "); }
      const j = parse(text.replace(/\s+/g, " "));
      if (!j.gross && !j.joining && !j.role) { busy = ""; A.toast("Couldn't find offer details in this PDF. You can enter them by hand after loading."); }
      const old = st(); j.checks = (old && old.checks) || {}; save(j); busy = ""; A.toast("Offer details saved to your account");
    } catch (e) { busy = ""; A.toast("Couldn't read this PDF. If it's a scan, enter the details by hand."); }
    A.rerender();
  }
  function bind() {
    const f = $("#mjFile"); if (f) f.addEventListener("change", () => { if (f.files[0]) read(f.files[0]); });
    const sh = $("#mjShelf"); if (sh) sh.addEventListener("change", async () => { const file = sh.files[0]; if (!file) return;
      try { await db.addResource({ title: "Offer letter: " + (st().company || "") + " " + (st().role || ""), kind: "file", domain: "grc", note: "Private: personal offer letter" }, file); A.toast("Saved privately to My shelf"); } catch (e) { A.toast("Couldn't save to My shelf. Check you're signed in."); } });
    $$("[data-mjc]").forEach(c => c.addEventListener("change", () => { const j = st(); j.checks = j.checks || {}; j.checks[c.dataset.mjc] = c.checked; save(j); const n = $(".mj-n"); if (n) n.textContent = `${Object.values(j.checks).filter(Boolean).length} of ${CHECKLIST.length}`; }));
    const fm = $("#mjForm"); if (fm) fm.addEventListener("submit", e => { e.preventDefault(); const d = new FormData(fm), j = st();
      ["company", "role", "level", "place", "joining", "letterDate"].forEach(k => { j[k] = String(d.get(k) || "").trim(); });
      ["probation", "notice", "clawback", "joiningBonus", "nonSolicit"].concat(COMP.map(c => c[0])).forEach(k => { j[k] = num(d.get(k)); });
      save(j); A.toast("Saved"); A.rerender(); });
    const del = $("#mjDel"); if (del) del.addEventListener("click", () => { if (!confirm("Remove your offer details from your account? Anything kept in My shelf stays there.")) return; delete A.state().grcJob; A.save(); A.rerender(); });
  }
  window.GRC_MYJOB = { view, bind };
})();
