import { createServer } from 'vite';
import assert from 'node:assert/strict';
const vite=await createServer({server:{middlewareMode:true,hmr:false},appType:'custom'});
try {
  const {auditMbti}=await vite.ssrLoadModule('/src/engine/coverage.ts');
  const {mbtiToVibeAxes}=await vite.ssrLoadModule('/src/engine/mbti.ts');
  const {ALL_BUCKET_KEYS,getBucketSpecies}=await vite.ssrLoadModule('/src/data/roster.ts');
  const {selectCompatiblePokemon}=await vite.ssrLoadModule('/src/engine/matcher.ts');
  const {parsePreview}=await vite.ssrLoadModule('/src/utils/shareLink.ts');
  for (const mode of ['spec','uniform']) {
    const rows=auditMbti(mode);
    assert.equal(rows.length,15);
    const totals=[];
    for(const row of rows) {
      assert.equal(row.counts.length,16);
      for(const {type,distinct} of row.counts) {
        const {vibeTemp,vibeEnergy}=mbtiToVibeAxes(type,mode);
        assert(Math.abs(vibeTemp)<=1.4 && Math.abs(vibeEnergy)<=1.4);
        totals.push(distinct);
      }
    }
    console.log('COVERAGE', mode, 'all group winners',rows.reduce((sum,r)=>sum+r.active,0),
      'mean distinct per cell',totals.reduce((sum,n)=>sum+n,0)/totals.length,'min',Math.min(...totals),'max',Math.max(...totals));
  }
  assert.deepEqual(mbtiToVibeAxes('ENTJ'),{vibeTemp:1.4,vibeEnergy:0.2});
  assert.deepEqual(mbtiToVibeAxes('ISFP'),{vibeTemp:-1.4,vibeEnergy:-0.2});
  assert.deepEqual(mbtiToVibeAxes('ENTJ','spec'),{vibeTemp:1.4,vibeEnergy:0.4});
  let tested=0;
  for(const key of ALL_BUCKET_KEYS){
    const pool=getBucketSpecies(key);
    assert.equal(pool.length,64);
    for(const sp of pool){
      const list=selectCompatiblePokemon(sp,key);
      assert.equal(list.length,5);
      assert.equal(new Set([sp.id,...list.map(p=>p.id)]).size,6);
      const link='#/?share='+sp.id+'&sync=150&bucket='+key;
      const card=parsePreview(link);
      assert.deepEqual(card.compatible,list);
      assert.equal(card.syncRate,100);
      assert.equal(parsePreview(link.replace('sync=150','sync=-1')).syncRate,0);
      assert.equal(parsePreview(link.replace('sync=150','sync=NaN')),null);
      tested++;
    }
  }
  assert.equal(tested,960);
  assert.equal(parsePreview('#/?share=constructor&sync=99&bucket=h0_s0'),null);
  console.log('PASS 960 share round trips');
} finally { await vite.close(); }
