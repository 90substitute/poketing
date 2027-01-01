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
try{
 await page.goto('http://localhost:4173/');
 await button('▶ 시작하기').waitFor();
 await check('landing');
 await click('▶ 시작하기');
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
 await click('이미지 저장');
 const png=page.locator('dialog img');
 await png.evaluate(img=>img.decode());
 assert.equal(await png.evaluate(img=>img.naturalWidth),1080);
 await check('PNG');
 await page.locator('dialog header button').click();
 await click('포켓팅 참여');await click('데모 로그인');
 await page.getByPlaceholder('닉네임').fill('테스터');
 await page.getByPlaceholder('@username').fill('Sample_01');
 await page.getByRole('checkbox').check();
 assert.equal(await page.getByPlaceholder('@username').inputValue(),'@sample_01');
 await check('onboarding');
 await click('프로필 저장');
 await button('♥ 하트').waitFor();
 await check('matching');
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('poketing_demo_state_v1')).myProfile.feature_vector),null);
 for(let i=0;i<10;i++){
   await click('♥ 하트');
   await page.waitForTimeout(250);
   if(await page.locator('dialog[open]').count())break;
 }
 await page.getByText('인스타 열기').waitFor();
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
