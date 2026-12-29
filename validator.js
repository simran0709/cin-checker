/* Pure validation rules, no DOM. Offline format/field checks only: NOT MCA registration verification. */
(function (root) {
  const STATES = { AN:'Andaman and Nicobar Islands', AP:'Andhra Pradesh', AR:'Arunachal Pradesh', AS:'Assam', BR:'Bihar', CH:'Chandigarh', CT:'Chhattisgarh', DD:'Daman and Diu', DL:'Delhi', DN:'Dadra and Nagar Haveli', GA:'Goa', GJ:'Gujarat', HP:'Himachal Pradesh', HR:'Haryana', JH:'Jharkhand', JK:'Jammu and Kashmir', KA:'Karnataka', KL:'Kerala', LD:'Lakshadweep', LH:'Ladakh', MH:'Maharashtra', ML:'Meghalaya', MN:'Manipur', MP:'Madhya Pradesh', MZ:'Mizoram', NL:'Nagaland', OD:'Odisha', OR:'Odisha', PB:'Punjab', PY:'Puducherry', RJ:'Rajasthan', SK:'Sikkim', TG:'Telangana', TN:'Tamil Nadu', TR:'Tripura', TS:'Telangana', UP:'Uttar Pradesh', UR:'Uttarakhand', UT:'Uttarakhand', WB:'West Bengal' };
  // Registrar (RoC) codes that are not state codes: [state, office]
  const ROC = { PN:['Maharashtra','RoC Pune'], TZ:['Tamil Nadu','RoC Coimbatore'] };
  // Reported by secondary sources for offices opened 16 Feb 2026: accepted with a warning
  const NEW_ROC = { DC:['Delhi','RoC Delhi-II'], MR:['Maharashtra','RoC Mumbai-II'], ME:['Maharashtra','RoC Nagpur'], UW:['Uttar Pradesh','RoC Uttar Pradesh-II'], WR:['West Bengal','RoC Kolkata-II'] };
  const TYPES = { PLC:'Public Limited', PTC:'Private Limited', OPC:'One Person Company', GOI:'Central Government Company', SGC:'State Government Company', NPL:'Section 8 (not-for-profit)', FTC:'Foreign subsidiary (private)', FLC:'Foreign subsidiary (public)', GAP:'Guarantee/association (public)', GAT:'Guarantee/association (private)', ULL:'Unlimited liability (public)', ULT:'Unlimited liability (private)' };
  const MIN_YEAR = 1850; // project assumption, not an MCA rule
  const MAX_LINES = 5000;

  function checkCin(r, year) {
    const v = r.value;
    r.kind = 'Company';
    if (v.length !== 21) { r.errors.push(`A CIN has 21 characters; this has ${v.length}.`); return; }
    const [listing, industry, state, yr, type, serial] = [v[0], v.slice(1,6), v.slice(6,8), v.slice(8,12), v.slice(12,15), v.slice(15)];
    const office = ROC[state] || NEW_ROC[state];
    // Format level
    if (!/^[LU]$/.test(listing)) r.errors.push('Position 1 must be L (listed) or U (unlisted).');
    if (!/^\d{5}$/.test(industry)) r.errors.push('Positions 2-6 (industry code) must be 5 digits.');
    if (!/^\d{6}$/.test(serial)) r.errors.push('Positions 16-21 (registration number) must be 6 digits.');
    // Field level
    if (!STATES[state] && !office) r.errors.push(`Unrecognised state/RoC code "${state}" (positions 7-8).`);
    if (!/^\d{4}$/.test(yr)) r.errors.push('Positions 9-12 (year) must be 4 digits.');
    else if (+yr < MIN_YEAR || +yr > year) r.errors.push(`Year ${yr} is outside ${MIN_YEAR}-${year}.`);
    if (!TYPES[type]) r.errors.push(`Unsupported company type "${type}" (positions 13-15).`);
    if (r.errors.length) return; // decode only fully valid numbers
    r.listing = listing === 'L' ? 'Listed' : 'Unlisted';
    r.state = office ? `${office[0]} (${office[1]})` : STATES[state];
    r.year = yr; r.type = TYPES[type]; r.industry = industry;
    if (NEW_ROC[state]) r.warnings.push(`RoC code ${state} is not confirmed from an official source.`);
    if (listing === 'L' && (type === 'PTC' || type === 'OPC')) r.warnings.push(`Unusual: listed with type ${type}. Check MCA records.`);
  }

  function checkLlpin(r) {
    r.kind = 'LLP';
    if (/^[A-Z]{3}-\d{4}$/.test(r.value)) {
      r.listing = 'Not applicable'; r.state = r.year = r.industry = 'Not encoded'; r.type = 'LLP';
    } else if (/^[A-Z]{3}\d{4}$/.test(r.value)) {
      r.errors.push(`Missing hyphen. Did you mean ${r.value.slice(0,3)}-${r.value.slice(3)}?`);
    } else r.errors.push('An LLPIN is 3 letters, a hyphen and 4 digits (AAA-1234).');
  }

  function validateOne(line, year = new Date().getFullYear()) {
    const value = line.trim().toUpperCase(); // only outer spaces are removed
    const r = { input: line.trim(), value, kind: 'Unknown', valid: false, errors: [], warnings: [], listing:'', state:'', year:'', type:'', industry:'' };
    const bare = value.replace(/[\s-]/g, '');
    const llpLike = /^[A-Z]{3}\d{4}$/.test(bare) || (value.includes('-') && value.length <= 10);
    const cinLike = !llpLike && (bare.length >= 19 || (/^[LU]\d/.test(bare) && bare.length >= 8));
    if (/^F[A-Z]{3}-?\d{4}$/.test(bare)) r.errors.push('Looks like a foreign LLP number (FLLPIN), which is not supported.');
    else if (/\s/.test(value)) r.errors.push('Contains spaces inside the number. Remove them.');
    else if (/[^A-Z0-9-]/.test(value) || (cinLike && value.includes('-'))) r.errors.push('Contains characters that are not allowed.');
    else if (llpLike) checkLlpin(r);
    else if (cinLike) checkCin(r, year);
    else r.errors.push('Not recognised as a CIN (21 characters) or an LLPIN (AAA-1234).');
    if (r.kind === 'Unknown') r.kind = llpLike ? 'LLP' : cinLike ? 'Company' : 'Unknown';
    r.valid = r.errors.length === 0;
    return r;
  }

  function validateBatch(text, year) {
    const lines = text.split(/\r?\n|\r/).map((t, i) => ({ t, line: i + 1 })).filter(x => x.t.trim());
    const seen = new Map();
    const results = lines.slice(0, MAX_LINES).map(({ t, line }) => {
      const r = validateOne(t, year); r.line = line;
      if (seen.has(r.value)) r.warnings.push(`Duplicate of line ${seen.get(r.value)}.`); else seen.set(r.value, line);
      return r;
    });
    return { results, skipped: Math.max(0, lines.length - MAX_LINES) };
  }

  const api = { validateOne, validateBatch, MAX_LINES };
  if (typeof module !== 'undefined') module.exports = api; else root.Validator = api;
})(this);
