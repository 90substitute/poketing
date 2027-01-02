import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const poses=JSON.parse(readFileSync('src/data/artworkFit.generated.json','utf8'));
const species=JSON.parse(readFileSync('src/data/roster.generated.json','utf8')).species;
assert.deepEqual(Object.keys(poses),Object.keys(species));
const browser=await chromium.launch({channel:'chrome'});
const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
page.setDefaultTimeout(12000);
const errors=[];
page.on('pageerror',e=>errors.push(e.message));
page.on('console',m=>{if(m.type()!=='error')return;
 // TFLite sends an informational CPU startup line via stderr. Log it separately.
 if(m.text()==='INFO: Created TensorFlow Lite XNNPACK delegate for CPU.')console.info(m.text());
 else errors.push(m.text())});
page.on('dialog',d=>d.accept('test'));
const button=name=>page.getByRole('button',{name,exact:true});
const click=name=>button(name).click();
async function check(label){
 const width=await page.evaluate(()=>Math.max(document.documentElement.scrollWidth,...Array.from(document.querySelectorAll('dialog[open]')).map(d=>d.scrollWidth)));
 assert(width<=390,label+' '+width);
 if(!label.startsWith('invalid') && label!=='crop'){
   const layout=await page.evaluate(()=>Array.from(document.querySelectorAll('.system,article,.pk-lcd,.companions,.axes,.promo,.raised,.share-hint,.rights,.export-image')).map(el=>{
     const r=el.getBoundingClientRect();
     return [el.className||el.tagName,...[r.x,r.y,r.width,r.height].map(Math.round),el.scrollWidth-el.clientWidth];
   }));
   console.log('LAYOUT',label,JSON.stringify(layout));
   for(const [,x,,w,,overflow] of layout){
     assert(x>=0 && x+w<=391 && overflow<=1);
   }
   await page.screenshot({path:'evidence/'+label+'.png',fullPage:true});
 }
 console.log('PASS',label,width);
}
async function testHeight(action){
 const h=page.getByLabel('키(cm)',{exact:true});
 const slider=page.getByLabel('키 조절');
 const error=page.getByText('키를 3자리 숫자(130~230cm)로 입력해 주세요',{exact:true});
 const previous=await slider.inputValue();
 await h.fill('');
 await h.blur();
 assert.equal(await h.inputValue(),'');
 assert.equal(await h.getAttribute('maxlength'),'3');
 assert.equal(await h.getAttribute('inputmode'),'numeric');
 for(const [key,expected] of [['1','1'],['7','17'],['5','175'],['9','175']]){
   await h.pressSequentially(key);
   assert.equal(await h.inputValue(),expected);
   assert.equal(await button(action).isDisabled(),expected.length!==3);
   assert.equal(await error.isVisible(),expected.length!==3);
   assert.equal(await slider.inputValue(),expected.length===3?'175':previous);
 }
 await h.fill('1');
 for(const char of ['.','-','e','가']){
   await page.keyboard.insertText(char);
   assert.equal(await h.inputValue(),'1');
 }
 await h.blur();
 assert.equal(await h.inputValue(),'1');
 for(const [bad,clamp] of [['120','130'],['250','230']]){
   await h.fill(bad);
   assert.equal(await h.inputValue(),bad);
   assert(await button(action).isDisabled());
   assert(await error.isVisible());
   await check('invalid '+bad);
   await h.blur();
   assert.equal(await h.inputValue(),clamp);
   assert.equal(await slider.inputValue(),clamp);
   assert(await button(action).isEnabled());
 }
 await slider.press('Home');
 assert.equal(await h.inputValue(),'130');
 await h.fill('175');
 console.log('PASS height',action);
}
async function artwork(selector){
 const imgs=page.locator(selector);
 await imgs.first().waitFor();
 assert.equal(await page.locator('.pk-lcd').evaluate(el=>getComputedStyle(el).backgroundColor),'rgb(220, 226, 216)');
 for(const img of await imgs.all()){
   const data=await img.evaluate(async el=>{
     await el.decode();
     return [el.currentSrc,el.naturalWidth,getComputedStyle(el).imageRendering];
   });
   assert(data[0].includes('/official-artwork/'));
   assert(data[1]>=384);
   assert.equal(data[2],'auto');
   const id=data[0].split('/').pop().split('.')[0];
   const [cx,cy]=poses[id];
   const distance=await img.evaluate((el,[cx,cy])=>{
     const b=el.getBoundingClientRect();
     const area=(el.closest('.pk-lcd') || el.parentElement).getBoundingClientRect();
     return Math.hypot(b.x+cx*b.width-area.x-area.width/2,b.y+cy*b.height-area.y-area.height/2);
   },[cx,cy]);
   assert(distance<0.1,'artwork '+id+' off center by '+distance+'px');
   console.log('PASS artwork',selector,id,data[1],distance.toFixed(3));
 }
}
await page.addInitScript(()=>{
  const prototype=CanvasRenderingContext2D.prototype;
  const original=prototype.drawImage;
  const print=prototype.fillText;
  window.cards=[];
  prototype.drawImage=function(source,...args){
    if(this.canvas.width===1080)window.cards.push([source.naturalWidth,this.imageSmoothingEnabled,this.imageSmoothingQuality,...args]);
    return original.call(this,source,...args);
  };
  window.printed=[];
  prototype.fillText=function(t,...args){
    if(this.canvas.width===1080)window.printed.push(t);
    return print.call(this,t,...args);
  };
});
const url=process.env.PREVIEW_URL || 'http://localhost:4173/';
async function follow(selector){
 const a=page.locator(selector);
 assert.equal(await a.getAttribute('href'),'https://www.instagram.com/daeta._.m/');
 assert.equal(await a.getAttribute('target'),'_blank');
 assert.equal(await a.getAttribute('rel'),'noopener noreferrer');
 if(selector==='.creator'){
   const dimensions=await a.evaluate(el=>[getComputedStyle(el).borderTopWidth,el.querySelector('img').naturalWidth,el.querySelector('img').clientWidth]);
   assert.equal(dimensions[0],'0px');
   assert(dimensions[1]>2000);
   assert.equal(dimensions[2],46);
   assert((await a.boundingBox()).height>=44);
   return;
 }
 const raised=selector==='.promo'?a.locator('.raised'):a;
 const colors=await raised.evaluate(el=>{
   const s=getComputedStyle(el);return [s.borderTopColor,s.borderBottomColor];
 });
 assert.notEqual(...colors);
}
const blue='rgb(83, 155, 255)',pink='rgb(255, 92, 138)';
async function cards(expected) {
 const items=page.locator('.companions li');
 assert.deepEqual(await items.evaluateAll(l=>l.map(el=>getComputedStyle(el).borderTopColor)),expected);
 assert.equal(await page.locator('.companions h3').innerText(),'잘 맞는 포켓몬');
}
async function pngEdges(story,expected) {
 const colors=await page.locator('dialog img').evaluate((img,story)=>{
   const c=document.createElement('canvas');
   c.width=img.naturalWidth;c.height=img.naturalHeight;
   const ctx=c.getContext('2d');
   ctx.drawImage(img,0,0);
   return [0,1,2,3,4].map(i=>{
     const sample=ctx.getImageData((17+i*66)*3,(360+(story?111:0))*3,1,1).data;
     return 'rgb('+Array.from(sample.slice(0,3)).join(', ')+')';
   });
 },story);
 assert.deepEqual(colors,expected);
}
const requests=[];
page.on('request',r=>{if(!['GET','HEAD','OPTIONS'].includes(r.method()))requests.push(r.method())});
try{
 await page.goto(url);
 await button('시작하기').waitFor();
 await page.evaluate(()=>document.fonts.ready);
 await page.locator('.creator img').evaluate(img=>img.decode());
 assert.equal(await page.locator('.brand').innerText(),'POKETING');
 assert.equal(await page.locator('.system > :last-child').getAttribute('class'),'creator');
 await follow('.creator');
 await follow('.follow');
 assert.equal(await page.locator('.follow').innerText(),'대타몽 팔로우');
 await artwork('.pk-lcd img');
 await check('landing');
 await click('시작하기');
 assert(await button('분석하기').isDisabled());
 assert.equal(await page.locator('select').count(),0);
 assert.equal(await page.locator('.gender-pair button').count(),2);
 await click('남성');
 assert.equal(await button('남성').getAttribute('aria-pressed'),'true');
 await click('여성');
 assert.equal(await button('남성').getAttribute('aria-pressed'),'false');
 for(const l of 'ENTJISFP')await click(l);
 assert.deepEqual(await page.locator('.axes button[aria-pressed=true]').allTextContents(),['I','S','F','P']);
 await check('input');
 const face={name:'fixture.jpg',mimeType:'image/jpeg',buffer:readFileSync('/tmp/face.jpg')};
 await page.locator('input[type=file]').setInputFiles([face,face,face]);
 for(let i=0;i<3;i++){
   await page.locator('.crop img').evaluate(img=>img.decode());
   await check('crop');
   await page.locator('dialog input').press('ArrowRight');
   await page.mouse.move(190,360);await page.mouse.down();await page.mouse.move(192,362);await page.mouse.up();
   await click('적용');
   await page.locator('img[alt^="다시 자르기"]').nth(i).waitFor();
 }
 await click('다시 자르기 1');
 await page.locator('dialog .crop img').evaluate(img=>img.decode());
 await click('적용');
 await page.locator('dialog').waitFor({state:'detached'});
 assert.equal(await page.locator('.photos img').count(),3);
 await testHeight('분석하기');
 await page.evaluate(()=>{
   new MutationObserver(()=>{
     if(document.querySelector('[role=progressbar] .pk-meter'))window.sawBar=true;
   }).observe(document.body,{childList:true,subtree:true});
 });
 await click('분석하기');
 await button('스토리 저장 (9:16)').waitFor({timeout:60000});
 assert(await page.evaluate(()=>window.sawBar));
 await artwork('.pk-lcd img');
 await artwork('.companions img');
 await follow('.promo');
 assert.equal(await page.locator('.promo img').count(),0);
 assert.equal(await page.locator('.promo > span').first().innerText(),'재밌으셨다면 제작자 인스타 팔로우 부탁드립니다.');
 await cards([blue,blue,blue,pink,pink]);
 const widths=await page.locator('.commands button').evaluateAll(l=>l.map(el=>el.getBoundingClientRect().width));
 assert.equal(widths.length,4);
 assert.equal(new Set(widths).size,1);
 console.log('PASS command widths',widths);
 const party=await page.locator('.companions span').allTextContents();
 assert.equal(new Set(party).size,5);
 const tag=await page.locator('.dex-entry').innerText();
 assert(tag.length>0);
 assert((await page.locator('.dex-entry').boundingBox()).height<=60);
 await check('result');
 assert(await page.locator('.promo').evaluate(el=>el.getBoundingClientRect().bottom<=innerHeight));
 for(const [mode,name,height] of [['story','스토리 저장 (9:16)',1920],['feed','피드 저장 (4:5)',1350]]){
   await page.evaluate(()=>{window.cards=[];window.printed=[]});
   if(mode==='story')await page.evaluate(()=>{
     Object.defineProperty(navigator,'canShare',{configurable:true,value:()=>false});
   });
   if(mode==='feed')await page.evaluate(()=>{
     Object.defineProperty(navigator,'canShare',{configurable:true,value:({files})=>files?.[0]?.type==='image/png'});
     Object.defineProperty(navigator,'share',{configurable:true,value:async({files})=>{window.shared=files[0].name}});
   });
   await click(name);
   const png=page.locator('dialog img');
   await png.evaluate(img=>img.decode());
   assert.deepEqual(await png.evaluate(i=>[i.naturalWidth,i.naturalHeight]),[1080,height]);
   const {cards,printed}=await page.evaluate(()=>({cards:window.cards,printed:window.printed}));
   assert.equal(cards.length,6);
   assert(cards.every(([w,s,q])=>w>=384 && s && q==='high'));
   const ids=await page.locator('.pk-lcd img,.companions img').evaluateAll(images=>images.map(el=>el.src.split('/').pop().split('.')[0]));
   cards.forEach(([,,,x,y,w,h],i)=>{
     const [cx,cy]=poses[ids[i]];
     const extra=mode==='story'?32:0;
     const dx=x+w*cx-(i?47+66*(i-1):180);
     const dy=y+h*cy-(i?373:111+extra/2);
     assert(Math.hypot(dx,dy)<0.01,'PNG artwork '+ids[i]+' off center');
   });
   assert(!printed.some(s=>s.includes('이성 3')));
   await pngEdges(mode==='story',[blue,blue,blue,pink,pink]);
   assert(printed.includes('MADE BY @daeta._.m'));
   for(const p of party)assert(printed.includes(p));
   assert(printed.join('').replaceAll(' ','').includes(tag.replaceAll(' ','')));
   if(mode==='story')assert(await png.evaluate(img=>{
     const c=document.createElement('canvas');
     c.width=1080;c.height=1920;
     const ctx=c.getContext('2d');ctx.drawImage(img,0,0);
     return [0,1700].every(y=>ctx.getImageData(0,y,1080,220).data.every((v,i)=>i%4===3||v<=66));
   }));
   const panel=page.locator('dialog section');
   assert.deepEqual(await panel.locator('button').allTextContents(),['이미지 공유']);
   assert.equal(await panel.locator('a,small').count(),0);
   if(mode==='feed'){
     await click('이미지 공유');
     assert.match(await page.evaluate(()=>window.shared),/_feed\.png$/);
     await page.evaluate(()=>Object.defineProperty(navigator,'share',{configurable:true,value:async()=>{throw new DOMException('Cancel','AbortError')}}));
     await click('이미지 공유');
     assert.equal(await panel.locator('small').count(),0);
   }else{
     const [saved]=await Promise.all([page.waitForEvent('download'),click('이미지 공유')]);
     assert.match(saved.suggestedFilename(),/_story\.png$/);
     assert.equal(await saved.failure(),null);
   }
   console.log('PASS optical center and single share control',mode);
   await check(mode);
   await page.locator('dialog header button').click();
 }
 // Simulate a missing thumbnail on export. Other five images should still be rendered.
 await page.evaluate(()=>{
   window.cards=[];
   const original=window.fetch;
   const missing=document.querySelector('.companions img').src;
   window.fetch=(input,init)=>{
     if(input===missing){
       window.fetch=original;
       return Promise.reject(new Error('Fixture: missing artwork'));
     }
     return original(input,init);
   };
 });
 await click('피드 저장 (4:5)');
 await page.locator('dialog img').evaluate(img=>img.decode());
 assert.equal(await page.evaluate(()=>window.cards.length),5);
 assert(await page.getByText('불러오지 못한 그림은 도감 번호로 표시했어요.').isVisible());
 await page.locator('dialog header button').click();
 console.log('PASS partial image fallback');
 await page.context().grantPermissions(['clipboard-read','clipboard-write']);
 await click('링크 복사');
 const link=await page.evaluate(()=>navigator.clipboard.readText());
 assert.match(link,/#\/\?share=\d+&sync=\d+&bucket=h[0-2]_s[0-4]&party=\d+(\.\d+){4}$/);
 console.log('PREVIEW_LINK',link);
 await page.goto(link);
 await page.reload();
 await button('나도 해보기').waitFor();
 assert.deepEqual(await page.locator('.companions span').allTextContents(),party);
 assert.equal(await page.locator('.dex-entry').innerText(),tag);
 await artwork('.companions img');
 await cards([blue,blue,blue,pink,pink]);
 await check('preview');
 await click('나도 해보기');
 await button('분석하기').waitFor();
 await click('남성');
 for(const l of 'ENTJ')await click(l);
 await page.locator('input[type=file]').setInputFiles([face]);
 await page.locator('.crop img').evaluate(img=>img.decode());
 await click('적용');
 await page.locator('dialog').waitFor({state:'detached'});
 await click('분석하기');
 await button('피드 저장 (4:5)').waitFor({timeout:60000});
 await artwork('.companions img');
 await cards([pink,pink,pink,blue,blue]);
 await check('male');
 for (const [label,story] of [['피드 저장 (4:5)',false],['스토리 저장 (9:16)',true]]){
   await click(label);
   await page.locator('dialog img').evaluate(img=>img.decode());
   await pngEdges(story,[pink,pink,pink,blue,blue]);
   await page.locator('dialog header button').click();
 }
 console.log('PASS both border orders on both formats');
 await page.goto(url+'?debug=1');
 await page.locator('#developer-debug-panel').waitFor();
 assert.deepEqual(requests,[]);
 assert.deepEqual(errors,[]);
 console.log('PASS original photos in memory only, MBTI, loading, promo, five matches, PNG, preview, debug');
}finally{
 console.log(errors);
 await browser.close();
}
