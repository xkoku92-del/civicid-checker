const test = require('node:test');
const assert = require('node:assert/strict');
const {validate, states, types} = require('./checker.js');

test('decodes an unlisted company and normalizes case and whitespace',()=>{
  const r=validate('  u74900dl2015ptc282029  ',2026);
  assert.equal(r.valid,true);
  assert.equal(r.kind,'CIN');
  assert.equal(r.listing,'Unlisted');
  assert.equal(r.state,'Delhi');
  assert.equal(r.year,'2015');
  assert.equal(r.type,'Private limited company');
  assert.equal(r.industry,'74900');
  assert.equal(r.registration,'282029');
});
test('decodes a listed public company',()=>{
  const r=validate('L17110MH1973PLC019786',2026);
  assert.equal(r.valid,true);
  assert.equal(r.listing,'Listed');
  assert.equal(r.state,'Maharashtra');
  assert.equal(r.type,'Public limited company');
});
test('supports every configured state and company type',()=>{
  for(const state of Object.keys(states)) for(const type of Object.keys(types)){
    assert.equal(validate('U12345'+state+'2020'+type+'123456',2026).valid,true,state+' '+type);
  }
});
test('LLPINs have no encoded state, year or listing',()=>{
  for(const id of ['AAA-1234','aaa1234']){
    const r=validate(id,2026);
    assert.equal(r.valid,true);
    assert.equal(r.id,'AAA-1234');
    assert.equal(r.kind,'LLPIN');
    assert.equal(r.state,'—');
    assert.equal(r.year,'—');
    assert.equal(r.listing,'—');
  }
});
test('reports each malformed CIN field',()=>{
  const r=validate('X12A45ZZ20X5XYZ12A456',2026);
  assert.equal(r.valid,false);
  assert.equal(r.errors.length,6);
  assert.match(r.errors.join(' '),/Listing status/);
  assert.match(r.errors.join(' '),/Industry code/);
  assert.match(r.errors.join(' '),/Unrecognized state/);
  assert.match(r.errors.join(' '),/Incorporation year/);
  assert.match(r.errors.join(' '),/Unrecognized company type/);
  assert.match(r.errors.join(' '),/ROC registration/);
});
test('rejects future and zero years',()=>{
  for(const year of ['2027','0000']) assert.equal(validate('U12345DL'+year+'PTC123456',2026).valid,false);
});
test('explains missing characters and malformed LLPINs',()=>{
  assert.match(validate('').errors[0],/empty/);
  assert.match(validate('U12345DL').errors[0],/21 characters/);
  assert.match(validate('AAA-12X4').errors[0],/four digits/);
  assert.equal(validate('12A-1234').valid,false);
  assert.equal(validate('A'.repeat(20000)).valid,false);
});

