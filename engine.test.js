const {test} = require('node:test');
const assert = require('node:assert/strict');
const e = require('./engine.js');
const {frameFeatures,dtw} = require('./silentspeech.js');
test('normalisation ignores scale and translation',()=>{
  const points=Array.from({length:468},(_,i)=>[i,2*i]);
  assert.deepEqual(frameFeatures(points),frameFeatures(points.map(([x,y])=>[x*2+2,y*2+3])));
  const a=[[0,0,0],[1,1,1]];
  assert.equal(dtw(a,[a[0],...a]),0);
});
test('held-out synthetic benchmark, including uncertainty',()=>{
  const bank=e.synthetic('enrol'), tests=e.synthetic('test');
  assert.equal(bank.length,24);
  const rows=e.evaluate(bank,tests);
  assert.equal(rows.length,32);
  assert.equal(rows.filter(([a,b])=>a===b).length,20);
  assert.equal(rows.filter(([a,b])=>b===null).length,12);
  assert.equal(bank.length,24);
});
test('reject missing or flat tracking',()=>{
  assert.throws(()=>e.extract([]));
  assert.throws(()=>e.extract(Array(32).fill([.1,.1,.1])));
});
const features=i=>Array.from({length:20},(_,j)=>[i*j/100,0,0]);
test('leave one out excludes self and skips singleton labels',()=>{
  const bank=[0,2,0.1].map((v,i)=>({label:e.labels[i===2?1:0],x:features(v)}));
  assert(bank.every(e.valid));
  assert(!e.valid({label:e.labels[0],x:[NaN]}));
  const rows=e.evaluate(bank);
  assert.equal(rows.length,2);
  assert.equal(rows[0][1],e.labels[1]);
  assert.equal(bank.length,3);
  const a=bank[0];
  assert.equal(e.predict([a,{...a,label:e.labels[1]}],a.x).command,null);
});
