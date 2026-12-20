const test = require('node:test');
const assert = require('node:assert/strict');
const { STORAGE_KEY, normalize, read, save, remove, labels } = require('./app.js');
function storage(initial = null) { let value = initial; return { getItem: () => value, setItem: (_key, next) => { value = next; }, removeItem: () => { value = null; }, value: () => value }; }
test('normalizes valid values and limits notes', () => { const item = normalize({date:'2026-12-20',mood:'4',energy:'2',note:'x'.repeat(300)}); assert.equal(item.mood,4); assert.equal(item.note.length,280); });
test('rejects invalid dates and scores', () => { assert.equal(normalize({date:'bad',mood:5,energy:5}),null); assert.equal(normalize({date:'2026-12-20',mood:6,energy:2}),null); });
test('saves in descending date order and replaces the same date', () => { const s=storage(); let entries=save(s,[],{date:'2026-12-19',mood:2,energy:3}); entries=save(s,entries,{date:'2026-12-20',mood:4,energy:4}); entries=save(s,entries,{date:'2026-12-19',mood:3,energy:1}); assert.deepEqual(entries.map(x=>x.date),['2026-12-20','2026-12-19']); assert.equal(entries[1].mood,3); assert.deepEqual(JSON.parse(s.value()),entries); });
test('handles corrupt stored JSON and invalid rows', () => { assert.deepEqual(read(storage('{oops')),[]); assert.deepEqual(read(storage('[null,{"date":"no"}]')),[]); assert.equal(STORAGE_KEY,'small-steps-checkins-v1'); });
test('removes a date and maps mood labels', () => { const s=storage(); const all=save(s,[],{date:'2026-12-20',mood:5,energy:5}); assert.deepEqual(remove(s,all,'2026-12-20'),[]); assert.equal(labels(3),'Okay'); });
