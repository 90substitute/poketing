import {createCanvas,GlobalFonts,loadImage} from '@napi-rs/canvas'
import {writeFileSync} from 'node:fs'
import {once} from 'node:events'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
for(const [alias,s] of [['pix',''],['bold','-Bold']])assert(GlobalFonts.registerFromPath('node_modules/galmuri/dist/Galmuri11'+s+'.ttf',alias))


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

avatar(0,0,16,0,0,false)
const out=createCanvas(768,768)
out.getContext('2d').drawImage(canvas,0,0)
writeFileSync('avatar.png',out.toBuffer('image/png'))
