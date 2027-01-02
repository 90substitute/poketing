// Re-shoot only the result screens (card, party, row, share) with the original fixture flow.
// Other evidence (brand, landing, crop, form*, scan, follow) is reused unchanged.
import {chromium} from 'playwright'
import {readFileSync,writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const url=process.env.URL||'https://90substitute.github.io/poketing/'
const root='evidence/'
const ui=JSON.parse(readFileSync(root+'positions.json','utf8'))
const browser=await chromium.launch()
const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true})
page.setDefaultTimeout(20000)
const btn=name=>page.getByRole('button',{name,exact:true})
const tap=name=>btn(name).click()
const el=s=>page.locator(s).first()
const snap=async(name,target,buttons={})=>{
  const node=el(target)
  await node.waitFor()
  await page.evaluate(()=>document.fonts.ready)
  const a=await node.boundingBox(),anchors={}
  for(const [k,b] of Object.entries(buttons)){
    const p=await b.boundingBox()
    anchors[k]=[p.x-a.x,p.y-a.y,p.width,p.height].map(v=>Math.round(v*3))
  }
  const cdp=await page.context().newCDPSession(page)
  let factor=3,buf
  for(let pass=0;pass<3;pass++){
    const {data}=await cdp.send('Page.captureScreenshot',{format:'png',fromSurface:true,captureBeyondViewport:true,clip:{x:a.x,y:a.y,width:a.width,height:a.height,scale:factor}})
    buf=Buffer.from(data,'base64')
    const captured=buf.readUInt32BE(16)
    if(Math.abs(captured-a.width*3)<=1)break
    factor*=3*a.width/captured
  }
  await cdp.detach()
  assert(Math.abs(buf.readUInt32BE(16)-3*a.width)<=1)
  writeFileSync(root+name+'.png',buf)
  ui[name]=anchors
  console.log('PNG',name,buf.readUInt32BE(16),buf.readUInt32BE(20),JSON.stringify(anchors))
}
const ready=async()=>{await page.evaluate(()=>document.fonts.ready);await page.locator('img').evaluateAll(images=>Promise.all(images.map(i=>i.decode())))}
try{
  await page.goto(url)
  await btn('시작하기').waitFor()
  await ready()
  await tap('시작하기')
  await tap('남성');await tap('여성')
  for(const k of 'ENTJISFP')await tap(k)
  const face={name:'fixture.jpg',mimeType:'image/jpeg',buffer:readFileSync('/tmp/face.jpg')}
  await el('input[type=file]').setInputFiles([face,face,face])
  for(let i=0;i<3;i++){
    await el('.crop img').evaluate(i=>i.decode())
    await page.locator('dialog input').press('ArrowRight')
    await page.mouse.move(190,360);await page.mouse.down();await page.mouse.move(192,362);await page.mouse.up()
    await tap('적용')
    await page.locator('.photos img').nth(i).waitFor()
  }
  await page.getByLabel('키(cm)',{exact:true}).fill('175')
  await page.getByLabel('키(cm)',{exact:true}).blur()
  await tap('분석하기')
  await btn('스토리 저장 (9:16)').waitFor({timeout:60000})
  await ready()
  const name=await el('h2').innerText()
  const rate=await el('.pk-name strong').innerText()
  ui.report={name,rate,friend:await page.locator('.companions li').nth(1).innerText()}
  console.log('RESULT',JSON.stringify(ui.report),JSON.stringify(await page.locator('.companions li').allInnerTexts()))
  await snap('card','article',{party:el('.companions'),row:el('.companions ul'),h:page.locator('.companions li').nth(1),save:btn('스토리 저장 (9:16)')})
  await snap('party','.companions',{h:page.locator('.companions li').nth(1)})
  await snap('row','.companions ul',{h:page.locator('.companions li').nth(1)})
  await tap('스토리 저장 (9:16)')
  await el('.export-image').evaluate(i=>i.decode())
  await snap('share','dialog article',{go:btn('이미지 공유')})
  writeFileSync(root+'positions.json',JSON.stringify(ui,null,2))
  console.log('PASS result screens re-shot')
}finally{await browser.close()}
