// Run from the existing pokememe/_app/newyear source directory. No temporary audio files.
import {execFileSync} from 'node:child_process'
import fs from 'node:fs'
import {createHash} from 'node:crypto'
const rate=48000,framesPerBeat=21,step=rate/60*framesPerBeat,total=step*48
const pcm=(args,input)=>execFileSync('ffmpeg',['-v','error',...args],{input,maxBuffer:16e6})
const music=fs.readFileSync('../../input/quiz-bgm.mp3')
if(createHash('sha256').update(music).digest('hex')!=='85478b847b9111ac3238bbf8c0b9246b31de990185ec8396417d41c12d1c5a32')throw Error('wrong recording')
// The supplied GB Sounds recording has an average pulse of 346.25 ms.
// Move the downbeat to the beginning and slow the track by 1% to 21 frames per beat.
const orig=pcm(['-ss','1.832','-i','../../input/quiz-bgm.mp3','-t','17.1','-af','aresample=48000,asetrate=47486,aresample=48000','-ac','2','-f','f32le','pipe:1'])
const song=new Float32Array(orig.buffer,orig.byteOffset,orig.length/4)
const fx=new Float32Array(total*2),env=new Float32Array(total)
const volume=db=>Math.pow(10,db/20)
const events=[
 [0,'DECIDE',-10],[2,'KIRAN',-14],[5,'SELECT',-15],[7,'DECIDE',-10],
 [10,'DECIDE',-10],[13,'DECIDE',-12],...[15,16,17,18].map((n,i)=>[n,'SELECT',-15+i*.6]),
 [20,'DECIDE',-10],[22,'KIRAN',-11],[26,'SELECT',-13],[28,'DECIDE',-11],[31,'SELECT',-11],
 [32,'SELECT',-12],[34,'DECIDE',-11],[36,'KIRAN',-12],[38,'SELECT',-13],
 [40,'DECIDE',-12],[42,'KIRAN',-15],[45,'SELECT',-12],[46,'DECIDE',-11]
]
for(const [beat,name,level] of events){
 const s=fs.readFileSync(name+'.wav')
 if(s.readUInt32LE(24)!==rate||s.readUInt16LE(22)!==2||s.readUInt16LE(34)!==16)throw Error(name)
 const data=new Int16Array(s.buffer,s.byteOffset+44+250*4,(s.length-44-250*4)/2)
 let peak=data.reduce((m,x)=>Math.max(m,Math.abs(x)),0)
 const len=Math.min(data.length/2,rate*({KIRAN:.84,DECIDE:.43,SELECT:.22}[name]))
 const a=beat*step,fade=name==='KIRAN'?2400:720
 for(let i=0;i<len&&a+i<total;i++){
  const g=volume(level)*Math.min(i/40,1,(len-i)/fade)/peak
  for(let c=0;c<2;c++)fx[(i+a)*2+c]+=data[i*2+c]*g
 }
 for(let i=-960;i<len+5300&&i+a<total;i++)if(i+a>=0){
  env[i+a]=Math.max(env[i+a],(name==='SELECT'?1.4:3.1)*Math.min(1,(i+960)/960,Math.exp(-Math.max(0,i-len*.24)/6200)))
 }
}
const dest=new Float32Array(total*2)
for(let i=0;i<total;i++){
 let g=volume(-1.8-env[i])*Math.min(1,i/140,(total-i)/4100)
 for(let ch=0;ch<2;ch++){const j=i*2+ch;dest[j]=(g*song[j]+fx[j])*volume(5.4)}
}
const out=pcm(['-f','f32le','-ar','48000','-ac','2','-i','pipe:0','-af','alimiter=limit=0.84:attack=4:release=80:level=0:latency=1','-c:a','aac','-b:a','224k','-f','adts','pipe:1'],Buffer.from(dest.buffer))
const digest=createHash('sha256').update(out).digest('hex')
console.log(JSON.stringify({bytes:out.length,digest,count:events.length,peak:dest.reduce((v,x)=>Math.max(v,Math.abs(x)),0)}))
process.stdout.write(out.toString('base64'))
