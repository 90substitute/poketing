import {useRef,useState,useEffect,type PointerEvent} from 'react';
import {Modal} from './Pixel';

type Point={x:number;y:number};
export function FaceCropModal({file,apply,close}:{file:File;apply:(file:File)=>void;close:()=>void}){
 const image=useRef<HTMLImageElement>(null);
 const points=useRef(new Map<number,Point>());
 const [size,setSize]=useState({w:0,h:0});
 const [error,fail]=useState('');
 const [busy,setBusy]=useState(false);
 const [box,set]=useState({x:0,y:0,z:1});
 useEffect(()=>{
   const url=URL.createObjectURL(file);
   image.current!.src=url;
   return ()=>URL.revokeObjectURL(url);
 },[file]);
 function update(z:number,x:number,y:number){
   const bound=(v:number,length:number)=>Math.sign(v)*Math.min(Math.abs(v),Math.max(0,(length*z-1)/2));
   set({z,x:bound(x,size.w),y:bound(y,size.h)});
 }
 function gesture(){
   const [a,b=a]=Array.from(points.current.values());
   return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)};
 }
 function move(e:PointerEvent<HTMLDivElement>){
   if(!points.current.has(e.pointerId)) return;
   const before=gesture();
   points.current.set(e.pointerId,{x:e.clientX,y:e.clientY});
   const after=gesture(), r=e.currentTarget.getBoundingClientRect();
   const z=Math.min(3,Math.max(1,before.d?box.z*after.d/before.d:box.z));
   const delta=(v:number,a:number,b:number,start:number)=>
      v+(b-a)/r.width+(v-(a-start)/r.width+.5)*(z/box.z-1);
   update(z,delta(box.x,before.x,after.x,r.left),delta(box.y,before.y,after.y,r.top));
 }
 function crop(){
   const img=image.current!;
   const side=Math.min(img.naturalWidth,img.naturalHeight)/box.z;
   const c=document.createElement('canvas');
   c.width=c.height=Math.max(1,Math.min(768,Math.floor(side)));
   const ctx=c.getContext('2d');
   if(!ctx){fail('크롭을 지원하지 않는 브라우저입니다.');return}
   ctx.drawImage(img,(img.naturalWidth-side)/2-box.x*side,(img.naturalHeight-side)/2-box.y*side,side,side,0,0,c.width,c.height);
   setBusy(true);
   c.toBlob(blob=>{
     c.width=c.height=0;
     if(!img.isConnected)return;
     if(blob)apply(new File([blob],'face.jpg',{type:'image/jpeg'}));
     else {fail('변환에 실패했어요.');setBusy(false)}
   },'image/jpeg',.95);
 }
 return <Modal title="CROP_FACE.EXE" close={close}>
   <div className="crop" onPointerDown={e=>{
     e.currentTarget.setPointerCapture(e.pointerId);
     points.current.set(e.pointerId,{x:e.clientX,y:e.clientY});
   }} onPointerMove={move} onLostPointerCapture={e=>points.current.delete(e.pointerId)}>
     <img ref={image} draggable={false} alt="얼굴 위치 조정" onError={()=>fail('사진을 열 수 없어요.')}
       onLoad={({currentTarget:i})=>{const n=Math.min(i.naturalWidth,i.naturalHeight);setSize({w:i.naturalWidth/n,h:i.naturalHeight/n})}}
       style={{width:size.w*box.z*100+'%',left:(.5+box.x)*100+'%',top:(.5+box.y)*100+'%'}}/>
   </div>
   <label>확대 {box.z.toFixed(1)}×<input type="range" min="1" max="3" step=".01" value={box.z}
    onChange={e=>update(+e.target.value,box.x*+e.target.value/box.z,box.y*+e.target.value/box.z)}/></label>
   <small>{error||'이마·턱 여백이 남도록 얼굴을 중앙에 맞춰주세요'}</small>
   <button className="pk-action" disabled={!size.w||busy} onClick={crop}>적용</button>
 </Modal>
}