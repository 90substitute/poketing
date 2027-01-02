import {createCanvas,GlobalFonts,loadImage} from '@napi-rs/canvas'
import {writeFileSync} from 'node:fs'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
for(const [alias,s] of [['pix',''],['bold','-Bold']])assert(GlobalFonts.registerFromPath('node_modules/galmuri/dist/Galmuri11'+s+'.ttf',alias))
import {readFileSync} from 'node:fs'
const data=JSON.parse(readFileSync('evidence/positions.json','utf8'))
const {name,rate,friend:partner}=data.report
const grabs={}
for(const k of Object.keys(data))if(k!=='report')grabs[k]=await loadImage('evidence/'+k+'.png')
const roulette=['landing_25','landing_133','landing_39','landing_37','landing']
for(const k of roulette)if(!grabs[k]){grabs[k]=await loadImage('evidence/'+k+'.png');data[k]=data.landing}
assert(grabs.card.width>=1098)
assert(grabs.brand.width>=1098)

const W=1080,H=1920,fps=60,F=1092,framesPerBeat=F/48,canvas=createCanvas(W,H),c=canvas.getContext('2d')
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
 const d=down?5:0;raised(x+d,y+d,w,104,clr,down,'#ffc5d9')
 tri(x+47+d,y+53+d,6,lo);line(label,x+w/2+23+d,y+53+d,47,lo,true,w-150)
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
 shot('brand',mx,207,780,false)
 box(132,311,776,4,'#40394f')
}
function title(s1,s2,shift=-43){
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
 friend(144,702+dy,0,t,end||t>.7)
 friend(560,760-dy,1,t,end||t>1.05)
 if(!end && t<.7){
  raised(464,884,112,114,vio,false,lav)
  line('?',520,940+dy,76)
 }else{
  const p=12+round(1.3*Math.sin(t*tau))
  heart(mx,925,p+2,lo);heart(mx,925,p,pink)
  box(480,890,18,12,'#ffc4cf')
  for(const [x,y] of [[487,805],[559,996],[602,878],[456,1033]])star(x,y,4+(round(t*4)%3),mint)
 }
}
// Grab rectangles are measured on the live DOM at the same scale as the PNGs.
function shot(id,cx,y,width,shadow=true){
 const im=grabs[id],k=width/im.width,w=round(width),h=round(im.height*k),x=round(cx-w/2)
 if(shadow)box(x+9,y+9,w,h,lo)
 c.save();c.imageSmoothingEnabled=true;c.imageSmoothingQuality='high'
 c.drawImage(im,x,round(y),w,h);c.restore()
 return (name,fx=.5,fy=.5)=>{
  const [u,v,a,b]=data[id][name]
  return [x+(u+a*fx)*k,y+(v+b*fy)*k,k*a,k*b]
 }
}
function moving(from,to,u,down){
 const d=ease(u)
 cursor(from[0]+d*(to[0]-from[0]),from[1]+d*(to[1]-from[1]),down)
}
function corners([x,y,w,h],clr,m=6){
 for(const i of [0,1])for(const j of [0,1]){
  const a=x+(w/2+m)*(i?1:-1),b=y+(h/2+m)*(j?1:-1)
  box(a,b,i?-26:26,j?-5:5,clr)
  box(a,b,i?-5:5,j?-26:26,clr)
 }
}
function hook(b){
 const t=b*.35
 line('사진으로 찾는 포켓몬',mx,382,60,ink,true,764)
 line('내 닮은꼴은??',mx,484,84,pink,true,760)
 const idx=b<1.1?0:b<2.2?1:b<3.3?2:b<4.4?3:4
 const pick=roulette[idx]
 const stepStart=[0,1.1,2.2,3.3,4.4][idx]
 const pop=idx>0&&b-stepStart<.22?1+.022*Math.sin((b-stepStart)/.22*Math.PI):1
 const w=round(716*pop),y=round(556-(w-716)*.64)
 const get=shot(pick,mx,y,w)
 const btnBox=get('start',.5,.5)
 const target=get('start',.75,.58)
 // Retro ??% badge in upper-right pocket of LCD so frame 0 reads as a lookalike test at a glance.
 raised(708,668,114,54,vio,false,lav,4)
 line('??%',765,695,30,ink,true,100)
 if(b>=2&&b<4.8){
  for(const [sx,sy] of [[248,690],[808,746],[232,960]])star(sx,sy,4+(round(t*4)%3),mint)
 }
 const press=b>=7&&b<7.45
 if(b>=6.75)corners(btnBox,mint,8)
 line('@daeta._.m',mx,1528,38,mint,true)
 if(b>4.4)moving([850,1450],target,ramp(b,4.6,6.85),press)
}
function screen(b){
 const t=b*.35
 background(t)
 if(b<8.5)hook(b)
 else if(b<11.4){
  line('얼굴을 맞추고',mx,394,62)
  const y=round(477+24*(1-ease(ramp(b,8.5,9.2))))
  const apply=shot('crop',mx,y,625)('apply',.73,.53)
  if(b>=8.9&&b<9.9)corners([mx,y+375,561,561],mint,6)
  if(b>=9.2)moving([720,981],apply,ramp(b,9.3,10.2),b>=10.2&&b<10.65)
 }else if(b<22){
  const heading=b<15.8?'성별·키·체형 고르고':b<20.4?'MBTI까지 고르면?':'과연 내 닮은꼴은?'
  line(heading,mx,386,b<15.8?58:60)
  const id=b<12.2?'form_a':b<13.3?'form_b':b<13.65?'form_c1':b<14.95?'form_c2'
   :b<16.25?'form_d':b<17.1?'form_e':b<17.95?'form_f':b<18.8?'form_g':b<20.4?'form_h':'scan'
  const get=shot(id,mx,461,644)
  if(b<20.4){
   const fem=get('female',.55,.55),sl0=get('slider',.34,.52),sl1=get('slider',.29,.52),slim=get('slim',.55,.55)
   const I=get('I',.51,.65),S=get('S',.51,.65),F=get('F',.51,.65),P=get('P',.51,.65),go=get('go',.69,.5)
   if(b<12.6)moving([730,1020],fem,ramp(b,11.45,12.15),b>=12.2&&b<12.5)
   else if(b<13.0)moving(fem,sl0,ramp(b,12.6,13.0),false)
   else if(b<14.2)moving(sl0,sl1,ramp(b,13.0,13.9),b<14.0)
   else if(b<15.8)moving(sl1,slim,ramp(b,14.2,14.9),b>=14.95&&b<15.3)
   else if(b<16.65)moving(slim,I,ramp(b,15.8,16.2),b>=16.25&&b<16.5)
   else if(b<17.5)moving(I,S,ramp(b,16.65,17.05),b>=17.1&&b<17.35)
   else if(b<18.35)moving(S,F,ramp(b,17.5,17.9),b>=17.95&&b<18.2)
   else if(b<19.2)moving(F,P,ramp(b,18.35,18.75),b>=18.8&&b<19.05)
   else moving(P,go,ramp(b,19.2,19.95),b>=20.0&&b<20.32)
  }
 }else if(b<28.5){
  const scale=ease(ramp(b,24.84,26.08)),ww=546+238*scale
  const y=round(448+46*(1-ease(ramp(b,22,22.62))))
  line(b<25?'나는 '+name+' '+rate:'근데 여기 잠깐.',mx,379,57,b<25?ink:pink)
  c.save();c.beginPath();c.rect(82,432,890,1060);c.clip()
  const get=shot('card',mx,y-483*scale,ww)
  c.restore()
  if(b>24.55){
   const at=get('party',.82,.96),save=get('save',.82,.57)
   if(b>=26&&b<27.68)corners(get('party'),mint,10)
   moving(b<26?[810,1400]:at,b<26?at:save,b<26?ramp(b,24.55,26):ramp(b,27.1,28),b>=28&&b<28.3)
  }
 }else if(b<32){
  line('친구한테 보내 봤다',mx,381,59)
  const target=shot('share',mx,458,601)('go',.74,.6)
  moving([393,1277],target,ramp(b,29.2,31),b>=31&&b<31.36)
 }else if(b<40){
  const a=b-32
  line('답장이 왔다',mx,410,66)
  windowBox(148,523,744,465,'FRIEND.MSG')
  avatar(745,634,2,0,t)
  raised(266,636,449,92,vio,false,hi)
  line('넌 뭐 나왔어?',490,682,46)
  avatar(179,789,2,1,t,a>4)
  raised(299,788,495,94,'#cde6db',false,ink)
  const reply=a<2?'.'.repeat(1+Math.floor(a*3)%3):('나 '+partner+' 떴어!').slice(0,Math.floor((a-2)*6.5)+1)
  line(reply,546,835,46,dark)
  if(a>=2){
   const y=round(1048+84*(1-ease(ramp(a,2,2.84))))
   const who=shot('party',mx,y,715)('h')
   if(a>3.12&&a<4.65)moving([732,1293],[who[0]+27,who[1]+47],ramp(a,3.12,4),a>=4)
   if(a>=4){
    corners(who,mint,8)
    heart(who[0],who[1]-who[3]/2-18,5+round(Math.sin(a*Math.PI)),pink)
    line('…너잖아 ㅋㅋ',mx,1396,68,pink)
   }
  }
 }else if(b<47.73){
  title('너랑 나도 잘 맞을까?','친구한테 보내 봐')
  place(52,-4,.9,()=>pair(t,true))
  button(168,1114,704,'프로필 링크에서 테스트',b>=42&&b<42.3)
  line('@daeta._.m',mx,1277,39,mint,true)
  const push=b>=46&&b<46.35?5:0
  shot('follow',mx+push,1332+push,680)
  moving(b<42?[871,1273]:[807,1181],b<42?[807,1181]:[713,1387],b<42?ramp(b,40.38,42):ramp(b,44.8,46),!!push||b>=42&&b<42.3)
 }else hook(0)
 // A short pixel wipe marks a change of scene, never an in-app interaction.
 for(const cut of [8.5,22,32,40,47.73]){
  const u=b-cut
  if(Math.abs(u)>.28)continue
  for(let i=0;i<30;i++){
   const k=pin(1.28-Math.abs(u)*5-(i%4)*.08)
   if(k>0)box(i%2?W*(1-k):0,323+i*40,W*k,40,[vio,'#584a9c','#42357c','#382e69'][i%4])
  }
 }
}
const frames=[0,36,160,235,280,312,345,425,535,595,675,735,810,845,930,1040]
const sheet=createCanvas(4*270,4*480),grid=sheet.getContext('2d')
const render=process.argv.includes('--encode')
let first
for(let i=0;i<F;i++){
 if(!render&&!frames.includes(i)&&i!==F-1)continue
 if(i%36===0)global.gc?.()
 screen(i===F-1?0:i/framesPerBeat)
 if(i===0||i===F-1){
  const hash=createHash('sha256').update(canvas.data()).digest('hex')
  if(i===0)first=hash
  else assert.equal(hash,first)
 }
 const j=frames.indexOf(i)
 if(j>=0)grid.drawImage(canvas,(j%4)*270,Math.floor(j/4)*480,270,480)
 if(render&&!process.stdout.write(canvas.data()))await once(process.stdout,'drain')
}
writeFileSync('frames.png',sheet.toBuffer('image/png'))
console.error('PASS first and last frame match')
