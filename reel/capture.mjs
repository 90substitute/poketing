// Capture the published site at a 390 CSS pixel viewport. No CSS or values are injected.
import {chromium} from 'playwright'
import {mkdirSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const url='https://90substitute.github.io/poketing/'
const root='evidence/'
mkdirSync(root,{recursive:true})
const browser=await chromium.launch({channel:'chrome'})
let page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:3,isMobile:true,hasTouch:true})
const ui={}
page.setDefaultTimeout(12500)
const btn=name=>page.getByRole('button',{name,exact:true})
const tap=name=>btn(name).click()
const el=s=>page.locator(s).first()
const snap=async(name,target='article',buttons={})=>{
  const node=el(target)
  await node.waitFor()
  await page.evaluate(()=>document.fonts.ready)
  const a=await node.boundingBox(), anchors={}
  for(const [k,b] of Object.entries(buttons)){
    const p=await b.boundingBox()
    anchors[k]=[p.x-a.x,p.y-a.y,p.width,p.height].map(v=>Math.round(v*3))
  }
  const cdp=await page.context().newCDPSession(page)
  const dpr=await page.evaluate(()=>devicePixelRatio)
  let factor=3
  let buf
  for(let pass=0;pass<3;pass++){
    const {data}=await cdp.send('Page.captureScreenshot',{format:'png',fromSurface:true,captureBeyondViewport:true,clip:{x:a.x,y:a.y,width:a.width,height:a.height,scale:factor}})
    buf=Buffer.from(data,'base64')
    const captured=buf.readUInt32BE(16)
    if(Math.abs(captured-a.width*3)<=1)break
    factor*=3*a.width/captured
  }
  await cdp.detach()
  writeFileSync(root+name+'.png',buf)
  console.log('PNG',name,dpr,buf.readUInt32BE(16),buf.readUInt32BE(20))
  assert(Math.abs(buf.readUInt32BE(16)-3*a.width)<=1)
  ui[name]=anchors
  console.log('UI',name,Math.round(a.width),Math.round(a.height),JSON.stringify(anchors))
}
const ready=async()=>{await page.evaluate(()=>document.fonts.ready);await page.locator('img').evaluateAll(images=>Promise.all(images.map(i=>i.decode())))}
try{
 await page.goto(url)
 await btn('시작하기').waitFor()
 await ready()
 assert.equal(await el('.creator img').evaluate(n=>n.clientWidth),46)
 await snap('brand','.system')
 await snap('landing','article',{start:btn('시작하기')})
 await snap('follow','.follow')
 await tap('시작하기')
 await el('input[type=file]').setInputFiles('avatar.png')
 await el('.crop img').evaluate(i=>i.decode())
 await snap('crop','dialog article',{apply:btn('적용')})
 await tap('적용')
 await el('.photos img').waitFor()
 await tap('여성')
 await page.getByLabel('키(cm)',{exact:true}).fill('175')
 await tap('표준')
 const keys={I:btn('I'),S:btn('S'),F:btn('F'),P:btn('P'),go:btn('분석하기')}
 await snap('form0','article',keys)
 for(const [i,k] of [...'ISFP'].entries()){await tap(k);await snap('form'+(i+1),'article',keys)}
 // Only an original pixel avatar is shown as the example subject.
 await tap('분석하기')
 await el('[role=progressbar]').waitFor()
 await snap('scan','article')
 // Run the same public release fixture as tests/mobile.mjs in a fresh document.
 // Its portrait is never captured or included in the edit.
 await page.close()
 page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
 await page.goto(url)
 await btn('시작하기').waitFor()
 await ready()

 await tap('시작하기')
 await tap('남성')
 await tap('여성')
 for(const k of 'ENTJISFP')await tap(k)
 const face={name:'fixture.jpg',mimeType:'image/jpeg',buffer:(await import('node:fs')).readFileSync('/tmp/face.jpg')}
 await el('input[type=file]').setInputFiles([face,face,face])
 for(let i=0;i<3;i++){
  await el('.crop img').evaluate(i=>i.decode())
  await page.evaluate(()=>document.documentElement.scrollWidth)
  await page.locator('dialog input').press('ArrowRight')
  await page.mouse.move(190,360);await page.mouse.down();await page.mouse.move(192,362);await page.mouse.up()
  await tap('적용')
  await page.locator('.photos img').nth(i).waitFor()
 }
 await tap('다시 자르기 1')
 await el('.crop img').evaluate(i=>i.decode())
 await tap('적용')
 await el('dialog').waitFor({state:'detached'})
 const h=page.getByLabel('키(cm)',{exact:true})
 await h.fill('');await h.blur()
 await h.pressSequentially('1759')
 await h.fill('1')
 for(const char of ['.','-','e','가'])await page.keyboard.insertText(char)
 await h.blur()
 for(const v of ['120','250']){await h.fill(v);await h.blur()}
 await page.getByLabel('키 조절').press('Home')
 await page.getByLabel('키(cm)',{exact:true}).fill('175')
 await tap('분석하기')
 await btn('스토리 저장 (9:16)').waitFor({timeout:60000})

 await ready()
 console.log('RESULT',await el('.pk-name').innerText(),await page.locator('.companions li').allInnerTexts())
 const name=await el('h2').innerText()
 const rate=await el('.pk-name strong').innerText()
 ui.report={name,rate,friend:await page.locator('.companions li').nth(1).innerText()}
 await snap('card','article',{party:el('.companions'),row:el('.companions ul'),h:page.locator('.companions li').nth(1),save:btn('스토리 저장 (9:16)')})
 await snap('party','.companions',{h:page.locator('.companions li').nth(1)})
 await snap('row','.companions ul',{h:page.locator('.companions li').nth(1)})
 await tap('스토리 저장 (9:16)')
 await el('.export-image').evaluate(i=>i.decode())
 await snap('share','dialog article',{go:btn('이미지 공유')})
 writeFileSync(root+'positions.json',JSON.stringify(ui,null,2))
 console.log('PASS 3x capture of live Pages')
}finally{await browser.close()}
