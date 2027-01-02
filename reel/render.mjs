import {createCanvas,GlobalFonts,loadImage} from '@napi-rs/canvas'
import {writeFileSync} from 'node:fs'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
for(const [alias,s] of [['pix',''],['bold','-Bold']])assert(GlobalFonts.registerFromPath('node_modules/galmuri/dist/Galmuri11'+s+'.ttf',alias))
const result=await loadImage('evidence/result.png')
const mark=await loadImage('../public/creator-wordmark.png')
const W=1080,H=1920,fps=60,F=960,canvas=createCanvas(W,H),c=canvas.getContext('2d')
const ink='#F1EFF7',dim='#b2aaca',dark='#121118',panel='#1D1B26',key='#332f47',hi='#696184',lo='#080712',vio='#4C3F91',pink='#FF5C8A',mint='#7CE0B8',lav='#b6a1ff'
const pin=(n,a=0,b=1)=>Math.min(b,Math.max(a,n)),round=Math.round,tau=2*Math.PI
const ease=x=>1-Math.pow(1-pin(x),4)
const ramp=(t,a,b)=>pin((t-a)/(b-a)),mx=520
function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(round(x),round(y),round(w),round(h))}
function line(s,x,y,sz,color=ink,strong=true,width=760,align='center'){
 c.fillStyle=color;c.font=sz+'px '+(strong?'bold':'pix');c.textAlign=align;c.textBaseline='middle'
 c.fillText(s,round(x),round(y),width)
}
function raised(x,y,w,h,fill,sunken=false,lit=hi,b=5){
 box(x,y,w,h,sunken?lit:lo);box(x,y,w-b,h-b,sunken?lo:lit);box(x+b,y+b,w-2*b,h-2*b,fill)
}
function place(x,y,z,fun){
 c.save();c.translate(round(x),round(y));c.scale(z,z);fun();c.restore()
}
function sprite(data,x,y,p,col){
 data.forEach((row,j)=>Array.from(row,(a,i)=>{if(a!==' ')box(x+p*i,y+p*j,p,p,typeof col==='string'?col:col[a])}))
}
const hp=['  XX   XX  ',' XXXX XXXX ','XXXXXXXXXXX','XXXXXXXXXXX','XXXXXXXXXXX',' XXXXXXXXX ','  XXXXXXX  ','   XXXXX   ','    XXX    ','     X     ']
function heart(x,y,p=5,clr=pink){sprite(hp,x-p*5.5,y-p*5,p,clr)}
function star(x,y,p,clr){sprite(['  x  ','  x  ','xxxxx','  x  ','  x  '],x-p*2,y-p*2,p,clr)}
function tri(x,y,p,clr){sprite(['X    ','XX   ','XXXX ','XXXXX','XXXX ','XX   ','X    '],x,y-3.5*p,p,clr)}
function cursor(x,y,down){
 place(x,y,down?.92:1,()=>{sprite(['X             ','XX            ','XWX           ','XWWX          ','XWWWX         ','XWWWWX        ','XWWWWWX       ','XWWWWWWX      ','XWWWWWWWX     ','XWWWWWWWWX    ','XWWWWWWWWWX   ','XWWWWWWWWWWX  ','XWWWWWWXXXXX  ','XWWWXWWX      ','XWWX XWWX     ','XWX  XWWX     ','XX    XWWX    ','X     XWWX    ','       XX     '],-3,1,6,{X:lo,W:ink})})
 if(down)for(const [i,j] of [[-1,0],[0,-1],[-1,-1],[1,-1]])box(x+i*38,y+j*38,10,10,mint)
}
function windowBox(x,y,w,h,title,color=vio){
 box(x+12,y+12,w,h,lo);raised(x,y,w,h,panel)
 box(x+12,y+12,w-24,61,color)
 heart(x+46,y+43,3,ink)
 line(title,x+79,y+43,30,ink,true,w-188,'left')
 box(x+w-96,y+54,22,4,ink);box(x+w-59,y+30,26,26,ink);box(x+w-55,y+34,18,18,color)
}
function button(x,y,w,label,down=false,clr=pink){
 const d=down?5:0;raised(x+d,y+d,w,92,clr,down,'#ffc5d9')
 tri(x+54+d,y+47+d,6,lo);line(label,x+w/2+16+d,y+46+d,44,lo,true,w-150)
}
function avatar(x,y,p,kind,t,excited=false){
 // Two original 48px webcam avatars with stepped eye, mouth and hair animation.
 place(x,y,p,()=>{
 c.beginPath();c.rect(0,0,48,48);c.clip()
 const a=kind===0, hair=a?'#302440':'#212739',lit=a?'#574073':'#3e4963',rim=a?'#a287cf':'#6c8195',skin=a?'#ffcfad':'#f4b690',sh=a?'#ed947f':'#db8168',hood=a?'#9075dc':'#54c7a7',edge=a?'#5f4798':'#2c817d'
 box(0,0,48,48,a?'#ded6f0':'#c7e5d5')
 for(let i=0;i<48;i+=4)for(let j=0;j<48;j+=4)box(i,j,1,1,a?'#c9bee2':'#b3d6c4')
 const bob=Math.floor(t*2+kind)%2
 const oval=(x,y,w,h,k,col)=>{for(let j=0;j<h;j++){
  const pad=round(k*(1-Math.sqrt(1-((j+.5-h/2)/(h/2))**2)))
  box(x+pad,y+j,w-2*pad,1,col)
 }}
 oval(4,37+bob,40,21,17,lo);oval(6,38+bob,36,21,15,hood)
 box(8,44+bob,3,6,edge);box(37,44+bob,3,6,edge)
 box(16,38+bob,16,5,edge);box(20,37+bob,8,5,sh)
 box(15,42+bob,2,6,ink);box(31,42+bob,2,6,ink)
 c.translate(0,bob)
 if(a){oval(5,6,38,38,13,lo);oval(7,7,34,35,11,hair);box(8,27,3,12,lit)}
 oval(7,4,34,28,15,lo);oval(8,5,32,26,14,hair)
 for(const X of [7,35]){oval(X,22,6,9,3,lo);oval(X+1,23,4,7,2,sh)}
 oval(10,9,28,30,13,lo);oval(11,10,26,28,13,sh);oval(12,12,24,25,11,skin)
 const gaze=a?1:-1;const blink=(t+.78+kind*.83)%2.52<.13
 for(const ex of [17,30]){
   box(ex-2,20,5,1,hair);box(ex-3,21,2,1,hair)
   box(ex-3,29,6,2,a?'#fd907e':'#e48d71')
   if(blink||excited&&a){box(ex-2,25,5,1,lo);if(excited){box(ex-3,26,1,1,lo);box(ex+3,26,1,1,lo)}}
   else {box(ex-2,23,6,5,'#fff4db');box(ex-2,23,6,1,lo);box(ex+gaze-1,23,4,5,lo);box(ex+gaze-1,24,2,2,ink);box(ex+gaze,27,2,1,lit)}
 }
 if(excited){box(20,31,8,3,lo);box(21,34,6,1,lo);box(22,33,4,1,pink)}
 else {box(22,32,5,1,hair);box(a?27:21,31,1,1,hair)}
 oval(8,5,32,12,13,hair)
 for(const [x0,y0,w,h] of (a?[[9,12,6,12],[14,12,5,7],[19,11,4,6],[25,12,3,4],[28,12,6,6],[33,11,6,12]]:[[6,13,8,7],[11,11,6,7],[14,12,6,4],[16,12,5,7],[21,11,5,6],[26,11,5,8],[31,10,5,7],[34,11,6,10],[24,3,5,5],[29,2,3,3]]))box(x0,y0,w,h,hair)
 for(const [x0,y0,w] of [[10,12,5],[13,10,6],[17,9,6],[22,8,8],[30,10,5],[34,12,3]])box(x0,y0,w,2,lit)
 box(13,12,3,1,rim);box(17,11,4,1,rim);box(31,12,3,1,rim)
 if(a){
  for(const X of [5,36]){oval(X,19,7,13,3,lo);box(X+1,21,5,9,pink);box(X+1,22,2,5,'#ffbdd7')}
  box(9,11,2,9,pink);box(37,11,2,9,pink);box(11,8,3,4,pink);box(34,8,3,4,pink);box(14,6,4,3,pink);box(30,6,4,3,pink);box(17,5,14,2,pink)
  box(31,15,4,1,'#ffe386');box(32,17,3,1,'#ffe386')
 }else{
  for(const X of [11,25]){box(X,22,12,1,lo);box(X,23,1,5,lo);box(X+11,23,1,5,lo);box(X+1,28,10,1,lo)}
  box(22,24,4,1,lo);box(34,16,4,1,mint)
 }
 })
}
function background(t){
 box(0,0,W,H,dark)
 for(let j=0;j<H;j+=40)for(let i=0;i<W;i+=40)box(i+18,j+18,3,3,'#302c42')
 // A hand-built night skyline, stepped roof lines, lit apartment windows.
 for(let k=0;k<2;k++){
   let x=-54
   for(let j=0;j<16;j++){
     const h=100+((j*7+3*k)%11)*20+(k?0:112)
     const w=60+(j*131%8)*8
     const y=H-h,col=k?'#191727':'#28243f'
     box(x,y,w,h,col);box(x+12,y-16,w-34,18,col)
     if(j%3===k){box(x+30,y-68,5,55,col);box(x+28,y-70,9,8,(t%2<1)?'#9a526e':'#593858')}
     for(let b=y+15;b<H;b+=32)for(let a=x+12;a<x+w-12;a+=24){
       let n=(a*17+b*137+j*13)%29
       if(n<17)box(a,b,10,15,n<2?'#695083':k?'#2c2744':'#3e365c')
     }
     x+=w+5
   }
 }
 for(let i=0;i<44;i++){
  const x=(i*827+37)%1060,y=(i*173+22)%1490,p=1+round(1.35*(1+Math.sin(t*tau/4+i*5)))
  if(y<220||x<132||x>932||y>1390)star(x,y,p,[hi,'#856a94','#75659e'][i%3])
 }
 const a=(t+1.2)%4
 if(a<1)for(let j=0;j<14;j++)box(1024-round(a*860)+j*10,60+round(a*156)-j*4,9,4,j<3?lav:hi)
 heart(167,281,4,pink);line('POKETING',208,281,36,ink,true,280,'left')
 place(816,276,1,()=>{c.rotate(-.065);c.drawImage(mark,-78,-31,156,62)})
 box(140,328,760,4,'#40394f')
}
function title(s1,s2,shift=0){
 line(s1,mx,437+shift,64,ink,true,764)
 line(s2,mx,548+shift,84,pink,true,760)
}
function friend(x,y,who,t,excited=false){
 windowBox(x,y,336,393,who?'YOU.JPG':'ME.JPG')
 raised(x+19,y+85,298,298,dark,true)
 avatar(x+24,y+90,6,who,t,excited)
}
function pair(t,end=false){
 const dy=round(12*Math.sin(t*tau/2))
 friend(144,702+dy,0,t,end||t>1.28)
 friend(560,760-dy,1,t,end||t>1.55)
 if(!end && t<1.05){
  raised(464,884,112,114,vio,false,lav)
  line('?',520,940+dy,76)
 }else{
  const p=12+round(1.3*Math.sin(t*tau))
  heart(mx,925,p+2,lo);heart(mx,925,p,pink)
  box(480,890,18,12,'#ffc4cf')
  for(const [x,y] of [[487,805],[559,996],[602,878],[456,1033]])star(x,y,4+(round(t*4)%3),mint)
 }
}
function screen(t){
 background(t)
 if(t<2.45||t>=15.84){
  if(t>=15.84)t=0
  title('내 포켓몬 상성표에','왜 네가 나와?')
  pair(t)
  button(234,1264,572,'시작하기',t>=2.2)
  const a=ease(ramp(t,1.45,2.16))
  cursor(806-92*a,1430-106*a,t>=2.2&&t<2.34)
 }else if(t<5.7){
  const v=t-2.45
  title('셀카 한 장이랑','MBTI를 넣었다')
  const y=round(665+122*(1-ease(v*3.5)))
  windowBox(158,y,724,728,'SCAN_INPUT.SYS')
  raised(188,y+97,664,348,dark,true)
  c.save();c.beginPath();c.rect(194,y+103,652,336);c.clip()
  const s=ease(ramp(v,.05,.85))
  avatar(352+22*(1-s),y+103-78*(1-s),7+2*(1-s),0,t)
  for(const x of [348,692]){
    for(const yy of [y+107,y+435]) {
      const dx=x<500?1:-1,dy=yy<y+200?1:-1
      box(x,yy,43*dx,6*dy,mint);box(x,yy,6*dx,42*dy,mint)
    }
  }
  for(let a=0;a<2*Math.PI;a+=.118)box(mx+130*Math.cos(a),y+270+150*Math.sin(a),4,4,ink)
  if(v<1.1){const yo=y+111+round(312*ramp(v,.04,1.1));box(197,yo,644,4,mint)}
  c.restore()
  const pos=[1,3,4,7]
  const j=pin(Math.floor((v-1.03)/.32),-1,3)
  const xAt=i=>213+77*i+Math.floor(i/2)*11
  line('MBTI',194,y+492,34,ink,true,180,'left')
  line('ISFP'.slice(0,j+1)+'_'.repeat(3-j),832,y+492,38,mint,true,166,'right')
  for(let i=0;i<8;i++){
   const x=xAt(i),sel=pos.slice(0,j+1).includes(i)
   raised(x-31,y+539,75,69,sel?vio:key,sel,sel?lav:hi)
   line('EINSFTJP'[i],x+6,y+574,36,sel?ink:dim)
  }
  button(186,y+624,668,'분석하기',v>2.88,j===3?pink:'#79506b')
  let tx=718,ty=405
  for(let i=0;i<4;i++){const a=ease(ramp(v,.72+.32*i,1.03+.32*i));tx+=(xAt(pos[i])+12-tx)*a;ty+=(587-ty)*a}
  const a=ease(ramp(v,2.35,2.85))
  cursor(tx+(685-tx)*a,y+ty+(682-ty)*a,(v>1.03&&v<2.16&&(v-1.03)%.32<.09)||v>2.88)
 }else if(t<6.65){
  const v=t-5.7
  windowBox(148,698,744,388,'POKETING.EXE')
  line('ANALYZING'+'.'.repeat(1+Math.floor(v*6)%3),mx,872,56)
  for(let j=0;j<24;j++)box(195+27*j,959,22,58,j<Math.floor(v*30)?mint:key)
 }else if(t<9.45){
  line('내 결과는 이랬는데',mx,404,67)
  const s=ease((t-6.65)*3.5)
  const y=round(480+(1-s)*105)
  // Actual product capture, displayed as a single intact interface.
  c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
  c.drawImage(result,12,73,366,562,198,y,644,989)
  if(t>7.66){
   const v=ramp(t,7.66,8.42),xx=212+616*ease(v)
   box(212,y+778,xx-212,5,mint);box(212,y+984,xx-212,5,mint)
   if(v===1){box(212,y+778,5,206,mint);box(823,y+778,5,206,mint)}
   cursor(xx-42,y+967,t>9.24)
  }
 }else if(t<13.05){
  const v=t-9.45
  line('친구한테 물어보니까',mx,432,63)
  windowBox(148,560,744,474,'FRIEND.MSG')
  avatar(745,674,2,0,t)
  raised(266,678,449,92,vio,false,hi)
  line('넌 뭐 나왔어?',490,724,47)
  avatar(179,830,2,1,t)
  raised(299,832,495,94,'#cde6db',false,ink)
  const message=v<.59?'.'.repeat(1+Math.floor(v*5)):'나 헬가 떴어!'.slice(0,Math.floor((v-.59)*16)+1)
  line(message,546,879,47,dark)
  const y=round(1058+425*(1-ease(ramp(v,.65,1.13))))
  if(v>.65){
    c.drawImage(result,18,505,354,130,166,y,708,260)
    if(v>1.35){
      const p=ease(ramp(v,1.35,1.7))
      const x=319,yy=y+60
      box(x,yy,137*p,6,mint);box(x,yy+198,137*p,6,mint)
      box(x,yy,6,198*p,mint);box(x+131,yy,6,198*p,mint)
      if(v>1.72)heart(457,yy-26,5+round(Math.sin(t*tau*2)),pink)
      if(v<1.86)cursor(634-207*p,1420-110*p,v>1.68&&v<1.85)
    }
  }
  if(v>1.88)line('…너잖아 ㅋㅋ',mx,1400,59,pink)
 }else{
  title('내 상성에 너도 있나?','포켓팅 해 볼래?')
  pair(t,true)
  line('친구한테 보내고 같이 해 봐',mx,1270,48,ink)
  line('90substitute.github.io/poketing/',mx,1352,36,mint,false,756)
  line('@daeta._.m',mx,1426,32,dim,false,338)
 }
 // A segmented OS shutter links each scene and closes back into frame zero.
 for(const cut of [2.45,5.7,6.65,9.45,13.05,15.84]){
  const a=t-cut
  if(Math.abs(a)>.155)continue
  for(let i=0;i<32;i++){
   const k=pin(1.22-Math.abs(a)*8-(i%4)*.07)
   if(k>0)box(i%2?W*(1-k):0,338+i*38,W*k,38,[vio,'#584a9c','#42357c','#382e69'][i%4])
  }
 }
}
const samples=[0,1.72,3.34,4.91,6.26,7.44,8.9,10.52,11.93,13.88,15.24,15.99]
const sheet=createCanvas(4*270,3*480),grid=sheet.getContext('2d')
const frames=samples.map(x=>round(x*60))
const render=process.argv.includes('--encode')
let first
for(let i=0;i<=F;i++){
 if(!render&&!frames.includes(i)&&i!==F)continue
 if(i%45===0)global.gc?.()
 screen(i===959 ? 0 : (i%F)/fps)
 if(i===0||i===959||i===F){
  const hash=createHash('sha256').update(canvas.data()).digest('hex')
  if(i===0)first=hash
  else assert.equal(hash,first)
 }
 const j=frames.indexOf(i)
 if(j>=0)grid.drawImage(canvas,(j%4)*270,Math.floor(j/4)*480,270,480)
 if(render&&i<F&&!process.stdout.write(canvas.data()))await once(process.stdout,'drain')
}
writeFileSync('frames.png',sheet.toBuffer('image/png'))
console.error('PASS frame 0 = frame 960',first)
