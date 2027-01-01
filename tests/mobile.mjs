import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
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
 assert.match(await page.locator('article').innerText(),/BUCKET: h0_s/);
 await h.fill('175');
 assert.match(await page.locator('article').innerText(),/BUCKET: h2_s/);
 console.log('PASS height',action);
}
async function artwork(selector){
 const imgs=page.locator(selector);
 await imgs.first().waitFor();
 for(const img of await imgs.all()){
   const data=await img.evaluate(async el=>{
     await el.decode();
     return [el.currentSrc,el.naturalWidth,getComputedStyle(el).imageRendering];
   });
   assert(data[0].includes('/official-artwork/'));
   assert(data[1]>=384);
   assert.equal(data[2],'auto');
   console.log('PASS artwork', selector,data[1]);
 }
}
await page.addInitScript(()=>{
 const prototype=CanvasRenderingContext2D.prototype;
 const original=prototype.drawImage;
 prototype.drawImage=function(source,...args){
   if(this.canvas.width===1080 && this.canvas.height===1350){
     window.pngDraw=[source.naturalWidth,this.imageSmoothingEnabled,this.imageSmoothingQuality];
   }
   return original.call(this,source,...args);
 };
});
try{
 await page.goto('http://localhost:4173/');
 await button('▶ 시작하기').waitFor();
 await check('landing');
 await click('▶ 시작하기');
 await testHeight('분석하기');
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
 await click('다시 자르기 1');await click('적용');
 await click('분석하기');
 await button('이미지 저장').waitFor({timeout:60000});
 assert(!(await page.locator('article').innerText()).includes('DEMO'));
 await check('real analysis');
 await artwork('article .pk-lcd img');
 await page.locator('summary').click();
 await artwork('.pk-related img');
 await check('related');
 await page.locator('summary').click();
 await click('이미지 저장');
 const png=page.locator('dialog img');
 await png.evaluate(img=>img.decode());
 assert.equal(await png.evaluate(img=>img.naturalWidth),1080);
 assert.equal(await png.evaluate(img=>img.naturalHeight),1350);
 const [width,smooth,quality]=await page.evaluate(()=>window.pngDraw);
 assert(width>=384 && smooth && quality==='high');
 console.log('PASS PNG source',width,smooth,quality);
 await check('PNG');
 await page.locator('dialog header button').click();
 await click('포켓팅 참여');await click('데모 로그인');
 await page.getByPlaceholder('닉네임').fill('테스터');
 await page.getByPlaceholder('@username').fill('Sample_01');
 await page.getByRole('checkbox').check();
 assert.equal(await page.getByPlaceholder('@username').inputValue(),'@sample_01');
 await testHeight('프로필 저장');
 await page.getByLabel('키(cm)',{exact:true}).fill('230');
 await check('onboarding');
 await click('프로필 저장');
 await button('♥ 하트').waitFor();
 await artwork('article .pk-lcd img');
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('poketing_demo_state_v1')).myProfile);
 assert.equal(saved.height_cm,230);
 assert.equal(saved.physique_bucket,'h2_s1');
 await check('matching');
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('poketing_demo_state_v1')).myProfile.feature_vector),null);
 for(let i=0;i<10;i++){
   await click('♥ 하트');
   await page.waitForTimeout(250);
   if(await page.locator('dialog[open]').count())break;
 }
 await page.getByText('인스타 열기').waitFor();
 await artwork('dialog .pk-lcd img');
 await check('mutual');
 await page.context().grantPermissions(['clipboard-read','clipboard-write']);
 await click('ID 복사');
 await page.locator('dialog').getByText('복사 완료',{exact:false}).waitFor();
 assert.equal(await page.locator('dialog a').getAttribute('href'),'https://instagram.com/'+(await page.evaluate(()=>navigator.clipboard.readText())).slice(1));
 await page.locator('dialog').getByText('신고',{exact:true}).click();
 await page.locator('dialog').getByText('차단',{exact:true}).click();
 await page.locator('dialog').waitFor({state:'detached'});
 await check('blocked');
 await page.locator('summary').click();
 await click('매칭 노출 끄기');await click('매칭 노출 켜기');await click('즉시 탈퇴');
 await button('▶ 시작하기').waitFor();
 assert.equal(await page.evaluate(()=>localStorage.getItem('poketing_demo_state_v1')),null);
 await check('deleted');
 assert.deepEqual(errors,[]);
}finally{
 console.log(errors,await page.locator('body').innerText());
 await browser.close();
}
