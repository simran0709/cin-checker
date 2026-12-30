/* UI only. User text is written with textContent, never innerHTML. */
const $ = id => document.getElementById(id);
const COLS = ['Line','Number','Status','Entity','Listing','State / RoC','Year','Company type','Industry','Notes'];
const SAMPLE = 'U72900KA2020PTC000001\nl17110mh1995plc000002\nAAA-0001\nU72900ZZ2020PTC000003\nAAA0002\nU72900KA2020PTC000001';
let results = [];

const row = r => [r.line, r.value, r.valid ? 'Valid format' : 'Invalid', r.kind, r.listing, r.state, r.year, r.type, r.industry, [...r.errors, ...r.warnings.map(w => 'Warning: ' + w)].join(' ')];

function render() {
  $('rows').replaceChildren(...results.map(r => {
    const tr = document.createElement('tr');
    tr.className = r.valid ? (r.warnings.length ? 'warn' : 'ok') : 'bad';
    row(r).forEach((v, i) => {
      const td = tr.insertCell(); td.dataset.label = COLS[i];
      const span = document.createElement('span'); span.textContent = v === '' ? '—' : v; td.append(span);
    });
    return tr;
  }));
  const valid = results.filter(r => r.valid).length;
  $('total').textContent = results.length; $('valid').textContent = valid; $('invalid').textContent = results.length - valid;
  $('table').hidden = !results.length; $('empty').hidden = !!results.length;
  $('copy').disabled = $('csv').disabled = !results.length;
}

function run() {
  $('status').textContent = 'Checking…'; $('check').disabled = true;
  setTimeout(() => { // let the status paint before a large batch
    const batch = Validator.validateBatch($('input').value);
    results = batch.results; render(); $('check').disabled = false;
    $('status').textContent = !results.length ? 'Enter at least one CIN or LLPIN.'
      : `Checked ${results.length} entries.` + (batch.skipped ? ` ${batch.skipped} lines over the ${Validator.MAX_LINES} limit were NOT checked.` : '');
  }, 20);
}

// Prefix formula characters so spreadsheets treat cells as text
const safe = v => { const s = String(v); return /^[=+\-@\t]/.test(s) ? "'" + s : s; };
const table = () => [COLS, ...results.map(row)];

$('check').onclick = run;
$('sample').onclick = () => { $('input').value = SAMPLE; run(); };
$('clear').onclick = () => { $('input').value = ''; results = []; render(); $('status').textContent = ''; $('input').focus(); };
$('input').oninput = () => { if (results.length) $('status').textContent = 'Input changed. Check again to update results.'; };
$('input').onkeydown = e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') run(); };
$('copy').onclick = async () => {
  const text = table().map(r => r.map(v => safe(v).replace(/[\t\n]/g, ' ')).join('\t')).join('\n');
  try { await navigator.clipboard.writeText(text); $('status').textContent = 'Results copied.'; }
  catch { $('status').textContent = 'Copy was blocked by the browser. Use Download CSV instead.'; }
};
$('csv').onclick = () => {
  const text = table().map(r => r.map(v => `"${safe(v).replace(/"/g, '""')}"`).join(',')).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\ufeff' + text], { type: 'text/csv' }));
  a.download = 'cin-llpin-results.csv'; a.click(); URL.revokeObjectURL(a.href);
  $('status').textContent = 'CSV downloaded.';
};
render();
