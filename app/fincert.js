// MIT Sloan Finance Certificate (2026-2027 requirements sheet, last updated 8/20/2026).
// A certificate sits on top of the degree: its courses still count toward the MBA (one category
// each), so it is evaluated separately, straight from the course numbers in the plan.
//
//   FinCert.tagOf(number)             what a course is for the certificate (or null)
//   FinCert.evaluate(items, settings) {core, electives, met, unassigned}
//   settings: {on, waived401, subs: [numbers approved as substitutions]}
const FinCert = (() => {
  const SOURCE = "MIT Sloan Finance Certificate requirements, 2026-2027 (last updated 8/20/2026)";
  const ELECTIVE_UNITS = 39, MIN_A = 2;
  const NOT_OFFERED = "Not offered AY26-27 (per the certificate sheet)";

  // Each entry: numbers that count as the same slot (an "OR" pair, or cross-listed numbers).
  const CORE = [
    { id: "401", label: "15.401 Managerial Finance", nums: ["15.401"], waivable: true },
    { id: "402", label: "15.402 Corporate Finance or 15.434 Advanced Corporate Finance", nums: ["15.402"], alt: ["15.434"] },
    { id: "403", label: "15.403 Introduction to the Practice of Finance", nums: ["15.403"] },
  ];
  const A = [
    { nums: ["15.431"], title: "Entrepreneurial Finance and Venture Capital" },
    { nums: ["15.433"], title: "Financial Markets" },
    { nums: ["15.434"], title: "Advanced Corporate Finance" },
    { nums: ["15.437"], title: "Options and Futures Markets" },
    { nums: ["15.438"], title: "Fixed Income Securities and Derivatives" },
    { nums: ["15.439"], title: "Quantitative Investment Management" },
    { nums: ["15.445"], title: "Mergers, Acquisitions, and Private Equity" },
    { nums: ["15.450", "15.457"], title: "Analytics of Finance OR Advanced Analytics of Finance" },
    { nums: ["15.456"], title: "Financial Engineering" },
    { nums: ["15.466"], title: "Functional and Strategic Finance", note: NOT_OFFERED },
    { nums: ["15.467"], title: "Asset Management, Lifecycle Investing, and Retirement Finance", note: NOT_OFFERED },
    { nums: ["15.481", "6.9350"], title: "Financial Market Dynamics and Human Behavior", note: NOT_OFFERED },
    { nums: ["15.482"], title: "Healthcare Finance" },
    { nums: ["15.483"], title: "Consumer Finance and FinTech" },
  ];
  const B = [
    { nums: ["15.060"], title: "Data, Models, and Decisions" },
    { nums: ["15.071", "15.072"], title: "The AI Edge OR Advanced Analytics Edge" },
    { nums: ["15.216"], title: "Central Banks, Monetary Policy and Global Financial Markets" },
    { nums: ["15.226"], title: "Modern Business in Southeast Asia: ASEAN Lab", al: true },
    { nums: ["15.248"], title: "MENA Lab", al: true },
    { nums: ["15.363", "HST.971"], title: "Strategic Decision Making in Life Science Ventures" },
    { nums: ["15.382"], title: "Managing Innovation in Financial Institutions" },
    { nums: ["15.389"], title: "Global Entrepreneurship Lab", al: true },
    { nums: ["15.426", "11.431"], title: "Real Estate Finance and Investment" },
    { nums: ["15.429", "11.353"], title: "Securitization of Mortgages and Other Assets" },
    { nums: ["15.446"], title: "Public versus Private Capital Markets" },
    { nums: ["15.447"], title: "International Capital Markets", note: NOT_OFFERED },
    { nums: ["15.451"], title: "Investment Management Lab", al: true },
    { nums: ["15.452"], title: "Corporate Finance/Investment Banking/Private Equity Lab", al: true },
    { nums: ["15.453"], title: "Finance Lab", al: true },
    { nums: ["15.458"], title: "Financial Data Science and Computing" },
    { nums: ["15.465"], title: "Alphanomics: A New Approach to Security Analysis" },
    { nums: ["15.480", "7.546", "20.586"], title: "Science and Business of Biotechnology" },
    { nums: ["15.492"], title: "Blockchain, Crypto Finance, and Money" },
    { nums: ["15.497"], title: "FinTech Ventures" },
    { nums: ["15.499"], title: "POF: Climate and Social Impact Investing" },
    { nums: ["15.518"], title: "Taxes and Business Strategy" },
    { nums: ["15.521"], title: "Accounting Information for Decision Makers" },
    { nums: ["15.535"], title: "Business Analysis Using Financial Statements" },
    { nums: ["15.S03"], title: "SSIM: AI and Money", topic: true },
    { nums: ["15.S07"], title: "SSIM: Private Equity and Hedge Fund Long-Term Investing", topic: true },
    { nums: ["15.S08"], title: "POF: NLP and Large Language Models in Finance", topic: true },
    { nums: ["15.S16"], title: "SSIM: Disrupting Institutional Finance", topic: true },
    { nums: ["15.S59"], title: "SSIM: Entrepreneurship Through Acquisition", topic: true },
  ];

  // MIT writes cross-listed subjects with a trailing J (15.426J); the catalog doesn't.
  const norm = n => String(n || "").trim().toUpperCase().replace(/J$/, "");
  const inEntry = (e, n) => e.nums.includes(norm(n));

  function tagOf(number) {
    const n = norm(number);
    const core = CORE.find(c => c.nums.includes(n) || (c.alt || []).includes(n));
    const a = A.find(e => inEntry(e, n)), b = B.find(e => inEntry(e, n));
    if (!core && !a && !b) return null;
    const e = a || b;
    return { core: core ? (core.nums.includes(n) ? "core" : "core-alt") : null, group: a ? "A" : b ? "B" : null,
      al: !!(e && e.al), topic: !!(e && e.topic), note: e && e.note, title: e ? e.title : core.label };
  }
  // Short label for chips: "Core", "Core / A", "A", "B", "B · AL".
  function label(t) {
    if (!t) return "";
    if (t.core === "core") return "Core";
    if (t.core === "core-alt") return "Core alt / A";
    return t.group + (t.al ? " · AL" : "");
  }
  function tip(t) {
    if (!t) return "";
    const bits = [];
    if (t.core === "core") bits.push("Finance Certificate core course");
    if (t.core === "core-alt") bits.push("Counts as the core 15.402 slot (then one more Elective A is needed), or as an Elective A course if you take 15.402");
    if (!t.core && t.group === "A") bits.push("Finance Certificate Elective A (core finance elective)");
    if (!t.core && t.group === "B") bits.push("Finance Certificate Elective B");
    if (t.al) bits.push("Action Learning: only one action learning course counts toward the certificate");
    if (t.topic) bits.push(`Counts only for the topic "${t.title}"; this number carries a different topic in other terms`);
    if (t.note) bits.push(t.note);
    return bits.join(". ") + ".";
  }

  // items: the plan's items ({id, number, units, term, audit}). Unassigned and audit items don't count.
  function evaluate(items, settings = {}) {
    const UN = "Unassigned";
    const counted = items.filter(it => !it.audit && it.term !== UN && it.number);
    const unitsOf = it => +it.units || 0;
    // A number taken twice (rare) counts once, at its largest units.
    const byNum = {};
    for (const it of counted) { const n = norm(it.number); if (!byNum[n] || unitsOf(it) > unitsOf(byNum[n])) byNum[n] = it; }
    const has = n => byNum[norm(n)];
    const used = new Set(), notes = [];

    const core = CORE.map(c => {
      const it = c.nums.map(has).find(Boolean);
      if (c.waivable && settings.waived401) return { id: c.id, label: c.label, met: true, by: "Waived", waived: true };
      if (it) { used.add(norm(it.number)); return { id: c.id, label: c.label, met: true, by: `${it.number} · ${it.term}` }; }
      const alt = (c.alt || []).map(has).find(Boolean);
      if (alt) { used.add(norm(alt.number)); return { id: c.id, label: c.label, met: true, by: `${alt.number} · ${alt.term}`, usedAlt: true }; }
      return { id: c.id, label: c.label, met: false, by: c.waivable ? "Not in plan (or request a waiver)" : "Not in plan" };
    });
    const needA = MIN_A + (settings.waived401 ? 1 : 0) + (core.some(c => c.usedAlt) ? 1 : 0);

    // Electives: one course per entry (an OR pair counts once), then at most one action learning course.
    const cands = [];
    for (const [group, list] of [["A", A], ["B", B]]) {
      for (const e of list) {
        const its = e.nums.map(has).filter(it => it && !used.has(norm(it.number)));
        if (!its.length) continue;
        its.sort((x, y) => unitsOf(y) - unitsOf(x));
        cands.push({ it: its[0], group, al: !!e.al, topic: !!e.topic });
        its.forEach(it => used.add(norm(it.number)));
        if (its.length > 1) notes.push(`${its.map(i => i.number).join(" and ")} are an either/or pair: only ${its[0].number} counts.`);
      }
    }
    for (const s of settings.subs || []) {
      const it = has(s);
      if (it && !used.has(norm(it.number))) { cands.push({ it, group: "B", sub: true }); used.add(norm(it.number)); }
    }
    const al = cands.filter(c => c.al).sort((x, y) => unitsOf(y.it) - unitsOf(x.it));
    if (al.length > 1) notes.push(`Only one action learning course counts: ${al[0].it.number} counts; ${al.slice(1).map(c => c.it.number).join(", ")} ${al.length > 2 ? "don't" : "doesn't"}.`);
    const electives = cands.filter(c => !c.al || c === al[0]);
    const units = electives.reduce((s, c) => s + unitsOf(c.it), 0);
    const aCount = electives.filter(c => c.group === "A").length;
    if (electives.some(c => c.topic)) notes.push(`Special subjects (${electives.filter(c => c.topic).map(c => c.it.number).join(", ")}) count only when they run as the certificate's topic.`);
    if (electives.some(c => c.sub)) notes.push(`Substitutions (${electives.filter(c => c.sub).map(c => c.it.number).join(", ")}) need the Finance Certificate Head's approval before you take the course.`);
    if (settings.waived401) notes.push("15.401 waived: one extra Elective A course is required.");
    if (core.some(c => c.usedAlt)) notes.push("15.434 is filling the 15.402 slot: one extra Elective A course is required.");

    // Certificate courses sitting in Unassigned: a reminder they don't count yet.
    const unassigned = [...new Set(items.filter(it => it.term === UN && !it.audit && tagOf(it.number)).map(it => it.number))];

    const coreMet = core.every(c => c.met);
    const elecMet = units >= ELECTIVE_UNITS && aCount >= needA;
    return { core, coreMet, electives: { units, target: ELECTIVE_UNITS, aCount, needA, met: elecMet,
        counted: electives.map(c => ({ number: c.it.number, units: unitsOf(c.it), group: c.group, sub: !!c.sub, al: !!c.al })) },
      notes, unassigned, met: coreMet && elecMet };
  }

  const allNumbers = () => [...new Set([...CORE.flatMap(c => [...c.nums, ...(c.alt || [])]), ...A.flatMap(e => e.nums), ...B.flatMap(e => e.nums)])];
  return { SOURCE, CORE, A, B, ELECTIVE_UNITS, MIN_A, tagOf, label, tip, evaluate, allNumbers, norm };
})();

if (typeof module !== "undefined") module.exports = FinCert;
