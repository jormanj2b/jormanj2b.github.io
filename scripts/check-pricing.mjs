import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { businesses, compatible, features, needs, plans, recommendation } from '../editorial/catalog.mjs';

assert.deepEqual(plans.map(plan=>plan.id),['essential','professional','advanced']);
assert.equal(new Set(features.map(feature=>feature.id)).size,features.length);
for (const need of needs.map(item=>item[0])) {
  assert.ok(features.some(feature=>feature.for.includes(need)));
  for (const business of businesses.map(item=>item[0])) {
    const eligible = features.filter(feature=>feature.for.includes(need));
    for (const selection of [[], ...eligible.map(feature=>[feature.id])]) {
      const result = recommendation(need,business,selection);
      if (!['new','redesign'].includes(need)) assert.equal(result,null);
      else if (selection.includes('store') || selection.includes('spatial')) assert.equal(result,'advanced');
      else assert.notEqual(result,'advanced');
    }
  }
}
assert.equal(recommendation('new','local',[]),'essential');
assert.equal(recommendation('new','local',['booking']),'professional');
assert.equal(recommendation('redesign','local',[]),'professional');
assert.equal(compatible(['store'],'catalogue'),false);
assert.equal(compatible([],'catalogue'),true);
assert.equal(compatible([],'invalid'),false);
for (const page of ['../index.html','../en/index.html']) {
  const html = await readFile(new URL(page,import.meta.url),'utf8');
  assert.equal((html.match(/data-plan-order="/g)||[]).length,3);
  assert.doesNotMatch(html,/\$\s*\d|OfferCatalog/);
}
console.log('Plan scope, recommendation, eligibility and unpriced public pages verified.');
