// Run: node test.js   (all numbers are illustrative, not real registration records)
const assert = require('assert');
const { validateOne: one, validateBatch: batch, MAX_LINES } = require('./validator');
const cin = (p = {}) => { const d = { l:'U', i:'72900', s:'KA', y:'2020', t:'PTC', n:'000001', ...p }; return d.l+d.i+d.s+d.y+d.t+d.n; };
let count = 0; const test = (name, fn) => { fn(); count++; console.log('PASS', name); };
const bad = (v, re) => { const r = one(v, 2026); assert(!r.valid, v); assert(re.test(r.errors.join(' ')), `${v}: ${r.errors}`); };

test('valid CIN decodes', () => { const r = one(cin(), 2026); assert(r.valid); assert.deepStrictEqual([r.kind,r.listing,r.state,r.year,r.type,r.industry], ['Company','Unlisted','Karnataka','2020','Private Limited','72900']); });
test('lowercase and outer spaces', () => assert(one('  ' + cin().toLowerCase() + ' \t', 2026).valid));
test('all 12 company types', () => 'PLC PTC OPC GOI SGC NPL FTC FLC GAP GAT ULL ULT'.split(' ').forEach(t => assert(one(cin({t}), 2026).valid, t)));
test('state spellings and RoC codes', () => 'OR OD TG TS UR UT CT LH PN TZ'.split(' ').forEach(s => assert(one(cin({s}), 2026).valid, s)));
test('new RoC codes warn', () => 'DC MR ME UW WR'.split(' ').forEach(s => assert.strictEqual(one(cin({s}), 2026).warnings.length, 1)));
test('listed private warns', () => { const r = one(cin({l:'L'}), 2026); assert(r.valid && r.warnings.length); });
test('wrong length', () => { bad(cin().slice(1), /21/); bad(cin() + '1', /21/); });
test('bad fields', () => { bad(cin({s:'CG'}), /state/); bad(cin({y:'1849'}), /outside/); bad(cin({y:'2027'}), /outside/); bad(cin({t:'XYZ'}), /type/); bad(cin({l:'X'}), /Position 1/); bad(cin({i:'7290A'}), /industry/); bad(cin({n:'00000A'}), /registration/); });
test('multiple errors reported', () => assert.strictEqual(one(cin({s:'ZZ', t:'XYZ'}), 2026).errors.length, 2));
test('spaces and symbols', () => { bad('U72900 KA2020PTC000001', /spaces/); bad(cin().replace('K','@'), /not allowed/); bad('<script>', /not allowed/); });
test('LLPIN', () => { const r = one('aaa-0001'); assert(r.valid && r.kind === 'LLP' && r.year === 'Not encoded'); bad('AAA0001', /AAA-0001/); bad('AA-00001', /3 letters/); bad('FAAA-0001', /FLLPIN/); });
test('junk', () => bad('hello', /Not recognised/));
test('empty and blank lines', () => { assert.strictEqual(batch('').results.length, 0); assert.strictEqual(batch('\n  \nAAA-0001\n').results[0].line, 3); });
test('duplicates kept and flagged', () => { const r = batch('AAA-0001\naaa-0001').results; assert.strictEqual(r.length, 2); assert(/line 1/.test(r[1].warnings[0])); });
test('large list is capped and reported', () => { const b = batch('AAA-0001\n'.repeat(MAX_LINES + 25)); assert.deepStrictEqual([b.results.length, b.skipped], [MAX_LINES, 25]); });
console.log(`\n${count} test groups passed`);
