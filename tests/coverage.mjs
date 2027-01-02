import { createServer } from 'vite';
import assert from 'node:assert/strict';
const vite=await createServer({server:{middlewareMode:true,hmr:false},appType:'custom'});
try {
  const {auditMbti}=await vite.ssrLoadModule('/src/engine/coverage.ts');
  const {mbtiToVibeAxes}=await vite.ssrLoadModule('/src/engine/mbti.ts');
  const {ALL_BUCKET_KEYS,getBucketSpecies,ROSTER}=await vite.ssrLoadModule('/src/data/roster.ts');
  const {selectCompatiblePokemon,matchPokemonInBucket}=await vite.ssrLoadModule('/src/engine/matcher.ts');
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
  const {audienceById,eligible,cardBorder,groupColors}=await vite.ssrLoadModule('/src/data/audience.ts');
  assert.deepEqual(Object.keys(audienceById),Object.keys(ROSTER.species));
  assert.equal(eligible(612,'female'),false);
  assert.equal(eligible(612,'male'),true);
  assert.equal(eligible(700,'male'),false);
  for (const gender of ['male','female']) assert(eligible(25,gender));
  let tested=0, split=0, checks=0;
  const minPool={male:64,female:64};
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
      for(const gender of ['male','female','other']) {
        const group=gender==='male'?'female':'male';
        const result=matchPokemonInBucket({
          physique:{gender,bucketKey:key}, rawFeatures:sp.prototype, photoCount:1, qualityReports:[],
        });
        const winner=result.allRanked64.find(p=>eligible(p.species.id,gender));
        assert(winner);
        assert.equal(result.topMatch.species.id,winner.species.id);
        checks++;
        if(gender==='other')continue;
        minPool[gender]=Math.min(minPool[gender],pool.filter(p=>eligible(p.id,gender)).length);
        if(!eligible(sp.id,gender))continue;
        const party=selectCompatiblePokemon(sp,key,gender);
        assert.equal(new Set([sp.id,...party.map(p=>p.id)]).size,6);
        assert.deepEqual(party.map(p=>audienceById[p.id]),[group,group,group,gender,gender]);
        const url=link+'&party='+party.map(p=>p.id).join('.');
        const preview=parsePreview(url);
        assert.deepEqual(preview.compatible,party);
        assert.deepEqual(preview.compatible.map(p=>cardBorder(p.id)),
          [group,group,group,gender,gender].map(key=>groupColors[key]));
        assert.equal(parsePreview(url+'.9999'),null);
        split++;
      }
      tested++;
    }
  }
  assert.equal(tested,960);
  assert.equal(parsePreview('#/?share=constructor&sync=99&bucket=h0_s0'),null);
  console.log('PASS candidates',checks,'split round trips',split,'minimum candidates',minPool);
  console.log('PASS 960 share round trips');
} finally { await vite.close(); }
